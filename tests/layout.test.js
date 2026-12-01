import { test } from 'node:test';
import assert from 'node:assert/strict';
import { layoutPanels } from '../src/imageGenerator/layout.js';
const W = 800, H = 400;
test('one-panel layout fills the inner width and is centred horizontally', () => {
  const [p] = layoutPanels(1, { width: W, height: H }); assert.equal(p.x, 32); assert.equal(p.w, W - 64); assert.equal(p.cx, W / 2);
});
test('two-panel layout has equal widths and a gap between panels', () => {
  const [a, b] = layoutPanels(2, { width: W, height: H, gap: 24 }); assert.equal(a.w, b.w); assert.equal(b.x - (a.x + a.w), 24);
});
test('avatars fit inside their panel and inside the canvas', () => {
  for (const count of [1, 2]) for (const p of layoutPanels(count, { width: W, height: H })) {
    assert.ok(p.cx - p.r >= p.x); assert.ok(p.cx + p.r <= p.x + p.w); assert.ok(p.cy - p.r >= 0); assert.ok(p.labelY <= H);
  }
});
test('two panels do not overlap', () => { const [a, b] = layoutPanels(2, { width: W, height: H }); assert.ok(a.x + a.w <= b.x); });
test('unsupported panel counts are rejected', () => { assert.throws(() => layoutPanels(0), RangeError); assert.throws(() => layoutPanels(3), RangeError); });