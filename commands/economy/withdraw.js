// commands/economy/withdraw.js
const eco = require("../../database/economy");

module.exports = {
  name: "withdraw",
  aliases: ["with"],
  description: "Withdraw from your bank to wallet",
  async execute(message, args) {
    if (!message.guild) return message.reply("This command works only in servers.");

    const amountArg = args[0];
    if (!amountArg) return message.reply("Usage: ,withdraw <amount>");

    // allow "all"
    let amount;
    if (amountArg.toLowerCase() === "all") {
      const user = eco.getUser(message.guild.id, message.author.id);
      amount = user.bank;
    } else {
      amount = parseInt(amountArg.replace(/[^0-9]/g, ""), 10);
    }

    if (!amount || amount <= 0) return message.reply("Enter a valid amount to withdraw.");

    const ok = eco.withdraw(message.guild.id, message.author.id, amount);
    if (!ok) return message.reply("You don't have enough money in bank.");

    return message.reply(`💼 You withdrew **${amount}** coins from your bank to your wallet.`);
  }
};
