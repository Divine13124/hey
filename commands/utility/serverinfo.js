const { EmbedBuilder } = require("discord.js");

module.exports = {
    name: "serverinfo",
    aliases: ["si"],
    description: "Shows detailed information about the server.",

    async execute(message) {
        const guild = message.guild;

        const created = `<t:${Math.floor(guild.createdTimestamp / 1000)}:D> (<t:${Math.floor(guild.createdTimestamp / 1000)}:R>)`;
        const joined = `<t:${Math.floor(message.member.joinedTimestamp / 1000)}:D> (<t:${Math.floor(message.member.joinedTimestamp / 1000)}:R>)`;

        const members = guild.members.cache;
        const totalUsers = members.filter(m => !m.user.bot).size;
        const totalBots = members.filter(m => m.user.bot).size;

        const channels = guild.channels.cache;
        const textChannels = channels.filter(c => c.type === 0).size;
        const voiceChannels = channels.filter(c => c.type === 2).size;
        const categories = channels.filter(c => c.type === 4).size;

        const boosts = guild.premiumSubscriptionCount ?? 0;
        const boostLevel = guild.premiumTier ?? 0;

        const vanity = guild.vanityURLCode ? guild.vanityURLCode : "None";

        const embed = new EmbedBuilder()
            .setColor(0x000000)
            .setAuthor({
                name: `${guild.name} (${guild.id})`,
                iconURL: guild.iconURL({ size: 256, dynamic: true })
            })
            .setTitle(`${guild.name} — Server Info`)
            .setDescription(
                guild.description
                    ? guild.description
                    : "No server description."
            )
            .setThumbnail(guild.iconURL({ dynamic: true }))
            .addFields(
                {
                    name: "📅 Created On",
                    value: created,
                    inline: false
                },
                {
                    name: "📥 You Joined",
                    value: joined,
                    inline: false
                },
                {
                    name: "📊 Counts",
                    value: `Roles: **${guild.roles.cache.size}**\nEmojis: **${guild.emojis.cache.size}**\nStickers: **${guild.stickers.cache.size}**`,
                    inline: true
                },
                {
                    name: "👥 Members",
                    value: `Users: **${totalUsers}**\nBots: **${totalBots}**\nTotal: **${guild.memberCount}**`,
                    inline: true
                },
                {
                    name: "🔊 Channels",
                    value: `Text: **${textChannels}**\nVoice: **${voiceChannels}**\nCategories: **${categories}**`,
                    inline: true
                },
                {
                    name: "ℹ️ Info",
                    value: `Vanity: **${vanity}**\nPopularity: **${guild.memberCount}/${guild.maximumMembers ?? "?"}**`,
                    inline: true
                },
                {
                    name: "🚀 Boost",
                    value: `Boosts: **${boosts}**\nLevel: **${boostLevel}**\nBoosters: **${guild.members.cache.filter(m => m.premiumSince).size}**`,
                    inline: true
                },
                {
                    name: "🎨 Design",
                    value:
                        `Icon: [here](${guild.iconURL({ size: 4096, dynamic: true }) || ""})\n` +
                        `Banner: ${guild.bannerURL({ size: 4096 }) ? `[here](${guild.bannerURL({ size: 4096 })})` : "None"}\n` +
                        `Splash: ${guild.splashURL({ size: 4096 }) ? `[here](${guild.splashURL({ size: 4096 })})` : "None"}`,
                    inline: true
                }
            )
            .setFooter({
                text: `Guild ID: ${guild.id} • Shard: ${message.guild.shardId + 1}/${message.client.shard?.count ?? 1}`
            });

        return message.reply({ embeds: [embed] });
    }
};
