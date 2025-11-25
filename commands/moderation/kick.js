// commands/moderation/kick.js
const { EmbedBuilder } = require("discord.js");

module.exports = {
    name: "kick",
    description: "Kick a user from the server",
    aliases: [],

    async execute(message, args) {
        console.log("kick command triggered"); // debug

        // 1. Check member permission
        if (!message.member.permissions.has("KickMembers")) {
            return message.reply({
                embeds: [
                    new EmbedBuilder()
                        .setColor(0xff0000)
                        .setDescription("❌ You don't have permission to **kick members**.")
                ]
            });
        }

        // 2. Bot permission check
        if (!message.guild.members.me.permissions.has("KickMembers")) {
            return message.reply({
                embeds: [
                    new EmbedBuilder()
                        .setColor(0xff0000)
                        .setDescription("❌ I don't have permission to **kick members**.")
                ]
            });
        }

        // 3. Target user
        const member = message.mentions.members.first();
        if (!member) {
            return message.reply({
                embeds: [
                    new EmbedBuilder()
                        .setColor(0xffcc00)
                        .setDescription("❌ Please **mention a user** to kick.\nExample: `,kick @user being annoying`")
                ]
            });
        }

        // 4. Check if kickable by the bot (role position etc.)
        if (!member.kickable) {
            return message.reply({
                embeds: [
                    new EmbedBuilder()
                        .setColor(0xff0000)
                        .setDescription("❌ I can't kick that user (they might have a higher role than me).")
                ]
            });
        }

        const reason = args.slice(1).join(" ") || "No reason provided";

        try {
            await member.kick(reason);

            const embed = new EmbedBuilder()
                .setColor(0xff4444)
                .setTitle("👢 User Kicked")
                .addFields(
                    { name: "User", value: `${member.user.tag}`, inline: true },
                    { name: "Moderator", value: `${message.author.tag}`, inline: true },
                    { name: "Reason", value: reason }
                )
                .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
                .setTimestamp();

            return message.channel.send({ embeds: [embed] });
        } catch (err) {
            console.error("Kick error:", err);
            return message.reply({
                embeds: [
                    new EmbedBuilder()
                        .setColor(0xff0000)
                        .setDescription("❌ Something went wrong, I couldn't kick that user.")
                ]
            });
        }
    }
};
