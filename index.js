require('dotenv').config();
const { Client, Collection, GatewayIntentBits } = require('discord.js');
const fs = require('fs');

// ----------------------
// DATABASE INIT (AFK)
// ----------------------
const Database = require("better-sqlite3");
const db = new Database("./data.sqlite");

// Create AFK table
db.prepare(`
CREATE TABLE IF NOT EXISTS afk (
    userID TEXT PRIMARY KEY,
    reason TEXT,
    time INTEGER
)
`).run();

// Make DB available to commands/events
module.exports.db = db;

// ----------------------
// CLIENT INIT
// ----------------------
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

// Command handler
client.commands = new Collection();
const commandFolders = fs.readdirSync('./commands');

for (const folder of commandFolders) {
    const commandFiles = fs.readdirSync(`./commands/${folder}`).filter(file => file.endsWith('.js'));
    for (const file of commandFiles) {
        const command = require(`./commands/${folder}/${file}`);
        client.commands.set(command.name, command);
    }
}

// Event handler
const eventFiles = fs.readdirSync('./events').filter(file => file.endsWith('.js'));
for (const file of eventFiles) {
    const event = require(`./events/${file}`);
    if (event.once) {
        client.once(event.name, (...args) => event.execute(...args, client));
    } else {
        client.on(event.name, (...args) => event.execute(...args, client));
    }
}

client.login(process.env.BOT_TOKEN);
