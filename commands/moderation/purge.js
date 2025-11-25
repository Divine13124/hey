// @ts-nocheck

// commands/moderation/purge.js

/**
 * @file Purge command
 * Clears messages from the channel.
 * Usage: ,purge <1-100>
 */

 /**
  * @param {import('discord.js').Message} message
  * @param {string[]} args
  */
module.exports = {
  name: "purge",
  aliases: ["clear"],
  description: "Clear messages. Usage: ,purge <1-100>",
  async execute(message, args) {
    try {
      if (!message.member.permissions.has("ManageMessages")) {
        return message.reply("❌ You don't have permission to manage messages.");
      }

      const amount = parseInt(args[0], 10);
      if (!amount || amount < 1 || amount > 100) {
        return message.reply("❌ Enter a number between 1 and 100. Example: ,purge 10");
      }

      // bulkDelete can throw if messages older than 14 days, so we pass true to filter
      await message.channel.bulkDelete(amount, true);

      const reply = await message.channel.send(`🧹 Cleared **${amount}** messages.`);
      // delete confirmation after 3 seconds
      setTimeout(() => reply.delete().catch(() => {}), 3000);
    } catch (err) {
      console.error("purge command error:", err);
      return message.reply("❌ Could not clear messages. Make sure messages are not older than 14 days.");
    }
  }
};
