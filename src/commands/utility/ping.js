import { SlashCommandBuilder } from 'discord.js';
import { yumeEmbed } from '../../utils/theme.js';
export default {
  category: 'utility', cooldownMs: 3000,
  data: new SlashCommandBuilder().setName('ping').setDescription('ตรวจสอบความเร็วการตอบสนองของบอท'),
  async execute(interaction) {
    const started = Date.now(); await interaction.deferReply();
    const roundTripMs = Date.now() - started;
    const embed = yumeEmbed().setTitle('🏓 Pong!').addFields(
      { name: 'ความหน่วงการตอบกลับ', value: `${roundTripMs} ms`, inline: true },
      { name: 'ความหน่วง WebSocket', value: `${interaction.client.ws.ping} ms`, inline: true });
    await interaction.editReply({ embeds: [embed] });
  },
};