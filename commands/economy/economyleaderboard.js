// commands/economy/economyleaderboard.js
const eco = require("../../database/economy");
const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "eco-leaderboard",
  aliases: ["moneylb", "ecolb"],
  description: "Shows the economy leaderboard",

  async execute(message) {
    const rows = eco.getLeaderboard(message.guild.id, 10);

    if (!rows.length)
      return message.reply("💸 No economy data yet.");

    const embed = new EmbedBuilder()
      .setColor(0x2b2d31) // clean dark grey embed
      .setTitle("💰 Economy Leaderboard")
      .setDescription("Top richest users in the server")
      .setThumbnail(message.guild.iconURL({ dynamic: true }))
      .setFooter({ text: `Requested by ${message.author.username}` });

    // Format users without pinging
    const lines = rows.map((u, i) => {
      const total = u.wallet + u.bank;

      return `**${i + 1}.** <@${u.userId}>  
  👜 Wallet: **${u.wallet}**  
  🏦 Bank: **${u.bank}**  
  💵 Total: **${total}**`;
    });

    embed.addFields({
      name: "Top Users",
      value: lines.join("\n\n") // spacing so it looks smooth
    });

    return message.reply({ embeds: [embed] });
  }
};
