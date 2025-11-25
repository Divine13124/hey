const leveling = require("../../database/leveling");

module.exports = {
    name: "xp",
    description: "Shows your level and XP",
    aliases: ["level", "profile"],

    async execute(message) {
        const guildId = message.guild.id;
        const userId = message.author.id;

        const profile = leveling.getProfile(guildId, userId);

        if (!profile) {
            return message.reply({
                embeds: [
                    {
                        color: 0xFF5555,
                        title: "📘 XP Profile",
                        description: "You haven't earned any XP yet.\nStart chatting to level up!",
                    }
                ]
            });
        }

        const embed = {
            color: 0x5865F2,
            title: `📘 XP Profile — ${message.author.username}`,
            thumbnail: {
                url: message.author.displayAvatarURL({ dynamic: true })
            },
            fields: [
                {
                    name: "⭐ Level",
                    value: `**${profile.level}**`,
                    inline: true
                },
                {
                    name: "📘 XP",
                    value: `**${profile.xp.toLocaleString()}**`,
                    inline: true
                }
            ],
            footer: {
                text: "Keep chatting to earn more XP!"
            }
        };

        message.reply({ embeds: [embed] });
    }
};
