// database/economy.js
const Database = require("better-sqlite3");
const db = new Database("./economy.sqlite");

// Create table with lastWork column
db.prepare(`
CREATE TABLE IF NOT EXISTS economy (
  guildId TEXT NOT NULL,
  userId TEXT NOT NULL,
  wallet INTEGER DEFAULT 0,
  bank INTEGER DEFAULT 0,
  lastDaily INTEGER DEFAULT 0,
  dailyStreak INTEGER DEFAULT 0,
  lastWork INTEGER DEFAULT 0,
  PRIMARY KEY(guildId, userId)
)
`).run();

module.exports = {
  // Get or create a user row
  getUser(guildId, userId) {
    const row = db
      .prepare("SELECT * FROM economy WHERE guildId = ? AND userId = ?")
      .get(guildId, userId);

    if (!row) {
      db.prepare(
        "INSERT INTO economy (guildId, userId) VALUES (?, ?)"
      ).run(guildId, userId);

      return this.getUser(guildId, userId);
    }

    return row;
  },

  // ---------------- MONEY FUNCTIONS ----------------

  addMoney(guildId, userId, amount) {
    const row = this.getUser(guildId, userId);
    const newAmount = row.wallet + amount;

    db.prepare("UPDATE economy SET wallet = ? WHERE guildId = ? AND userId = ?")
      .run(newAmount, guildId, userId);

    return newAmount;
  },

  removeMoney(guildId, userId, amount) {
    const row = this.getUser(guildId, userId);
    const newAmount = Math.max(0, row.wallet - amount);

    db.prepare("UPDATE economy SET wallet = ? WHERE guildId = ? AND userId = ?")
      .run(newAmount, guildId, userId);

    return newAmount;
  },

  deposit(guildId, userId, amount) {
    const row = this.getUser(guildId, userId);

    if (row.wallet < amount) return false;

    db.prepare(
      "UPDATE economy SET wallet = ?, bank = ? WHERE guildId = ? AND userId = ?"
    ).run(row.wallet - amount, row.bank + amount, guildId, userId);

    return true;
  },

  withdraw(guildId, userId, amount) {
    const row = this.getUser(guildId, userId);

    if (row.bank < amount) return false;

    db.prepare(
      "UPDATE economy SET wallet = ?, bank = ? WHERE guildId = ? AND userId = ?"
    ).run(row.wallet + amount, row.bank - amount, guildId, userId);

    return true;
  },

  // ---------------- DAILY REWARD ----------------

  setLastDaily(guildId, userId, timestamp) {
    db.prepare(
      "UPDATE economy SET lastDaily = ? WHERE guildId = ? AND userId = ?"
    ).run(timestamp, guildId, userId);
  },
setDailyStreak(guildId, userId, streak) {
  db.prepare("UPDATE economy SET dailyStreak = ? WHERE guildId = ? AND userId = ?")
    .run(streak, guildId, userId);
},

  getLastDaily(guildId, userId) {
    const row = this.getUser(guildId, userId);
    return row.lastDaily;
  },

  // ---------------- WORK COOLDOWN ----------------

  getLastWork(guildId, userId) {
    const row = this.getUser(guildId, userId);
    return row.lastWork || 0;
  },

  setLastWork(guildId, userId, time) {
    db.prepare(
      "UPDATE economy SET lastWork = ? WHERE guildId = ? AND userId = ?"
    ).run(time, guildId, userId);
  },

  // ---------------- LEADERBOARD ----------------

  getLeaderboard(guildId, limit = 10) {
    return db
      .prepare(
        `
      SELECT userId, wallet, bank
      FROM economy
      WHERE guildId = ?
      ORDER BY (wallet + bank) DESC
      LIMIT ?
    `
      )
      .all(guildId, limit);
  }
};
