import { InteractionContextType, SlashCommandBuilder } from 'discord.js';

export default {
  category: 'music',
  cooldownMs: 5000,
  data: new SlashCommandBuilder()
    .setName('play')
    .setDescription('เล่นเพลงจาก YouTube หรือ SoundCloud')
    .setContexts(InteractionContextType.Guild)
    .addStringOption(option =>
      option.setName('เพลง')
        .setDescription('ชื่อเพลงหรือลิงก์')
        .setRequired(true)
        .setMaxLength(300)
    ),
  async execute(interaction, { distube }) {
    if (!interaction.inCachedGuild()) {
      await interaction.reply({ content: 'ใช้คำสั่งนี้ในเซิร์ฟเวอร์นะ', ephemeral: true });
      return;
    }
    const voiceChannel = interaction.member.voice.channel;
    if (!voiceChannel) {
      await interaction.reply({ content: 'เข้าห้องเสียงก่อนนะ แล้วค่อยสั่งเล่นเพลง', ephemeral: true });
      return;
    }
    await interaction.deferReply();
    const input = interaction.options.getString('เพลง', true);
    const { items } = await distube.play(voiceChannel, input, {
      metadata: { textChannelId: interaction.channelId }
    });
    await interaction.editReply(items.length === 1
      ? 'เพิ่มเพลงลงคิวแล้ว 🎵'
      : `เพิ่ม ${items.length} เพลงลงคิวแล้ว 🎵`);
  }
};
