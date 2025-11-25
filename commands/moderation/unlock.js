module.exports = {
  name: "unlock",
  description: "Unlock the current channel",
  async execute(message) {
    if (!message.member.permissions.has("ManageChannels"))
      return message.reply("❌ You don't have permission.");

    await message.channel.permissionOverwrites.edit(
      message.guild.id,
      { SendMessages: true }
    );

    message.channel.send("🔓 Channel unlocked.");
  }
};
