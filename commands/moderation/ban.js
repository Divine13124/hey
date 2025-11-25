module.exports = {
  name: "ban",
  description: "Ban a user",
  async execute(message, args) {
    if (!message.member.permissions.has("BanMembers"))
      return message.reply("❌ You don't have permission to ban users.");

    const user = message.mentions.members.first();
    if (!user) return message.reply("❌ Mention someone to ban.");

    const reason = args.slice(1).join(" ") || "No reason provided";

    try {
      await user.ban({ reason });
      message.channel.send(`🔨 Banned **${user.user.tag}** | ${reason}`);
    } catch {
      message.reply("❌ I couldn't ban that user.");
    }
  }
};
