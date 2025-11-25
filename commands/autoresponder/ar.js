const ar = require("../../database/autoresponder");
const { EmbedBuilder } = require("discord.js");

module.exports = {
    name: "autoresponse",
    description: "Sets up a Autoresponse",
    aliases: ["ar"],

    async execute(message, args) {
        const sub = args[0];

        // If no sub-command
        if (!sub) {
            return message.reply({
                embeds: [
                    new EmbedBuilder()
                        .setColor(0x000000)
                        .setTitle("⚙️ autoresponder command")
                        .setDescription(
                            "**Usage:**\n" +
                            "`,ar add <trigger> <response>`\n" +
                            "`,ar remove <trigger>`\n" +
                            "`,ar list`"
                        )
                ]
            });
        }

        // -------------------------------------
        // ADD AUTORESPONSE
        // -------------------------------------
        if (sub === "add") {
            const trigger = args[1];
            const response = args.slice(2).join(" ");

            if (!trigger || !response) {
                return message.reply({
                    embeds: [
                        new EmbedBuilder()
                            .setColor(0x000000)
                            .setTitle("⚠️ Incorrect Format")
                            .setDescription("Use:\n`,ar add <trigger> <response>`")
                    ]
                });
            }

            ar.add(message.guild.id, trigger, response);

            return message.reply({
                embeds: [
                    new EmbedBuilder()
                        .setColor(0x00C851)
                        .setTitle("✅ Autoresponse Added")
                        .addFields(
                            { name: "Trigger", value: `\`${trigger}\`` },
                            { name: "Response", value: response }
                        )
                ]
            });
        }

        // -------------------------------------
        // REMOVE AUTORESPONSE
        // -------------------------------------
        if (sub === "remove") {
            const trigger = args[1];
            if (!trigger) {
                return message.reply({
                    embeds: [
                        new EmbedBuilder()
                            .setColor(0x000000)
                            .setTitle("⚠️ Incorrect Format")
                            .setDescription("Use:\n`,ar remove <trigger>`")
                    ]
                });
            }

            ar.remove(message.guild.id, trigger);

            return message.reply({
                embeds: [
                    new EmbedBuilder()
                        .setColor(0xFF4444)
                        .setTitle("🗑 Autoresponse Removed")
                        .setDescription(`Removed trigger: \`${trigger}\``)
                ]
            });
        }

        // -------------------------------------
        // LIST AUTORESPONDERS
        // -------------------------------------
        if (sub === "list") {
            const data = ar.list(message.guild.id);

            if (data.length === 0) {
                return message.reply({
                    embeds: [
                        new EmbedBuilder()
                            .setColor(0x000000)
                            .setTitle("📭 No Autoresponders Found")
                            .setDescription("Use `,ar add` to create one.")
                    ]
                });
            }

            const listText = data
                .map(r => `\`${r.trigger}\` → ${r.response}`)
                .join("\n");

            return message.reply({
                embeds: [
                    new EmbedBuilder()
                        .setColor(0x000000)
                        .setTitle("🤖 Active Autoresponders")
                        .setDescription(listText)
                ]
            });
        }

        // Invalid subcommand
        return message.reply({
            embeds: [
                new EmbedBuilder()
                    .setColor(0x000000)
                    .setTitle("❓ Invalid Subcommand")
                    .setDescription("Use `,ar` to view correct usage.")
            ]
        });
    }
};
