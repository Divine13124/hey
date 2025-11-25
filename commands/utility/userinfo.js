module.exports = {
    name: "userinfo",
    description: "shows the info of the user",
    aliases: ["ui", "whois"],

    async execute(message, args) {
        const user = message.mentions.users.first() || message.author;
        const member = message.guild.members.cache.get(user.id);

        const embed = {
            color: 0x00A2FF,
            title: `${user.username}'s Info`,
            thumbnail: { url: user.displayAvatarURL({ dynamic: true }) },
            fields: [
                { name: "Username", value: user.tag, inline: true },
                { name: "ID", value: user.id, inline: true },
                { name: "Joined Server", value: `<t:${Math.floor(member.joinedTimestamp / 1000)}:R>` },
                { name: "Account Created", value: `<t:${Math.floor(user.createdTimestamp / 1000)}:R>` }
            ]
        };

        message.reply({ embeds: [embed] });
    }
};
