import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CooldownManager } from '../src/utils/cooldown.js';
function clock(start = 0) { let t = start; return { now: () => t, advance: ms => { t += ms; } }; }
test('first use is allowed and the second is blocked with retryAfterMs', () => {
  const c = clock(), cd = new CooldownManager({ now: c.now });
  assert.deepEqual(cd.check('u:ship', 5000), { ok: true, retryAfterMs: 0 });
  assert.deepEqual(cd.check('u:ship', 5000), { ok: false, retryAfterMs: 5000 });
});
test('use is allowed again after the cooldown has elapsed', () => {
  const c = clock(), cd = new CooldownManager({ now: c.now }); cd.check('u:ship', 5000);
  c.advance(4999); assert.equal(cd.check('u:ship', 5000).ok, false);
  c.advance(1); assert.equal(cd.check('u:ship', 5000).ok, true);
});
test('cooldowns are independent per key', () => {
  const cd = new CooldownManager({ now: clock().now }); cd.check('alice:ship', 5000);
  assert.equal(cd.check('bob:ship', 5000).ok, true); assert.equal(cd.check('alice:ping', 3000).ok, true);
});
test('sweep removes expired entries', () => {
  const c = clock(), cd = new CooldownManager({ now: c.now }); cd.check('a', 1000); cd.check('b', 10000);
  c.advance(2000); cd.sweep(); assert.equal(cd.expiresAt.has('a'), false); assert.equal(cd.expiresAt.has('b'), true);
});