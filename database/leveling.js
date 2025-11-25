// database/leveling.js
const Database = require("better-sqlite3");
const db = new Database("./leveling.sqlite");

// create table if it doesn't exist
db.prepare(`
  CREATE TABLE IF NOT EXISTS levels (
    guildId TEXT NOT NULL,
    userId TEXT NOT NULL,
    xp INTEGER DEFAULT 0,
    level INTEGER DEFAULT 1,
    PRIMARY KEY (guildId, userId)
  )
`).run();

module.exports = {
  // add XP and return info { xp, level, leveledUp, oldLevel, newLevel }
  addXP(guildId, userId, amount) {
    const row = db.prepare("SELECT xp, level FROM levels WHERE guildId = ? AND userId = ?")
                  .get(guildId, userId);

    if (!row) {
      // insert initial row
      const startingXP = amount;
      const startingLevel = 1;
      db.prepare("INSERT INTO levels (guildId, userId, xp, level) VALUES (?, ?, ?, ?)")
        .run(guildId, userId, startingXP, startingLevel);
      return { xp: startingXP, level: startingLevel, leveledUp: false, oldLevel: 1, newLevel: 1 };
    }

    const oldXP = row.xp;
    const oldLevel = row.level;
    const newXP = oldXP + amount;

    // level logic: level up every (base * level) XP, here base = 100
    // you can change formula as you like
    function xpNeededForLevel(level) {
      return 100 * level;
    }

    let level = oldLevel;
    let xpLeft = newXP;
    let leveledUp = false;

    // handle multiple level ups if XP massive
    while (xpLeft >= xpNeededForLevel(level)) {
      xpLeft -= xpNeededForLevel(level);
      level++;
      leveledUp = true;
    }

    db.prepare("UPDATE levels SET xp = ?, level = ? WHERE guildId = ? AND userId = ?")
      .run(xpLeft, level, guildId, userId);

    return { xp: xpLeft, level, leveledUp, oldLevel, newLevel: level };
  },

  getProfile(guildId, userId) {
    const row = db.prepare("SELECT xp, level FROM levels WHERE guildId = ? AND userId = ?")
                  .get(guildId, userId);
    if (!row) return null;
    return { xp: row.xp, level: row.level };
  },

  // leaderboard for a guild, ordered by level desc then xp desc
  getLeaderboard(guildId, limit = 10) {
    return db.prepare("SELECT userId, xp, level FROM levels WHERE guildId = ? ORDER BY level DESC, xp DESC LIMIT ?")
             .all(guildId, limit);
  }
};
