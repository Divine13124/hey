const eco = require("../../database/economy");
const { EmbedBuilder } = require("discord.js");

// ------------------------------------
// 🔥 BET PARSER (all, half, 1k, 2m, etc.)
// ------------------------------------
function parseAmount(input, wallet) {
    if (!input) return null;
    input = input.toLowerCase();

    if (["all", "max", "everything"].includes(input)) return wallet;
    if (input === "half") return Math.floor(wallet / 2);
    if (input === "quarter") return Math.floor(wallet * 0.25);
    if (input === "third") return Math.floor(wallet / 3);

    // 1k / 2m / 3b support
    if (/^[0-9]+k$/.test(input)) return parseInt(input) * 1000;
    if (/^[0-9]+m$/.test(input)) return parseInt(input) * 1_000_000;
    if (/^[0-9]+b$/.test(input)) return parseInt(input) * 1_000_000_000;

    // clean and convert regular numbers
    const num = parseInt(input.replace(/[^0-9]/g, ""));
    return num > 0 ? num : null;
}

module.exports = {
    name: "deposit",
    description: "deposit ur money in a bank",
    aliases: ["dep"],

    async execute(message, args) {
        const guildId = message.guild.id;
        const userId = message.author.id;

        const user = eco.getUser(guildId, userId);

        if (!args[0])
            return message.reply("Usage: ,deposit <amount>");

        const amount = parseAmount(args[0], user.wallet);
        if (!amount || amount <= 0)
            return message.reply("Enter a valid amount.");

        if (amount > user.wallet)
            return message.reply("You don't have that much in your wallet.");

        eco.deposit(guildId, userId, amount);

        const embed = new EmbedBuilder()
            .setColor(0x000000)
            .setAuthor({
                name: `${message.author.username} deposited money`,
                iconURL: message.author.displayAvatarURL({ dynamic: true })
            })
            .addFields(
                { name: "🏦 Deposited Amount", value: `**${amount} coins**`, inline: true },
                { name: "💰 Wallet (after)", value: `${eco.getUser(guildId, userId).wallet}`, inline: true },
                { name: "🏛️ Bank (after)", value: `${eco.getUser(guildId, userId).bank}`, inline: true }
            )
            .setFooter({ text: "Smart saving 🧠" });

        message.reply({ embeds: [embed] });
    }
};
