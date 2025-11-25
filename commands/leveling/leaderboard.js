const {
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
} = require("discord.js");

const leveling = require("../../database/leveling");

module.exports = {
    name: "leaderboard",
    aliases: ["lb"],
    description: "Shows the leveling leaderboard with pages.",

    async execute(message, args) {
        const guildId = message.guild.id;
        const limit = 10;

        const all = leveling.getLeaderboard(guildId, 9999);
        if (!all || all.length === 0)
            return message.reply("No XP data found.");

        const pages = [];
        for (let i = 0; i < all.length; i += limit) {
            pages.push(all.slice(i, i + limit));
        }

        let page = 0;

        function generateEmbed() {
            const entries = pages[page];

            const desc = entries
                .map(
                    (data, i) =>
                        `**${page * limit + i + 1}.** <@${data.userId}> → Level **${data.level}** (${data.xp.toLocaleString()} XP)`
                )
                .join("\n");

            return new EmbedBuilder()
                .setColor(0x000000)
                .setTitle("🏆 Server Leaderboard")
                .setDescription(desc || "No users on this page.")
                .setFooter({
                    text: `Page ${page + 1} of ${pages.length}`,
                });
        }

        const buttons = () =>
            new ActionRowBuilder().addComponents(
                new ButtonBuilder()
                    .setCustomId("first")
                    .setEmoji("⏮️")
                    .setStyle(ButtonStyle.Secondary)
                    .setDisabled(page === 0),

                new ButtonBuilder()
                    .setCustomId("prev")
                    .setEmoji("◀️")
                    .setStyle(ButtonStyle.Secondary)
                    .setDisabled(page === 0),

                new ButtonBuilder()
                    .setCustomId("next")
                    .setEmoji("▶️")
                    .setStyle(ButtonStyle.Secondary)
                    .setDisabled(page === pages.length - 1),

                new ButtonBuilder()
                    .setCustomId("last")
                    .setEmoji("⏭️")
                    .setStyle(ButtonStyle.Secondary)
                    .setDisabled(page === pages.length - 1)
            );

        const msg = await message.reply({
            embeds: [generateEmbed()],
            components: [buttons()],
        });

        const collector = msg.createMessageComponentCollector({
            time: 60000,
        });

        collector.on("collect", async (interaction) => {
            if (interaction.user.id !== message.author.id)
                return interaction.reply({
                    content: "Only you can change pages.",
                    ephemeral: true,
                });

            if (interaction.customId === "first") page = 0;
            if (interaction.customId === "prev") page--;
            if (interaction.customId === "next") page++;
            if (interaction.customId === "last") page = pages.length - 1;

            await interaction.update({
                embeds: [generateEmbed()],
                components: [buttons()],
            });
        });

        collector.on("end", () => {
            try {
                msg.edit({ components: [] });
            } catch {}
        });
    },
};
