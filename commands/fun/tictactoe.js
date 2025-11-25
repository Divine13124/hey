const { ActionRowBuilder, ButtonBuilder, ButtonStyle } = require("discord.js");

module.exports = {
    name: "tictactoe",
    aliases: ["ttt"],

    async execute(message) {
        const opponent = message.mentions.users.first();
        if (!opponent || opponent.bot || opponent.id === message.author.id)
            return message.reply("Mention a valid player. Example: `,ttt @user`");

        // Game data
        let board = Array(9).fill(null);
        let current = message.author;

        // Return emoji based on board slot
        const getEmoji = (val) =>
            val === "X" ? "❌" :
            val === "O" ? "⭕" :
            "⬛";  // empty tile

        // Create the grid of buttons
        const renderBoard = () => {
            const rows = [];

            for (let i = 0; i < 3; i++) {
                const row = new ActionRowBuilder();
                for (let j = 0; j < 3; j++) {
                    const idx = i * 3 + j;
                    const mark = board[idx];

                    row.addComponents(
                        new ButtonBuilder()
                            .setCustomId(`ttt_${idx}`)
                            .setEmoji(getEmoji(mark))
                            .setStyle(
                                mark === "X"
                                    ? ButtonStyle.Danger
                                    : mark === "O"
                                    ? ButtonStyle.Primary
                                    : ButtonStyle.Secondary
                            )
                            .setDisabled(mark !== null)
                    );
                }
                rows.push(row);
            }
            return rows;
        };

        // Winning combos
        const wins = [
            [0,1,2],[3,4,5],[6,7,8],
            [0,3,6],[1,4,7],[2,5,8],
            [0,4,8],[2,4,6]
        ];

        const checkWinner = () => {
            for (let [a, b, c] of wins) {
                if (board[a] && board[a] === board[b] && board[b] === board[c]) {
                    return board[a];
                }
            }
            if (board.every((c) => c !== null)) return "draw";
            return null;
        };

        // Initial message
        let embed = {
            color: 0x5865F2,
            description: `It's **${current.username}**'s turn`
        };

        const gameMsg = await message.reply({
            embeds: [embed],
            components: renderBoard()
        });

        const filter = (i) =>
            [message.author.id, opponent.id].includes(i.user.id);

        const collector = gameMsg.createMessageComponentCollector({ filter, time: 60000 });

        collector.on("collect", async (interaction) => {
            if (interaction.user.id !== current.id)
                return interaction.reply({ content: "Not your turn!", ephemeral: true });

            const index = parseInt(interaction.customId.split("_")[1]);

            if (board[index] !== null)
                return interaction.reply({ content: "Spot already taken!", ephemeral: true });

            // Make move
            board[index] = current.id === message.author.id ? "X" : "O";

            // Check win state
            const winner = checkWinner();

            if (winner === "X" || winner === "O") {
                const winUser = winner === "X" ? message.author : opponent;

                return interaction.update({
                    embeds: [{
                        color: 0x00FF7F,
                        description: `🎉 **${winUser.username} wins!**`
                    }],
                    components: renderBoard().map(row =>
                        new ActionRowBuilder().addComponents(
                            row.components.map(b => b.setDisabled(true))
                        )
                    )
                });
            }

            if (winner === "draw") {
                return interaction.update({
                    embeds: [{
                        color: 0xFFCC00,
                        description: "🤝 **It's a draw!**"
                    }],
                    components: renderBoard().map(row =>
                        new ActionRowBuilder().addComponents(
                            row.components.map(b => b.setDisabled(true))
                        )
                    )
                });
            }

            // Switch turn
            current = current.id === message.author.id ? opponent : message.author;

            await interaction.update({
                embeds: [{
                    color: 0x5865F2,
                    description: `It's **${current.username}**'s turn`
                }],
                components: renderBoard()
            });
        });

        collector.on("end", async () => {
            try {
                await gameMsg.edit({
                    embeds: [{
                        color: 0x999999,
                        description: "⏳ Game ended due to inactivity."
                    }],
                    components: renderBoard().map(row =>
                        new ActionRowBuilder().addComponents(
                            row.components.map(b => b.setDisabled(true))
                        )
                    )
                });
            } catch {}
        });
    }
};
