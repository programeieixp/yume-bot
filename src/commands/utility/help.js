import { SlashCommandBuilder, MessageFlags } from 'discord.js';
import { yumeEmbed } from '../../utils/theme.js';
const MAX_DESCRIPTION = 4000;
export default {
  category: 'utility', cooldownMs: 3000,
  data: new SlashCommandBuilder().setName('help').setDescription('แสดงรายการคำสั่งทั้งหมดของ Yume Bot'),
  async execute(interaction) {
    const lines = [...interaction.client.commands.values()].map(command => `/${command.data.name} — ${command.data.description}`);
    let description = lines.join('\n');
    if (description.length > MAX_DESCRIPTION) description = `${description.slice(0, MAX_DESCRIPTION)}\n…`;
    const embed = yumeEmbed().setTitle('🌸 คำสั่งของ Yume Bot').setDescription(description || 'ยังไม่มีคำสั่งที่พร้อมใช้งาน');
    await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
  },
}