const SUPPORTED_COUNTS = Object.freeze([1, 2]);
export function layoutPanels(count, options = {}) {
  if (!SUPPORTED_COUNTS.includes(count)) throw new RangeError(`layoutPanels supports 1 or 2 panels, got ${count}`);
  const { width = 800, height = 400, padding = 32, gap = 24, labelHeight = 56 } = options;
  const innerW = width - padding * 2, innerH = height - padding * 2;
  const panelW = count === 1 ? innerW : (innerW - gap) / 2;
  const panels = [];
  for (let i = 0; i < count; i++) {
    const x = padding + i * (panelW + gap), y = padding, availableH = innerH - labelHeight;
    const r = Math.floor(Math.min(panelW, availableH) / 2.6), cx = x + panelW / 2, cy = y + availableH / 2;
    panels.push({ x, y, w: panelW, h: innerH, cx, cy, r, labelY: cy + r + Math.floor(labelHeight / 2) });
  }
  return panels;
}