// commands/economy/slot.js
const eco = require("../../database/economy");
const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "slot",
  aliases: ["slots"],
  description: "Spin the slot machine!",

  async execute(message, args) {
    const guildId = message.guild.id;
    const userId = message.author.id;
    const user = eco.getUser(guildId, userId);

    if (!args[0]) return message.reply("❌ Usage: ,slot <bet>");

    // SMART BET PARSING
    let input = args[0].toLowerCase();
    let bet;

    if (["all", "max"].includes(input)) bet = user.wallet;
    else if (input === "half") bet = Math.floor(user.wallet / 2);
    else bet = parseInt(input);

    if (!bet || bet <= 0) return message.reply("❌ Enter a valid amount.");
    if (user.wallet < bet) return message.reply("❌ You don't have enough coins.");

    // SLOT SYMBOLS
    const symbols = ["❤️", "🍒", "🍋", "🔔", "🍀", "7️⃣"];
    const spin = () => symbols[Math.floor(Math.random() * symbols.length)];

    const s1 = spin();
    const s2 = spin();
    const s3 = spin();

    let payout = 0;
    let resultText = `${s1}  ${s2}  ${s3}`;

    // WIN CONDITIONS
    if (s1 === s2 && s2 === s3) {
      if (s1 === "7️⃣") payout = bet * 20; // jackpot
      else payout = bet * 5;

      eco.addMoney(guildId, userId, payout);

      const embed = new EmbedBuilder()
        .setColor(0x34c759)
        .setTitle("🎰 __SLOTS__")
        .setDescription(
          `**${resultText}**\n\n` +
          `❤️ **${message.author.username} bet ${bet.toLocaleString()}**\n` +
          `💰 **You won ${payout.toLocaleString()} coins!**`
        )
        .setFooter({ text: "🍀 JACKPOT! Triple match." });

      return message.reply({ embeds: [embed] });
    }

    // TWO OF A KIND
    if (s1 === s2 || s1 === s3 || s2 === s3) {
      payout = bet * 2;
      eco.addMoney(guildId, userId, payout);

      const embed = new EmbedBuilder()
        .setColor(0xffcc00)
        .setTitle("🎰 __SLOTS__")
        .setDescription(
          `**${resultText}**\n\n` +
          `❤️ **${message.author.username} bet ${bet.toLocaleString()}**\n` +
          `👍 **Two of a kind! You won ${payout.toLocaleString()} coins!**`
        )
        .setFooter({ text: "Almost lucky!" });

      return message.reply({ embeds: [embed] });
    }

    // LOSS
    eco.removeMoney(guildId, userId, bet);

    const embed = new EmbedBuilder()
      .setColor(0xd32f2f)
      .setTitle("🎰 __SLOTS__")
      .setDescription(
        `**${resultText}**\n\n` +
        `❤️ **${message.author.username} bet ${bet.toLocaleString()}**\n` +
        `💀 **You lost ${bet.toLocaleString()} coins.**`
      )
      .setFooter({ text: "Better luck next time..." });

    return message.reply({ embeds: [embed] });
  }
};
