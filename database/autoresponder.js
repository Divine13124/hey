// database/autoresponder.js
const Database = require("better-sqlite3");
const db = new Database("./autoresponder.sqlite");

// Create table
db.prepare(`
CREATE TABLE IF NOT EXISTS autoresponder (
    guildId TEXT NOT NULL,
    trigger TEXT NOT NULL,
    response TEXT NOT NULL,
    PRIMARY KEY (guildId, trigger)
)
`).run();

module.exports = {
    add(guildId, trigger, response) {
        db.prepare(`
            INSERT OR REPLACE INTO autoresponder (guildId, trigger, response)
            VALUES (?, ?, ?)
        `).run(guildId, trigger.toLowerCase(), response);

        return true;
    },

    remove(guildId, trigger) {
        return db.prepare(`
            DELETE FROM autoresponder
            WHERE guildId = ? AND trigger = ?
        `).run(guildId, trigger.toLowerCase());
    },

    list(guildId) {
        return db.prepare(`
            SELECT trigger, response
            FROM autoresponder
            WHERE guildId = ?
        `).all(guildId);
    },

    getAll(guildId) {
        return this.list(guildId);
    }
};
