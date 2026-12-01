import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createLogger, redact } from '../src/utils/logger.js';
const FAKE_TOKEN = 'MTIzNDU2Nzg5MDEyMzQ1Njc4.GhIjKl.abcdefghijklmnopqrstuvwxyz0123';
test('redact masks Discord-token-shaped strings', () => {
  const out = redact(`token is ${FAKE_TOKEN} ok`); assert.equal(out.includes(FAKE_TOKEN), false); assert.match(out, /\[REDACTED\]/);
});
test('redact masks values under secret-like keys', () => {
  const out = redact({ DISCORD_TOKEN: 'anything', nested: { password: 'x', name: 'ok' } });
  assert.equal(out.DISCORD_TOKEN, '[REDACTED]'); assert.equal(out.nested.password, '[REDACTED]'); assert.equal(out.nested.name, 'ok');
});
test('redact scrubs secrets from Error messages', () => {
  const out = redact(new Error(`login failed with ${FAKE_TOKEN}`)); assert.equal(out.message.includes(FAKE_TOKEN), false); assert.equal(out.name, 'Error');
});
test('logger writes one JSON line per entry with level and msg', () => {
  const lines = [], logger = createLogger({ level: 'debug', write: line => lines.push(line), now: () => new Date('2026-01-01T00:00:00Z') });
  logger.info('hello', { count: 2 }); assert.equal(lines.length, 1);
  assert.deepEqual(JSON.parse(lines[0]), { time: '2026-01-01T00:00:00.000Z', level: 'info', msg: 'hello', count: 2 });
});
test('logger never writes the token even when passed as a field', () => {
  const lines = [], logger = createLogger({ write: line => lines.push(line) });
  logger.error('boom', { error: new Error(FAKE_TOKEN) }); assert.equal(lines[0].includes(FAKE_TOKEN), false);
});
test('logger filters entries below the configured level', () => {
  const lines = [], logger = createLogger({ level: 'warn', write: line => lines.push(line) });
  logger.debug('quiet'); logger.info('quiet too'); logger.warn('shown');
  assert.equal(lines.length, 1); assert.equal(JSON.parse(lines[0]).msg, 'shown');
});