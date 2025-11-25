const eco = require("../../database/economy");
const { 
    EmbedBuilder, 
    ActionRowBuilder, 
    ButtonBuilder, 
    ButtonStyle 
} = require("discord.js");

// CARD DATA
const cards = [
    { value: 2, emoji: "2️⃣" }, { value: 3, emoji: "3️⃣" }, { value: 4, emoji: "4️⃣" },
    { value: 5, emoji: "5️⃣" }, { value: 6, emoji: "6️⃣" }, { value: 7, emoji: "7️⃣" },
    { value: 8, emoji: "8️⃣" }, { value: 9, emoji: "9️⃣" }, { value: 10, emoji: "🔟" },
    { value: 10, emoji: "🟥" }, // Jack
    { value: 10, emoji: "🟦" }, // Queen
    { value: 10, emoji: "🟩" }, // King
    { value: 11, emoji: "🅰️" }  // Ace
];

// ------------------------------------
// 🔥 MONEY PARSER (supports all, half, 1k, 2m, etc.)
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
    if (/^[0-9]+m$/.test(input)) return parseInt(input) * 1000000;
    if (/^[0-9]+b$/.test(input)) return parseInt(input) * 1000000000;

    // remove commas/dollar signs
    input = input.replace(/[^0-9]/g, "");
    const n = parseInt(input);
    return n > 0 ? n : null;
}

// DRAW CARD
function drawCard() {
    return cards[Math.floor(Math.random() * cards.length)];
}

// TOTAL HAND WITH ACE CONTROL
function total(hand) {
    let sum = hand.reduce((a, c) => a + c.value, 0);
    let aces = hand.filter(c => c.value === 11).length;

    while (sum > 21 && aces > 0) {
        sum -= 10;
        aces--;
    }
    return sum;
}

module.exports = {
    name: "blackjack",
    description: "Play backjack using ur money",
    aliases: ["bj"],
    async execute(message, args) {
        const guildId = message.guild.id;
        const userId = message.author.id;

        const user = eco.getUser(guildId, userId);
        if (!args[0]) return message.reply("Usage: ,blackjack <bet>");

        // BET PARSER
        const bet = parseAmount(args[0], user.wallet);
        if (!bet || bet <= 0) return message.reply("Enter a valid bet amount.");

        if (bet > user.wallet) return message.reply("You don't have enough money.");

        // INITIAL HANDS
        let player = [drawCard(), drawCard()];
        let dealer = [drawCard(), drawCard()];

        // BUTTONS
        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId("bj_hit")
                .setLabel("Hit")
                .setStyle(ButtonStyle.Success),
            new ButtonBuilder()
                .setCustomId("bj_stand")
                .setLabel("Stand")
                .setStyle(ButtonStyle.Danger)
        );

        // FIRST EMBED
        const embed = new EmbedBuilder()
            .setColor(0x000000)
            .setAuthor({
                name: `${message.author.username}, you bet ${bet} to play blackjack`,
                iconURL: message.author.displayAvatarURL({ dynamic: true })
            })
            .addFields(
                {
                    name: `Dealer [${dealer[0].value} + ?]`,
                    value: `${dealer[0].emoji} 🂠`
                },
                {
                    name: `${message.author.username} [${total(player)}]`,
                    value: `${player.map(c => c.emoji).join(" ")}`
                }
            )
            .setFooter({ text: "🎲 ~ game in progress" });

        const gameMsg = await message.reply({
            embeds: [embed],
            components: [row]
        });

        const collector = gameMsg.createMessageComponentCollector({
            filter: (i) => i.user.id === userId,
            time: 30000
        });

        // BUTTON HANDLERS
        collector.on("collect", async (btn) => {

            // ---------------- HIT ----------------
            if (btn.customId === "bj_hit") {
                player.push(drawCard());

                if (total(player) > 21) {
                    collector.stop("bust");
                    eco.removeMoney(guildId, userId, bet);

                    return btn.update({
                        embeds: [
                            new EmbedBuilder()
                                .setColor(0x000000)
                                .setTitle("💀 You busted!")
                                .addFields(
                                    { name: "Dealer", value: `${dealer.map(c => c.emoji).join(" ")} [${total(dealer)}]` },
                                    { name: "You", value: `${player.map(c => c.emoji).join(" ")} [${total(player)}]` }
                                )
                                .setFooter({ text: `Lost ${bet} coins` })
                        ],
                        components: []
                    });
                }

                const updated = EmbedBuilder.from(embed).spliceFields(
                    1, 1,
                    {
                        name: `${message.author.username} [${total(player)}]`,
                        value: `${player.map(c => c.emoji).join(" ")}`
                    }
                );

                return btn.update({ embeds: [updated], components: [row] });
            }

            // ---------------- STAND ----------------
            if (btn.customId === "bj_stand") {
                collector.stop("stand");

                while (total(dealer) < 17) dealer.push(drawCard());

                const p = total(player);
                const d = total(dealer);

                let result;
                if (d > 21 || p > d) {
                    eco.addMoney(guildId, userId, bet);
                    result = `🎉 You win **${bet}** coins!`;
                } else if (p < d) {
                    eco.removeMoney(guildId, userId, bet);
                    result = `💀 You lose **${bet}** coins.`;
                } else {
                    result = "🤝 It's a tie. Bet refunded.";
                }

                return btn.update({
                    embeds: [
                        new EmbedBuilder()
                            .setColor(0x000000)
                            .setTitle("🃏 Blackjack Results")
                            .addFields(
                                { name: "Dealer", value: `${dealer.map(c => c.emoji).join(" ")} [${d}]` },
                                { name: "You", value: `${player.map(c => c.emoji).join(" ")} [${p}]` }
                            )
                            .setFooter({ text: result })
                    ],
                    components: []
                });
            }
        });

        // ---------------- TIMEOUT ----------------
        collector.on("end", (_, reason) => {
            if (reason === "time") {
                gameMsg.edit({ components: [] });
            }
        });
    }
};
