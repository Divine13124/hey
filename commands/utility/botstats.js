const os = require("os");

module.exports = {
    name: "botstats",
    description: "shows the stats of bot",
    aliases: ["stats"],

    async execute(message, args, client) {
        const embed = {
            color: 0x00FF7F,
            title: "🤖 Bot Stats",
            fields: [
                { name: "Ping", value: `${client.ws.ping}ms`, inline: true },
                { name: "Servers", value: `${client.guilds.cache.size}`, inline: true },
                { name: "Users Cached", value: `${client.users.cache.size}`, inline: true },
                { name: "Platform", value: `${os.type()} ${os.arch()}`, inline: true },
                { name: "RAM Usage", value: `${(process.memoryUsage().heapUsed / 1024 / 1024).toFixed(2)} MB`, inline: true },
                { name: "Uptime", value: `<t:${Math.floor(Date.now() / 1000 - process.uptime())}:R>` }
            ]
        };

        message.reply({ embeds: [embed] });
    }
};
