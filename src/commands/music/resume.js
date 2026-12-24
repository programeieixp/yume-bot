import { InteractionContextType, SlashCommandBuilder } from 'discord.js';

export default {
  category: 'music',
  cooldownMs: 2000,
  data: new SlashCommandBuilder().setName('resume').setDescription('เล่นเพลงต่อ').setContexts(InteractionContextType.Guild),
  async execute(interaction, { distube }) {
    if (!interaction.inCachedGuild()) return interaction.reply({ content: 'ใช้ในเซิร์ฟเวอร์เท่านั้น', ephemeral: true });
    const queue = distube.getQueue(interaction.guildId);
    if (!queue) return interaction.reply({ content: 'ตอนนี้ยังไม่มีเพลงในคิว', ephemeral: true });
    await interaction.deferReply();
    await queue.resume();
    await interaction.editReply('เล่นเพลงต่อแล้ว ▶️');
  }
};
