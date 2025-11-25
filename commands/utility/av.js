const { EmbedBuilder } = require("discord.js");

module.exports = {
    name: "av",
     description: "shows u avatar of mentioned user",
    aliases: ["avatar", "pfp"],

    async execute(message, args) {
        const user = 
            message.mentions.users.first() ||
            message.author;

        const avatar = user.displayAvatarURL({ dynamic: true, size: 1024 });

        const embed = new EmbedBuilder()
            .setColor(0x2b2d31)
            .setTitle(`${user.username}'s Avatar`)
            .setImage(avatar)
            .setFooter({ text: "Requested by " + message.author.username })
            .setTimestamp();

        return message.reply({ embeds: [embed] });
    }
};
