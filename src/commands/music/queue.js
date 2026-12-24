import { InteractionContextType, SlashCommandBuilder } from 'discord.js';

const clean = value => String(value ?? 'ไม่ทราบชื่อ').replace(/\s+/g, ' ').slice(0, 100);

export default {
  category: 'music',
  cooldownMs: 3000,
  data: new SlashCommandBuilder().setName('queue').setDescription('ดูเพลงที่กำลังเล่นและเพลงถัดไป').setContexts(InteractionContextType.Guild),
  async execute(interaction, { distube }) {
    if (!interaction.inCachedGuild()) return interaction.reply({ content: 'ใช้ในเซิร์ฟเวอร์เท่านั้น', ephemeral: true });
    const queue = distube.getQueue(interaction.guildId);
    if (!queue) return interaction.reply('ยังไม่มีเพลงในคิว');
    const lines = [];
    if (queue.songs[0]) lines.push(`🎵 กำลังเล่น: **${clean(queue.songs[0].name)}** (${queue.songs[0].formattedDuration})`);
    const upcoming = queue.songs.slice(1);
    if (upcoming.length) {
      lines.push('', '**เพลงถัดไป**', ...upcoming.slice(0, 10).map((song, index) => `${index + 1}. ${clean(song.name)}`));
      if (upcoming.length > 10) lines.push(`และอีก ${upcoming.length - 10} เพลง`);
    } else lines.push('', 'ไม่มีเพลงรอในคิว');
    await interaction.reply(lines.join('\n').slice(0, 1900));
  }
};
