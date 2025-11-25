const prefixDB = require("../../database/prefix");
const { EmbedBuilder } = require("discord.js");

module.exports = {
    name: "prefix",
    description: "Change the bot's prefix for this server",

    async execute(message, args) {
        if (!message.member.permissions.has("ManageGuild"))
            return message.reply("❌ You need **Manage Server** permission.");

        const newPrefix = args[0];
        if (!newPrefix || newPrefix.length > 3)
            return message.reply("❌ Prefix must be 1–3 characters.");

        prefixDB.setPrefix(message.guild.id, newPrefix);

        const embed = new EmbedBuilder()
            .setColor(0x2b2d31)
            .setTitle("🔧 Prefix Updated")
            .setDescription(`The new prefix is now **\`${newPrefix}\`**`)
            .setFooter({ text: "Use wisely" });

        return message.reply({ embeds: [embed] });
    }
};
