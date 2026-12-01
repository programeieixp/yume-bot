import { SlashCommandBuilder, MessageFlags } from 'discord.js';
import { pairPercent, shipTier, progressBar } from '../../utils/percentage.js';
import { yumeEmbed, COLORS } from '../../utils/theme.js';
function dailySalt() { return `ship:${new Date().toISOString().slice(0, 10)}`; }
export default {
  category: 'social', cooldownMs: 5000,
  data: new SlashCommandBuilder().setName('ship').setDescription('ดูความเข้ากันระหว่างคุณกับสมาชิกคนอื่นในเซิร์ฟเวอร์')
    .addUserOption(option => option.setName('user').setDescription('เลือกสมาชิกที่ต้องการ ship ด้วย').setRequired(true)),
  async execute(interaction) {
    const target = interaction.options.getUser('user', true);
    const ephemeral = { flags: MessageFlags.Ephemeral };
    if (target.bot) return interaction.reply({ content: 'ไม่สามารถ ship กับบอทได้นะ 🤖', ...ephemeral });
    if (target.id === interaction.user.id) return interaction.reply({ content: 'ไม่สามารถ ship กับตัวเองได้นะ 💭', ...ephemeral });
    const percent = pairPercent(interaction.user.id, target.id, dailySalt()), tier = shipTier(percent);
    const embed = yumeEmbed(COLORS.pink).setTitle('💞 ผลการ Ship')
      .setDescription(`${interaction.user} × ${target}\n\n**${percent}%** ${progressBar(percent)}\n${tier.emoji} ${tier.label}`);
    await interaction.reply({ embeds: [embed] });
  },
};