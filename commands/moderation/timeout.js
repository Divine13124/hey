module.exports = {
  name: "timeout",
  description: "Timeout a user",
  async execute(message, args) {
    if (!message.member.permissions.has("ModerateMembers"))
      return message.reply("❌ You don't have permission to timeout users.");

    const user = message.mentions.members.first();
    if (!user) return message.reply("❌ Mention someone to timeout.");

    const duration = parseInt(args[1]);
    if (!duration) return message.reply("⏳ Provide time in minutes.");

    const reason = args.slice(2).join(" ") || "No reason provided";

    try {
      await user.timeout(duration * 60 * 1000, reason);
      message.channel.send(
        `⏳ Timed out **${user.user.tag}** for ${duration} minutes.`
      );
    } catch {
      message.reply("❌ I couldn't timeout that user.");
    }
  }
};
