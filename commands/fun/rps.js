const { ActionRowBuilder, ButtonBuilder, ButtonStyle } = require("discord.js");

module.exports = {
    name: "rps",
    aliases: ["rockpaperscissors", "rock", "paper", "scissors"],

    async execute(message) {
        // Step 1: Send menu with buttons
        const embed = {
            color: 0x5865F2,
            title: "🎮 Rock Paper Scissors",
            description: "Click a button below to make your choice!"
        };

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId("rps_rock")
                .setEmoji("🪨")
                .setStyle(ButtonStyle.Secondary),
            new ButtonBuilder()
                .setCustomId("rps_paper")
                .setEmoji("📄")
                .setStyle(ButtonStyle.Secondary),
            new ButtonBuilder()
                .setCustomId("rps_scissors")
                .setEmoji("✂️")
                .setStyle(ButtonStyle.Secondary)
        );

        const msg = await message.reply({ embeds: [embed], components: [row] });

        // Step 2: Create interaction collector
        const filter = (i) => i.user.id === message.author.id; // Only the command user can click
        const collector = msg.createMessageComponentCollector({ filter, time: 15000 });

        collector.on("collect", async (interaction) => {
            const userChoice = interaction.customId.replace("rps_", "");
            const options = ["rock", "paper", "scissors"];
            const botChoice = options[Math.floor(Math.random() * 3)];

            const win =
                (userChoice === "rock" && botChoice === "scissors") ||
                (userChoice === "paper" && botChoice === "rock") ||
                (userChoice === "scissors" && botChoice === "paper");

            let resultText =
                userChoice === botChoice
                    ? "It's a **tie**!"
                    : win
                    ? "You **win**! 🎉"
                    : "You **lose**! 😭";

            const resultEmbed = {
                color: win ? 0x00FF7F : userChoice === botChoice ? 0xFFCC00 : 0xFF4F4F,
                title: "🎮 Rock Paper Scissors Result",
                description: `
**You chose:** ${emoji(userChoice)}
**I chose:** ${emoji(botChoice)}

${resultText}
                `
            };

            // Disable buttons after choice
            const disabledRow = new ActionRowBuilder().addComponents(
                new ButtonBuilder()
                    .setCustomId("rps_rock")
                    .setEmoji("🪨")
                    .setStyle(ButtonStyle.Secondary)
                    .setDisabled(true),
                new ButtonBuilder()
                    .setCustomId("rps_paper")
                    .setEmoji("📄")
                    .setStyle(ButtonStyle.Secondary)
                    .setDisabled(true),
                new ButtonBuilder()
                    .setCustomId("rps_scissors")
                    .setEmoji("✂️")
                    .setStyle(ButtonStyle.Secondary)
                    .setDisabled(true)
            );

            await interaction.update({ embeds: [resultEmbed], components: [disabledRow] });
            collector.stop();
        });

        collector.on("end", () => {
            // If expired without clicking
            if (!msg.editable) return;
        });

        function emoji(c) {
            return c === "rock" ? "🪨" : c === "paper" ? "📄" : "✂️";
        }
    }
};
