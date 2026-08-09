const config = require("../config");
const { isOwner, isAdmin, isBotAdmin } = require("./functions");
const fs = require("fs-extra");
const path = require("path");

const commands = new Map();
const commandFiles = fs.readdirSync(path.join(__dirname, "../commands")).filter(f => f.endsWith(".js"));

for (const file of commandFiles) {
    const cmdModule = require(path.join(__dirname, "../commands", file));
    if (cmdModule.commands) {
        for (const [name, cmd] of Object.entries(cmdModule.commands)) {
            commands.set(name, cmd);
            if (cmd.alias) {
                for (const alias of cmd.alias) {
                    commands.set(alias, { ...cmd, isAlias: true, mainName: name });
                }
            }
        }
    }
}

console.log("[HANDLER] Loaded " + commands.size + " commands from " + commandFiles.length + " files");

async function messageHandler(client, msg, store) {
    try {
        const m = msg;
        const body = m.message?.conversation ||
                     m.message?.imageMessage?.caption ||
                     m.message?.videoMessage?.caption ||
                     m.message?.extendedTextMessage?.text || "";

        const sender = m.key.participant || m.key.remoteJid;
        const from = m.key.remoteJid;
        const isGroup = from.endsWith("@g.us");
        const isOwnerUser = isOwner(sender);

        let usedPrefix = "";
        for (const p of config.prefix) {
            if (body.startsWith(p)) {
                usedPrefix = p;
                break;
            }
        }

        if (!usedPrefix) return;

        const args = body.slice(usedPrefix.length).trim().split(/ +/);
        const commandName = args.shift().toLowerCase();
        const text = args.join(" ");
        const quoted = m.message?.extendedTextMessage?.contextInfo?.quotedMessage;

        const cmd = commands.get(commandName);
        if (!cmd) return;

        if (cmd.category === "owner" && !isOwnerUser) {
            return client.sendMessage(from, { text: config.messages.ownerOnly }, { quoted: m });
        }

        if (cmd.category === "group" && !isGroup) {
            return client.sendMessage(from, { text: config.messages.groupOnly }, { quoted: m });
        }

        if (cmd.adminOnly && isGroup) {
            const admin = await isAdmin(client, from, sender);
            if (!admin && !isOwnerUser) {
                return client.sendMessage(from, { text: config.messages.notAdmin }, { quoted: m });
            }
        }

        if (cmd.botAdmin && isGroup) {
            const botAdmin = await isBotAdmin(client, from);
            if (!botAdmin) {
                return client.sendMessage(from, { text: config.messages.botNotAdmin }, { quoted: m });
            }
        }

        try {
            await cmd.execute(client, m, {
                from,
                sender,
                args,
                text,
                body,
                isGroup,
                isOwner: isOwnerUser,
                quoted,
                commandName: cmd.isAlias ? cmd.mainName : commandName,
                prefix: usedPrefix,
                store
            });
        } catch (err) {
            console.error("[ERROR] Command " + commandName + ":", err);
            await client.sendMessage(from, {
                text: config.messages.error + "

📛 Error: " + err.message
            }, { quoted: m });
        }

    } catch (err) {
        console.error("[HANDLER ERROR]", err);
    }
}

module.exports = { messageHandler, commands };
