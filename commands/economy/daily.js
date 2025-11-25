const eco = require("../../database/economy");
const { EmbedBuilder } = require("discord.js");

module.exports = {
    name: "daily",
    description: "give u money each day",
    aliases: ["d"],

    async execute(message) {
        const guildId = message.guild.id;
        const userId = message.author.id;

        const user = eco.getUser(guildId, userId);
        const now = Date.now();

        const ONE_DAY = 24 * 60 * 60 * 1000;

        // if no streak field, create it automatically
        if (!user.dailyStreak) user.dailyStreak = 0;

        // Check cooldown
        if (now - user.lastDaily < ONE_DAY) {
            const remaining = ONE_DAY - (now - user.lastDaily);
            const hours = Math.floor(remaining / (1000 * 60 * 60));
            const mins = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));

            const embed = new EmbedBuilder()
                .setColor(0xFFA500)
                .setTitle("⏳ Daily Already Claimed")
                .setDescription(
                    `You already claimed your daily reward.\n\n` +
                    `**Come back in:** **${hours}h ${mins}m**`
                )
                .setFooter({ text: "Keep your streak alive 🔥" });

            return message.reply({ embeds: [embed] });
        }

        // --- STREAK SYSTEM ---
        if (now - user.lastDaily <= ONE_DAY * 2) {
            user.dailyStreak += 1; // continue streak
        } else {
            user.dailyStreak = 1; // reset streak
        }

        const baseReward = 500;
        const bonus = (user.dailyStreak - 1) * 500;
        const totalReward = baseReward + bonus;

        // Save new values
        eco.addMoney(guildId, userId, totalReward);
        eco.setLastDaily(guildId, userId, now);

        // Save streak manually
        eco.setDailyStreak(guildId, userId, user.dailyStreak);

        const embed = new EmbedBuilder()
            .setColor(0x000000)
            .setTitle("🎁 Daily Reward Claimed!")
            .setThumbnail(message.author.displayAvatarURL({ dynamic: true }))
            .addFields(
                { name: "🔥 Streak", value: `${user.dailyStreak} days`, inline: true },
                { name: "💵 Base Reward", value: `500`, inline: true },
                { name: "✨ Streak Bonus", value: `${bonus}`, inline: true },
                { name: "🤑 Total Earned Today", value: `**${totalReward} coins**`, inline: false }
            )
            .setFooter({ text: "Come back tomorrow to increase your streak!" });

        message.reply({ embeds: [embed] });
    }
};
