const config = require("../config");
const { runtime, getTime } = require("../lib/functions");
const os = require("os");

const startTime = Date.now();

const commands = {
    ping: {
        category: "general",
        desc: "Check bot speed",
        execute: async (client, m, { from, quoted }) => {
            const start = Date.now();
            await client.sendMessage(from, { text: "⏳ Testing speed..." }, { quoted: m });
            const latency = Date.now() - start;
            await client.sendMessage(from, {
                text: "🏓 *Pong!*

⚡ Speed: " + latency + "ms
📡 Latency: " + latency + "ms
🤖 " + config.botName
            }, { quoted: m });
        }
    },

    alive: {
        category: "general",
        desc: "Check if bot is alive",
        execute: async (client, m, { from }) => {
            const runtime_str = runtime((Date.now() - startTime) / 1000);
            const ram = (process.memoryUsage().heapUsed / 1024 / 1024).toFixed(2);

            const aliveMsg = "╭───「 *" + config.botName + "* 」───
" +
                "│
" +
                "│ ✅ *Status:* Online
" +
                "│ ⏰ *Time:* " + getTime() + "
" +
                "│ ⏳ *Uptime:* " + runtime_str + "
" +
                "│ 💾 *RAM:* " + ram + " MB
" +
                "│ 👤 *Owner:* " + config.ownerName + "
" +
                "│ 📱 *Prefix:* " + config.prefix.join(", ") + "
" +
                "│
" +
                "╰───「 *Powered by Node.js* 」───";

            await client.sendMessage(from, { text: aliveMsg }, { quoted: m });
        }
    },

    runtime: {
        category: "general",
        desc: "Show bot uptime",
        execute: async (client, m, { from }) => {
            const runtime_str = runtime((Date.now() - startTime) / 1000);
            await client.sendMessage(from, {
                text: "⏳ *Bot Uptime:*
" + runtime_str
            }, { quoted: m });
        }
    },

    owner: {
        category: "general",
        desc: "Show owner info",
        execute: async (client, m, { from }) => {
            const vcard = "BEGIN:VCARD
VERSION:3.0
FN:" + config.ownerName + "
ORG:" + config.botName + ";
TEL;type=CELL;type=VOICE;waid:" + config.ownerNumber[0] + ":+" + config.ownerNumber[0] + "
END:VCARD";
            await client.sendMessage(from, {
                contacts: {
                    displayName: config.ownerName,
                    contacts: [{ vcard }]
                }
            }, { quoted: m });
        }
    },

    menu: {
        category: "general",
        desc: "Show all commands",
        execute: async (client, m, { from, prefix }) => {
            const { commands: allCmds } = require("../lib/handler");

            let menuText = "╭───「 *" + config.botName + "* 」───
" +
                "│ 👋 Hello!
" +
                "│ 📅 " + getTime() + "
" +
                "│ 🔧 Prefix: " + prefix + "
" +
                "╰────────────────

";

            const categories = {};
            for (const [name, cmd] of allCmds) {
                if (cmd.isAlias) continue;
                if (!categories[cmd.category]) categories[cmd.category] = [];
                categories[cmd.category].push(name);
            }

            for (const [cat, cmds] of Object.entries(categories)) {
                menuText += "*「 " + cat.toUpperCase() + " 」*
";
                menuText += cmds.map(c => "• " + prefix + c).join("
");
                menuText += "

";
            }

            menuText += "╰───「 *" + config.botName + "* 」───";

            await client.sendMessage(from, { text: menuText.trim() }, { quoted: m });
        }
    },

    help: {
        category: "general",
        desc: "Show help for a command",
        execute: async (client, m, { from, text, prefix }) => {
            if (!text) {
                return client.sendMessage(from, {
                    text: "📖 *Usage:* " + prefix + "help <command>

Example: " + prefix + "help ping"
                }, { quoted: m });
            }

            const { commands: allCmds } = require("../lib/handler");
            const cmd = allCmds.get(text.toLowerCase());

            if (!cmd || cmd.isAlias) {
                return client.sendMessage(from, {
                    text: "❌ Command *" + text + "* not found!"
                }, { quoted: m });
            }

            const helpText = "╭───「 *Command Help* 」───
" +
                "│ 📌 *Name:* " + text + "
" +
                "│ 📂 *Category:* " + cmd.category + "
" +
                "│ 📝 *Description:* " + (cmd.desc || "No description") + "
" +
                "│ 🔐 *Admin Only:* " + (cmd.adminOnly ? "Yes" : "No") + "
" +
                "│ 🤖 *Bot Admin:* " + (cmd.botAdmin ? "Yes" : "No") + "
" +
                "╰────────────────";

            await client.sendMessage(from, { text: helpText }, { quoted: m });
        }
    },

    info: {
        category: "general",
        desc: "Bot information",
        execute: async (client, m, { from }) => {
            const infoText = "╭───「 *" + config.botName + "* 」───
" +
                "│
" +
                "│ 🤖 *Bot Name:* " + config.botName + "
" +
                "│ 👤 *Owner:* " + config.ownerName + "
" +
                "│ 📱 *Node.js:* " + process.version + "
" +
                "│ 💻 *Platform:* " + os.platform() + "
" +
                "│ 🏗️ *Architecture:* " + os.arch() + "
" +
                "│ 💾 *Total RAM:* " + (os.totalmem() / 1024 / 1024 / 1024).toFixed(2) + " GB
" +
                "│
" +
                "│ 🌟 *Features:*
" +
                "│ • Multi-Device Support
" +
                "│ • Group Management
" +
                "│ • Media Download
" +
                "│ • Sticker Maker
" +
                "│ • AI Chat
" +
                "│
" +
                "╰───「 *HASi_MD Style* 」───";

            await client.sendMessage(from, { text: infoText }, { quoted: m });
        }
    }
};

module.exports = { commands };
