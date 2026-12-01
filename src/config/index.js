const REQUIRED = ['DISCORD_TOKEN', 'DISCORD_CLIENT_ID'];
const LOG_LEVELS = ['debug', 'info', 'warn', 'error'];

export function loadConfig(env = process.env) {
  const missing = REQUIRED.filter((key) => !env[key] || !env[key].trim());
  if (missing.length) {
    const error = new Error(`Missing required environment variables: ${missing.join(', ')}`);
    error.code = 'CONFIG_MISSING';
    throw error;
  }
  const port = Number.parseInt(env.PORT ?? '3000', 10);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('PORT must be an integer between 1 and 65535');
  const logLevel = (env.LOG_LEVEL ?? 'info').toLowerCase();
  if (!LOG_LEVELS.includes(logLevel)) throw new Error(`LOG_LEVEL must be one of: ${LOG_LEVELS.join(', ')}`);
  return Object.freeze({
    discordToken: env.DISCORD_TOKEN.trim(),
    clientId: env.DISCORD_CLIENT_ID.trim(),
    devGuildId: env.DISCORD_DEV_GUILD_ID?.trim() || null,
    port, logLevel, nodeEnv: env.NODE_ENV ?? 'development',
  });
}