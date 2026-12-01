const LEVELS = Object.freeze({ debug: 10, info: 20, warn: 30, error: 40 });
const SECRET_KEY = /token|secret|password|authorization|cookie|api[_-]?key/i;
const DISCORD_TOKEN_SHAPE = /\b[A-Za-z0-9_-]{24,}\.[A-Za-z0-9_-]{6,}\.[A-Za-z0-9_-]{20,}\b/g;
const MAX_DEPTH = 5;
export function redact(value, depth = 0) {
  if (typeof value === 'string') return value.replace(DISCORD_TOKEN_SHAPE, '[REDACTED]');
  if (value instanceof Error) return { name: value.name, message: redact(value.message, depth + 1), stack: value.stack ? redact(value.stack, depth + 1) : undefined };
  if (value === null || typeof value !== 'object') return value;
  if (depth >= MAX_DEPTH) return '[Object]';
  if (Array.isArray(value)) return value.map(item => redact(item, depth + 1));
  const output = {};
  for (const [key, item] of Object.entries(value)) output[key] = SECRET_KEY.test(key) ? '[REDACTED]' : redact(item, depth + 1);
  return output;
}
export function createLogger({ level = 'info', write = line => process.stdout.write(`${line}\n`), now = () => new Date() } = {}) {
  const threshold = LEVELS[level] ?? LEVELS.info;
  const emit = (lvl, msg, fields = {}) => {
    if (LEVELS[lvl] < threshold) return;
    write(JSON.stringify({ time: now().toISOString(), level: lvl, msg, ...redact(fields) }));
  };
  return { debug: (msg, fields) => emit('debug', msg, fields), info: (msg, fields) => emit('info', msg, fields), warn: (msg, fields) => emit('warn', msg, fields), error: (msg, fields) => emit('error', msg, fields) };
}