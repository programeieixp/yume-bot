import { InteractionContextType, SlashCommandBuilder } from 'discord.js';

export default {
  category: 'music',
  cooldownMs: 3000,
  data: new SlashCommandBuilder().setName('stop').setDescription('หยุดเพลงและล้างคิว').setContexts(InteractionContextType.Guild),
  async execute(interaction, { distube }) {
    if (!interaction.inCachedGuild()) return interaction.reply({ content: 'ใช้ในเซิร์ฟเวอร์เท่านั้น', ephemeral: true });
    const queue = distube.getQueue(interaction.guildId);
    if (!queue) return interaction.reply({ content: 'ตอนนี้ยังไม่มีเพลงในคิว', ephemeral: true });
    await interaction.deferReply();
    await queue.stop();
    await distube.voices.leave(interaction.guildId).catch(() => {});
    await interaction.editReply('หยุดเพลงและล้างคิวแล้ว ⏹️');
  }
};
