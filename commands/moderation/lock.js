module.exports = {
  name: "lock",
  description: "Lock the current channel",
  async execute(message) {
    if (!message.member.permissions.has("ManageChannels"))
      return message.reply("❌ You don't have permission.");

    await message.channel.permissionOverwrites.edit(
      message.guild.id,
      { SendMessages: false }
    );

    message.channel.send("🔒 Channel locked.");
  }
};
