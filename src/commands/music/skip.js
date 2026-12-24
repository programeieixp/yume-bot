import { InteractionContextType, SlashCommandBuilder } from 'discord.js';

export default {
  category: 'music',
  cooldownMs: 2000,
  data: new SlashCommandBuilder().setName('skip').setDescription('ข้ามเพลงปัจจุบัน').setContexts(InteractionContextType.Guild),
  async execute(interaction, { distube }) {
    if (!interaction.inCachedGuild()) return interaction.reply({ content: 'ใช้ในเซิร์ฟเวอร์เท่านั้น', ephemeral: true });
    const queue = distube.getQueue(interaction.guildId);
    if (!queue) return interaction.reply({ content: 'ตอนนี้ยังไม่มีเพลงในคิว', ephemeral: true });
    await interaction.deferReply();
    const next = await queue.skip();
    await interaction.editReply(next ? 'ข้ามเพลงแล้ว ⏭️' : 'ข้ามเพลงแล้ว ไม่มีเพลงถัดไป');
  }
};
