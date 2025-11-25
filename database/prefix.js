const Database = require("better-sqlite3");
const db = new Database("./prefix.sqlite");

// Create table
db.prepare(`
CREATE TABLE IF NOT EXISTS prefixes (
    guildId TEXT PRIMARY KEY,
    prefix TEXT NOT NULL
)
`).run();

// Functions
module.exports = {
    getPrefix(guildId) {
        const row = db.prepare("SELECT prefix FROM prefixes WHERE guildId = ?").get(guildId);
        return row ? row.prefix : ","; // default prefix
    },

    setPrefix(guildId, newPrefix) {
        db.prepare(`
            INSERT INTO prefixes (guildId, prefix)
            VALUES (?, ?)
            ON CONFLICT(guildId)
            DO UPDATE SET prefix = excluded.prefix;
        `).run(guildId, newPrefix);
    }
};
