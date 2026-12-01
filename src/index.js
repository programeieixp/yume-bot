import 'dotenv/config';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Client, Events, GatewayIntentBits, MessageFlags } from 'discord.js';
import { loadConfig } from './config/index.js';
import { createLogger } from './utils/logger.js';
import { CooldownManager } from './utils/cooldown.js';
import { loadCommands } from './handlers/commandLoader.js';
const here = path.dirname(fileURLToPath(import.meta.url));
const SHUTDOWN_TIMEOUT_MS = 10_000;
async function main() {
  const config = loadConfig(), logger = createLogger({ level: config.logLevel });
  const client = new Client({ intents: [GatewayIntentBits.Guilds] });
  client.commands = await loadCommands(path.join(here, 'commands'), logger);
  const cooldowns = new CooldownManager();
  let discordReady = false;
  client.once(Events.ClientReady, readyClient => {
    discordReady = true;
    logger.info('bot_ready', { tag: readyClient.user.tag, commands: client.commands.size });
  });
  client.on(Events.InteractionCreate, async interaction => {
    if (!interaction.isChatInputCommand()) return;
    const command = client.commands.get(interaction.commandName);
    if (!command) return;
    const cooldown = cooldowns.check(`${interaction.user.id}:${command.data.name}`, command.cooldownMs ?? 0);
    if (!cooldown.ok) {
      await interaction.reply({ content: `⏳ กรุณารอ ${Math.ceil(cooldown.retryAfterMs / 1000)} วินาทีก่อนใช้คำสั่งนี้อีกครั้ง`, flags: MessageFlags.Ephemeral }).catch(() => {});
      return;
    }
    try {
      await command.execute(interaction, { client, logger });
      logger.info('command_executed', { command: command.data.name, guildId: interaction.guildId });
    } catch (error) {
      logger.error('command_failed', { command: command.data.name, error });
      const payload = { content: '😵 เกิดข้อผิดพลาดระหว่างประมวลผลคำสั่ง กรุณาลองใหม่อีกครั้ง', flags: MessageFlags.Ephemeral };
      if (interaction.deferred || interaction.replied) await interaction.followUp(payload).catch(() => {});
      else await interaction.reply(payload).catch(() => {});
    }
  });
  client.on(Events.Error, error => logger.error('discord_client_error', { error }));
  const server = http.createServer((req, res) => {
    if (req.method === 'GET' && req.url === '/healthz') {
      res.writeHead(discordReady ? 200 : 503, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ status: discordReady ? 'ok' : 'starting', uptimeSec: Math.round(process.uptime()) }));
      return;
    }
    res.writeHead(404); res.end();
  });
  server.listen(config.port, () => logger.info('health_server_listening', { port: config.port }));
  const shutdown = async signal => {
    logger.info('shutdown_started', { signal });
    const forced = setTimeout(() => process.exit(1), SHUTDOWN_TIMEOUT_MS); forced.unref();
    server.close(); await client.destroy(); logger.info('shutdown_complete'); process.exit(0);
  };
  process.once('SIGINT', () => shutdown('SIGINT'));
  process.once('SIGTERM', () => shutdown('SIGTERM'));
  process.on('unhandledRejection', reason => logger.error('unhandled_rejection', { error: reason instanceof Error ? reason : new Error(String(reason)) }));
  await client.login(config.discordToken);
}
main().catch(error => {
  console.error(JSON.stringify({ level: 'error', msg: 'startup_failed', message: error.message }));
  process.exit(1);
});