// commands/moderation/mute.js
module.exports = {
  name: "mute",
  description: "Timeout a user",
  async execute(message, args) {
    try {
      if (!message.member.permissions.has("ModerateMembers"))
        return message.reply("❌ You don't have permission to mute (Moderate Members).");

      const member = message.mentions.members.first();
      if (!member) return message.reply("❌ Mention a member to mute.");

      const minutes = parseInt(args[1], 10);
      if (!minutes || minutes <= 0)
        return message.reply("❗ Provide a duration in minutes. Example: ,mute @user 10 spamming");

      const reason = args.slice(2).join(" ") || "No reason provided";

      // timeout accepts milliseconds
      await member.timeout(minutes * 60 * 1000, reason);
      return message.channel.send(`🔇 Timed out **${member.user.tag}** for ${minutes} minute(s). Reason: ${reason}`);
    } catch (err) {
      console.error("mute command error:", err);
      return message.reply("❌ I couldn't timeout that user. Make sure my role is above theirs and I have Moderation permissions.");
    }
  }
};
