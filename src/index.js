import 'dotenv/config';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Client, Events, GatewayIntentBits, MessageFlags } from 'discord.js';
import { SoundCloudPlugin } from '@distube/soundcloud';
import { YouTubePlugin } from '@distube/youtube';
import { DisTube } from 'distube';
import { loadConfig } from './config/index.js';
import { createLogger } from './utils/logger.js';
import { CooldownManager } from './utils/cooldown.js';
import { loadCommands } from './handlers/commandLoader.js';
import { askYume } from './services/groq.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const SHUTDOWN_TIMEOUT_MS = 10_000;
const chatHistory = new Map();
const MAX_HISTORY_MESSAGES = 10;
const MAX_HISTORY_AGE_MS = 60 * 60 * 1000;

async function main() {
  const config = loadConfig(), logger = createLogger({ level: config.logLevel });
  const client = new Client({
    intents: [
      GatewayIntentBits.Guilds,
      GatewayIntentBits.GuildMessages,
      GatewayIntentBits.GuildVoiceStates,
      GatewayIntentBits.MessageContent
    ]
  });

  // DisTube 5 uses the discord.js client directly (no separate adapter package).
  const distube = new DisTube(client, {
    plugins: [new YouTubePlugin(), new SoundCloudPlugin()],
    emitNewSongOnly: true,
    nsfw: false
  });

  client.commands = await loadCommands(path.join(here, 'commands'), logger);
  const cooldowns = new CooldownManager();
  let discordReady = false;

  client.once(Events.ClientReady, readyClient => {
    discordReady = true;
    logger.info('bot_ready', { tag: readyClient.user.tag, commands: client.commands.size });
    if (!process.env.GROQ_API_KEY) logger.warn('groq_api_key_missing');
  });

  distube.on('playSong', (queue, song) => {
    queue.textChannel?.send({
      content: `🎵 กำลังเล่น **${String(song.name).slice(0, 180)}**`,
      allowedMentions: { parse: [] }
    }).catch(error => logger.warn('music_announce_failed', { error }));
  });
  distube.on('error', (error, queue) => {
    logger.error('music_playback_error', { guildId: queue?.id, error });
  });

  client.on(Events.InteractionCreate, async interaction => {
    if (!interaction.isChatInputCommand()) return;
    const command = client.commands.get(interaction.commandName);
    if (!command) return;
    const cooldown = cooldowns.check(`${interaction.user.id}:${command.data.name}`, command.cooldownMs ?? 0);
    if (!cooldown.ok) {
      await interaction.reply({ content: `⏳ รออีก ${Math.ceil(cooldown.retryAfterMs / 1000)} วินาทีแล้วค่อยใช้ใหม่นะ`, flags: MessageFlags.Ephemeral }).catch(() => {});
      return;
    }
    try {
      await command.execute(interaction, { client, logger, distube });
      logger.info('command_executed', { command: command.data.name, guildId: interaction.guildId });
    } catch (error) {
      logger.error('command_failed', { command: command.data.name, error });
      const message = `เล่นเพลงไม่สำเร็จ: ${String(error?.message ?? error).slice(0, 250)}`;
      const payload = { content: message, flags: MessageFlags.Ephemeral };
      if (interaction.deferred || interaction.replied) await interaction.followUp(payload).catch(() => {});
      else await interaction.reply(payload).catch(() => {});
    }
  });

  client.on(Events.MessageCreate, async message => {
    if (message.author.bot || !client.user || !message.mentions.has(client.user)) return;
    const prompt = message.content.replace(new RegExp(`<@!?${client.user.id}>`, 'g'), '').trim();
    if (!prompt) {
      await message.reply('ว่าไงคะ มีอะไรให้ Yume ช่วยไหม 🌸').catch(() => {});
      return;
    }
    if (!process.env.GROQ_API_KEY) {
      await message.reply('ตอนนี้ Yume ยังไม่ได้ตั้งค่าระบบ AI ค่ะ ลองแจ้งผู้ดูแลเซิร์ฟเวอร์นะคะ').catch(() => {});
      return;
    }
    await message.channel.sendTyping().catch(() => {});
    const historyKey = `${message.guildId ?? 'dm'}:${message.channelId}:${message.author.id}`;
    const saved = chatHistory.get(historyKey);
    const history = saved && Date.now() - saved.updatedAt < MAX_HISTORY_AGE_MS ? saved.messages : [];
    try {
      const answer = await askYume(prompt, history);
      chatHistory.set(historyKey, {
        updatedAt: Date.now(),
        messages: [...history, { role: 'user', content: prompt }, { role: 'assistant', content: answer }].slice(-MAX_HISTORY_MESSAGES)
      });
      await message.reply({ content: answer.slice(0, 1900), allowedMentions: { parse: [] } });
    } catch (error) {
      logger.error('yume_ai_failed', { error });
      await message.reply('ขอโทษนะคะ ตอนนี้ Yume ตอบไม่ได้ชั่วคราว ลองใหม่อีกครั้งได้ไหมคะ').catch(() => {});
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
    server.close();
    await client.destroy();
    logger.info('shutdown_complete');
    process.exit(0);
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
