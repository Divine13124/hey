const eco = require("../../database/economy");
const { EmbedBuilder } = require("discord.js");

module.exports = {
    name: "balance",
    description: "Shows the amount of money you have",
    aliases: ["bal", "wallet"],

    async execute(message) {
        const row = eco.getUser(message.guild.id, message.author.id);

        const embed = new EmbedBuilder()
            .setColor(0x000000)
            .setAuthor({
                name: `${message.author.username}'s Balance`,
                iconURL: message.author.displayAvatarURL({ dynamic: true })
            })
            .setDescription(
                `💰 **Wallet:** \`${row.wallet}\`\n` +
                `🏦 **Bank:** \`${row.bank}\`\n` +
                `💵 **Total:** \`${row.wallet + row.bank}\``
            )
            .setFooter({ text: "Use ,deposit or ,withdraw to manage your money." });

        return message.reply({ embeds: [embed] });
    }
};
