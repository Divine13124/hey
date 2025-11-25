// commands/moderation/untimeout.js
module.exports = {
  name: "untimeout",
  aliases: ["free"],
  description: "Remove timeout from a user. Usage: ,free @user",
  async execute(message, args) {
    try {
      if (!message.member.permissions.has("ModerateMembers"))
        return message.reply("❌ You don't have permission to remove timeouts.");

      const member = message.mentions.members.first();
      if (!member) return message.reply("❌ Mention a member to remove timeout from.");

      await member.timeout(null);
      return message.channel.send(`🟢 Removed timeout from **${member.user.tag}**`);
    } catch (err) {
      console.error("untimeout command error:", err);
      return message.reply("❌ I couldn't remove the timeout. Make sure I have sufficient permissions.");
    }
  }
};
