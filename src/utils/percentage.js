import { createHash } from 'node:crypto';
export function stablePercent(parts, salt = '') {
  const input = `${parts.map(String).join(':')}:${salt}`;
  return createHash('sha256').update(input).digest().readUInt32BE(0) % 101;
}
export function pairPercent(idA, idB, salt = '') {
  const [first, second] = [String(idA), String(idB)].sort();
  return stablePercent([first, second], salt);
}
const SHIP_TIERS = [
  { min: 85, label: 'คู่นี้มาเพื่อกันแล้ว!', emoji: '💜' },
  { min: 60, label: 'เข้ากันได้ดีมาก', emoji: '💗' },
  { min: 30, label: 'พอไปกันได้นะ', emoji: '🌸' },
  { min: 0, label: 'ยังไม่ค่อยเข้ากันเลย', emoji: '🥀' },
];
export function shipTier(percent) {
  if (!Number.isInteger(percent) || percent < 0 || percent > 100) throw new RangeError('percent must be an integer between 0 and 100');
  return SHIP_TIERS.find((tier) => percent >= tier.min);
}
export function progressBar(percent, length = 10) {
  const filled = Math.round((percent / 100) * length);
  return '▰'.repeat(filled) + '▱'.repeat(length - filled);
}