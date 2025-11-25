// commands/economy/pay.js
const eco = require("../../database/economy");
const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "pay",
  aliases: ["give"],
  description: "Pay someone money",

  async execute(message, args) {
    const target = message.mentions.users.first();
    if (!target)
      return message.reply("❌ Mention someone to pay.");

    if (target.id === message.author.id)
      return message.reply("❌ You can't pay yourself.");

    if (target.bot)
      return message.reply("❌ You cannot pay a bot.");

    const guildId = message.guild.id;
    const payer = eco.getUser(guildId, message.author.id);

    let input = (args[1] || "").toLowerCase();
    let amount;

    // SMART AMOUNT SYSTEM
    if (["all", "max"].includes(input)) {
      amount = payer.wallet;
    } else if (input === "half") {
      amount = Math.floor(payer.wallet / 2);
    } else if (input === "quarter") {
      amount = Math.floor(payer.wallet / 4);
    } else {
      amount = parseInt(input);
      if (!amount || amount <= 0)
        return message.reply("❌ Enter a valid amount. (number/all/half/max)");
    }

    if (payer.wallet < amount)
      return message.reply("❌ You don't have enough money.");

    // Transfer money
    eco.removeMoney(guildId, message.author.id, amount);
    eco.addMoney(guildId, target.id, amount);

    const embed = new EmbedBuilder()
      .setColor(0x2b2d31)
      .setTitle("💸 Payment Sent")
      .setThumbnail(message.author.displayAvatarURL({ dynamic: true }))
      .addFields(
        { name: "Sender", value: `${message.author.username}`, inline: true },
        { name: "Receiver", value: `${target.username}`, inline: true },
        { name: "Amount", value: `**${amount}** coins`, inline: false }
      )
      .setFooter({ text: "Transaction complete" });

    return message.reply({ embeds: [embed] });
  }
};
