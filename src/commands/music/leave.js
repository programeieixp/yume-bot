import { InteractionContextType, SlashCommandBuilder } from 'discord.js';

export default {
  category: 'music',
  cooldownMs: 3000,
  data: new SlashCommandBuilder().setName('leave').setDescription('ให้ออกจากห้องเสียง').setContexts(InteractionContextType.Guild),
  async execute(interaction, { distube }) {
    if (!interaction.inCachedGuild()) return interaction.reply({ content: 'ใช้ในเซิร์ฟเวอร์เท่านั้น', ephemeral: true });
    const queue = distube.getQueue(interaction.guildId);
    if (!queue) return interaction.reply({ content: 'Yume ไม่ได้อยู่ในห้องเสียงนะ', ephemeral: true });
    await interaction.deferReply();
    await queue.voice.leave();
    await interaction.editReply('ออกจากห้องเสียงแล้ว 👋');
  }
};
