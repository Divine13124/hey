const db = require("../../database/economy.js");

module.exports = {
  name: "give",
  description: "Owner only – give money to a user",
  async execute(message, args) {
    const ownerId = "1346763353367908382"; // <- PUT YOUR DISCORD ID

    if (message.author.id !== ownerId) {
      return message.reply("❌ Only the owner can use this command.");
    }

    const user = message.mentions.users.first() ||
                 await message.client.users.fetch(args[0]).catch(() => null);

    if (!user) {
      return message.reply("❌ Mention a valid user.");
    }

    const amount = parseInt(args[1]);
    if (!amount || amount <= 0) {
      return message.reply("❌ Enter a valid amount.");
    }

    const newAmount = db.addMoney(message.guild.id, user.id, amount);

    message.channel.send(
      `💸 **Gave ${amount} coins to ${user.username}.**  
New wallet balance: **${newAmount}**`
    );
  }
};
