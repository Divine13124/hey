const { db } = require("../../index");
const { EmbedBuilder } = require("discord.js");

module.exports = {
    name: "afk",
    description: "sets u afk",
    aliases: ["away"],

    async execute(message, args) {
        const reason = args.join(" ") || "AFK";

        // Save AFK status
        db.prepare(`
            INSERT OR REPLACE INTO afk (userID, reason, time)
            VALUES (?, ?, ?)
        `).run(message.author.id, reason, Date.now());

        // Aesthetic embed
        const embed = new EmbedBuilder()
            .setColor(0x000000)
            .setTitle("💤 You are now AFK")
            .setDescription(`Reason: **${reason}**`)
            .setThumbnail(message.author.displayAvatarURL({ dynamic: true }))
            .setFooter({ text: "I'll notify others when they ping you." });

        return message.reply({ embeds: [embed] });
    }
};
