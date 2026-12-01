import { EmbedBuilder } from 'discord.js';
export const COLORS = Object.freeze({ lavender: 0xc8a2f5, pink: 0xf9a8d4, purple: 0x8b5cf6, error: 0xf38ba8 });
export function yumeEmbed(color = COLORS.lavender) {
  return new EmbedBuilder().setColor(color).setFooter({ text: 'Yume Bot 🌸' });
}