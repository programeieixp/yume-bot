import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadConfig } from '../src/config/index.js';
const valid = { DISCORD_TOKEN: 'tok', DISCORD_CLIENT_ID: '123' };
test('loadConfig returns defaults for optional values', () => {
  const config = loadConfig(valid); assert.equal(config.port, 3000); assert.equal(config.logLevel, 'info'); assert.equal(config.devGuildId, null);
});
test('loadConfig result is frozen', () => { assert.throws(() => { 'use strict'; loadConfig(valid).port = 1; }, TypeError); });
test('loadConfig error lists missing names but not values', () => {
  assert.throws(() => loadConfig({ DISCORD_TOKEN: '  ' }), error => {
    assert.equal(error.code, 'CONFIG_MISSING'); assert.match(error.message, /DISCORD_TOKEN/); assert.match(error.message, /DISCORD_CLIENT_ID/); return true;
  });
});
test('loadConfig rejects an invalid PORT', () => {
  assert.throws(() => loadConfig({ ...valid, PORT: '70000' }), /PORT/); assert.throws(() => loadConfig({ ...valid, PORT: 'abc' }), /PORT/);
});
test('loadConfig rejects an unknown LOG_LEVEL', () => { assert.throws(() => loadConfig({ ...valid, LOG_LEVEL: 'verbose' }), /LOG_LEVEL/); });