const {
    EmbedBuilder,
    ActionRowBuilder,
    StringSelectMenuBuilder,
} = require("discord.js");
const fs = require("fs");
const { prefix } = require("../../config.json");

module.exports = {
    name: "help",
    aliases: ["h", "commands"],
    description: "Shows all bot commands in a clean menu.",

    async execute(message, args, client) {

        // Load categories and commands
        let categories = {};
        const commandFolders = fs.readdirSync("./commands");

        for (const folder of commandFolders) {
            const files = fs
                .readdirSync(`./commands/${folder}`)
                .filter(f => f.endsWith(".js"));

            categories[folder] = [];

            for (const file of files) {
                const command = require(`../${folder}/${file}`);

                categories[folder].push({
                    name: command.name,
                    desc:
                        command.description && command.description.trim().length > 0
                            ? command.description
                            : "No description provided."
                });
            }
        }

        // MAIN HELP EMBED
        const mainEmbed = new EmbedBuilder()
            .setColor(0x000000)
            .setAuthor({
                name: `${message.client.user.username} Help Menu`,
                iconURL: message.client.user.displayAvatarURL({ dynamic: true })
            })
            .setTitle("📘 Help Page")
            .setDescription(
                `Prefix: **${prefix}**\n` +
                `Total Commands: **${client.commands.size}**\n\n` +
                `Use the dropdown below to browse categories.`
            )
            .setThumbnail(message.client.user.displayAvatarURL({ dynamic: true }))
            .setFooter({ text: "Select a category to view its commands." });

        // SELECT MENU (with Home option)
        const menu = new StringSelectMenuBuilder()
            .setCustomId("help-menu")
            .setPlaceholder("Choose a category...")
            .addOptions([
                {
                    label: "Home",
                    description: "Return to the main help page",
                    value: "home"
                },
                ...Object.keys(categories).map(cat => ({
                    label: cat.charAt(0).toUpperCase() + cat.slice(1),
                    description: `${cat} commands`,
                    value: cat
                }))
            ]);

        const row = new ActionRowBuilder().addComponents(menu);

        // SEND MAIN HELP MESSAGE
        const msg = await message.reply({
            embeds: [mainEmbed],
            components: [row]
        });

        // COLLECTOR FOR SWITCHING PAGES
        const collector = msg.createMessageComponentCollector({
            time: 120000,
        });

        collector.on("collect", async (interaction) => {
            const selected = interaction.values[0];

            // If user selected HOME — return main page
            if (selected === "home") {
                return interaction.update({
                    embeds: [mainEmbed],
                    components: [row]
                });
            }

            // CATEGORY SELECTED
            const cmds = categories[selected];

            const categoryEmbed = new EmbedBuilder()
                .setColor(0x000000)
                .setTitle(`📂 ${selected.toUpperCase()} — Commands`)
                .setDescription(
                    cmds
                        .map(
                            c => `**${c.name}** — ${c.desc}`
                        )
                        .join("\n\n")
                )
                .setThumbnail(message.client.user.displayAvatarURL({ dynamic: true }))
                .setFooter({ text: "Use the dropdown to switch categories." });

            await interaction.update({
                embeds: [categoryEmbed],
                components: [row]
            });
        });

        // Disable dropdown after timeout
        collector.on("end", () => {
            try {
                msg.edit({ components: [] });
            } catch {}
        });
    }
};
