import { test } from 'node:test';
import assert from 'node:assert/strict';
import { stablePercent, pairPercent, shipTier, progressBar } from '../src/utils/percentage.js';
test('stablePercent is always an integer in 0..100', () => {
  for (let i = 0; i < 2000; i++) { const p = stablePercent([i, 'x'], 'salt'); assert.ok(Number.isInteger(p) && p >= 0 && p <= 100); }
});
test('stablePercent is deterministic for identical inputs', () => { assert.equal(stablePercent(['a', 'b'], 's'), stablePercent(['a', 'b'], 's')); });
test('pairPercent is symmetric regardless of argument order', () => { assert.equal(pairPercent('111', '222', 'd'), pairPercent('222', '111', 'd')); });
test('a different salt changes results for at least some pairs', () => {
  let differs = false; for (let i = 0; i < 50 && !differs; i++) differs = pairPercent(String(i), '999', 'day1') !== pairPercent(String(i), '999', 'day2'); assert.equal(differs, true);
});
test('shipTier maps boundaries to the expected Thai labels', () => {
  assert.equal(shipTier(0).label, 'ยังไม่ค่อยเข้ากันเลย'); assert.equal(shipTier(30).label, 'พอไปกันได้นะ');
  assert.equal(shipTier(60).label, 'เข้ากันได้ดีมาก'); assert.equal(shipTier(85).label, 'คู่นี้มาเพื่อกันแล้ว!'); assert.equal(shipTier(100).label, 'คู่นี้มาเพื่อกันแล้ว!');
});
test('shipTier rejects out-of-range or non-integer input', () => { assert.throws(() => shipTier(101), RangeError); assert.throws(() => shipTier(-1), RangeError); assert.throws(() => shipTier(50.5), RangeError); });
test('progressBar fills proportionally with a fixed length', () => {
  assert.equal(progressBar(0), '▱▱▱▱▱▱▱▱▱▱'); assert.equal(progressBar(100), '▰▰▰▰▰▰▰▰▰▰');
  assert.equal(progressBar(70).length, 10); assert.equal(progressBar(70), '▰▰▰▰▰▰▰▱▱▱');
});