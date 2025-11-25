// -------------------- IMPORTS --------------------
const sqlite3 = require("sqlite3").verbose();
const dbLite = new sqlite3.Database("./database.db");

const leveling = require("../database/leveling");
const arDB = require("../database/autoresponder");
const prefixDB = require("../database/prefix");
const { EmbedBuilder } = require("discord.js");

// XP cooldown map
const xpCooldowns = new Map();
const COOLDOWN_MS = 10 * 1000; // 10 seconds

module.exports = {
  name: "messageCreate",
  async execute(message, client) {
    try {
      if (!message.guild) return;
      if (message.author.bot) return;

      const guildId = message.guild.id;
      const userId = message.author.id;

      // ---------------------------------------------------
      // XP SYSTEM
      // ---------------------------------------------------
      const key = `${guildId}_${userId}`;
      const now = Date.now();
      const last = xpCooldowns.get(key) || 0;

      if (now - last >= COOLDOWN_MS) {
        const xpGain = Math.floor(Math.random() * 8) + 5;
        const result = leveling.addXP(guildId, userId, xpGain);

        if (result.leveledUp) {
          message.channel.send(
            `🎉 **${message.author.username} leveled up from ${result.oldLevel} → ${result.newLevel}!**`
          );
        }

        xpCooldowns.set(key, now);
      }

      // ---------------------------------------------------
      // AUTORESPONDER
      // ---------------------------------------------------
      const responses = arDB.getAll(message.guild.id);

      for (const r of responses) {
        if (message.content.toLowerCase().includes(r.trigger)) {
          await message.channel.send(r.response);
          break;
        }
      }

      // ---------------------------------------------------
      // AFK SYSTEM
      // ---------------------------------------------------
      const { db } = require("../index");

      // Remove AFK when user sends a message
      const afkRow = db.prepare("SELECT * FROM afk WHERE userID = ?").get(message.author.id);

      if (afkRow) {
        db.prepare("DELETE FROM afk WHERE userID = ?").run(message.author.id);

        const backEmbed = new EmbedBuilder()
          .setColor(0x000000)
          .setTitle("👋 Welcome Back!")
          .setDescription("Your AFK status has been removed.")
          .setThumbnail(message.author.displayAvatarURL({ dynamic: true }));

        await message.reply({ embeds: [backEmbed] });
      }

      // If message mentions AFK users
      if (message.mentions.users.size > 0) {
        message.mentions.users.forEach(user => {
          const row = db.prepare("SELECT * FROM afk WHERE userID = ?").get(user.id);

          if (row) {
            const diff = Date.now() - row.time;

            const seconds = Math.floor(diff / 1000) % 60;
            const minutes = Math.floor(diff / 60000) % 60;
            const hours = Math.floor(diff / 3600000);

            const formatted =
              hours > 0 ? `${hours}h ${minutes}m` :
              minutes > 0 ? `${minutes}m ${seconds}s` :
              `${seconds}s`;

            const afkEmbed = new EmbedBuilder()
              .setColor(0x000000)
              .setTitle("💤 User is AFK")
              .addFields(
                { name: "User", value: user.username, inline: true },
                { name: "Reason", value: row.reason, inline: true },
                { name: "Since", value: `${formatted} ago`, inline: false }
              )
              .setThumbnail(user.displayAvatarURL({ dynamic: true }));

            message.reply({ embeds: [afkEmbed] });
          }
        });
      }

      // ---------------------------------------------------
      // COMMAND HANDLER (DYNAMIC PREFIX)
      // ---------------------------------------------------
      const guildPrefix = prefixDB.getPrefix(message.guild.id);

      if (!message.content.startsWith(guildPrefix)) return;

      const args = message.content
        .slice(guildPrefix.length)
        .trim()
        .split(/ +/g);

      const cmdName = args.shift().toLowerCase();

      const command =
        client.commands.get(cmdName) ||
        client.commands.find(cmd => cmd.aliases && cmd.aliases.includes(cmdName));

      if (!command) return;

      await command.execute(message, args, client);

    } catch (err) {
      console.error("messageCreate event error:", err);
      message.reply("❌ Something went wrong while running this command.");
    }
  }
};
