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

    input = input.replace(/[^0-9]/g, "");
    const n = parseInt(input);
    return n > 0 ? n : null;
}

module.exports = {
    name: "coinflip",
    aliases: ["cf"],
    description: "Flip a coin with a bet",

    async execute(message, args) {
        if (!message.guild) return;

        if (!args[0] || !args[1])
            return message.reply("Usage: ,coinflip <bet> <heads|tails>");

        const user = eco.getUser(message.guild.id, message.author.id);
        const bet = parseAmount(args[0], user.wallet);
        const choice = args[1].toLowerCase();

        if (!bet || bet <= 0)
            return message.reply("Enter a valid bet.");

        if (bet > user.wallet)
            return message.reply("You don't have enough money.");

        if (!["heads", "tails"].includes(choice))
            return message.reply("Choose **heads** or **tails**.");

        // Send "flipping" embed
        const flipping = new EmbedBuilder()
            .setColor(0x000000)
            .setTitle("🪙 Coin is flipping...")
            .setDescription("Good luck!")
            .setThumbnail("attachment://coin.gif");

        const gifPath = "images/coinflip.gif"; // put your gif inside /images folder

        const flipMsg = await message.reply({
            embeds: [flipping],
            files: [{ attachment: gifPath, name: "coin.gif" }]
        });

        // Simulate flip
        await new Promise(res => setTimeout(res, 2000));

        const result = Math.random() < 0.5 ? "heads" : "tails";

        let win = result === choice;
        if (win) eco.addMoney(message.guild.id, message.author.id, bet);
        else eco.removeMoney(message.guild.id, message.author.id, bet);

        const final = new EmbedBuilder()
            .setColor(win ? 0x00ff9d : 0xff4d4d)
            .setAuthor({
                name: `${message.author.username}'s Coinflip`,
                iconURL: message.author.displayAvatarURL({ dynamic: true })
            })
            .setDescription(
                `**You chose:** ${choice}\n` +
                `**Coin landed on:** **${result}**`
            )
            .addFields(
                {
                    name: win ? "🎉 You Won!" : "💀 You Lost",
                    value: win
                        ? `You gained **${bet}** coins.`
                        : `You lost **${bet}** coins.`,
                }
            )
            .setFooter({ text: "🪙 Thanks for playing!" });

        await flipMsg.edit({
            embeds: [final],
            files: []
        });
    }
};
