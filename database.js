const { Low } = require('lowdb');
const { JSONFile } = require('lowdb/node');

const adapter = new JSONFile('database.json');
const db = new Low(adapter, {});

async function initDB() {
    await db.read();
    if (!db.data) db.data = {};
    await db.write();
}

initDB();

module.exports = db;
