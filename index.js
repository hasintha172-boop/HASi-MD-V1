const {
    default: makeWASocket,
    useMultiFileAuthState,
    DisconnectReason,
    fetchLatestBaileysVersion,
    makeInMemoryStore,
    jidDecode,
    proto,
    getContentType
} = require("@whiskeysockets/baileys");
const pino = require("pino");
const chalk = require("chalk");
const moment = require("moment-timezone");
const config = require("./config");
const { messageHandler } = require("./lib/handler");

const store = makeInMemoryStore({
    logger: pino().child({ level: "silent", stream: "store" })
});

const color = (text, color) => {
    return chalk[color] ? chalk[color](text) : text;
};

async function startBot() {
    const { state, saveCreds } = await useMultiFileAuthState("auth");
    const { version } = await fetchLatestBaileysVersion();

    const client = makeWASocket({
        version,
        logger: pino({ level: "silent" }),
        printQRInTerminal: true,
        auth: state,
        browser: ["HASi_MD", "Chrome", "1.0.0"],
        getMessage: async (key) => {
            if (store) {
                const msg = await store.loadMessage(key.remoteJid, key.id);
                return msg?.message || undefined;
            }
            return proto.Message.fromObject({});
        }
    });

    store.bind(client.ev);
    client.ev.on("creds.update", saveCreds);

    client.ev.on("connection.update", async (update) => {
        const { connection, lastDisconnect, qr } = update;

        if (qr) {
            console.log(color("📲 Scan QR code with your WhatsApp!", "yellow"));
        }

        if (connection === "close") {
            const reason = new (require("@hapi/boom")).Boom(lastDisconnect?.error)?.output.statusCode;
            console.log(color("Connection closed: " + reason, "red"));

            if (reason === DisconnectReason.badSession) {
                console.log(color("Bad Session, delete auth folder and scan again", "red"));
                process.exit(1);
            } else if (reason === DisconnectReason.connectionClosed) {
                console.log(color("Connection closed, reconnecting...", "yellow"));
                startBot();
            } else if (reason === DisconnectReason.connectionLost) {
                console.log(color("Connection lost, reconnecting...", "yellow"));
                startBot();
            } else if (reason === DisconnectReason.connectionReplaced) {
                console.log(color("Connection replaced, another session opened", "red"));
                process.exit(1);
            } else if (reason === DisconnectReason.loggedOut) {
                console.log(color("Logged out, delete auth folder and scan again", "red"));
                process.exit(1);
            } else if (reason === DisconnectReason.restartRequired) {
                console.log(color("Restart required, restarting...", "green"));
                startBot();
            } else if (reason === DisconnectReason.timedOut) {
                console.log(color("Connection timed out, reconnecting...", "yellow"));
                startBot();
            } else {
                console.log(color("Unknown disconnect reason: " + reason, "red"));
                startBot();
            }
        }

        if (connection === "open") {
            console.log(color("✅ " + config.botName + " Connected Successfully!", "green"));
            console.log(color("📱 Bot Number: " + client.user.id.split(":")[0], "cyan"));
            console.log(color("⏰ Time: " + moment().tz(config.timezone).format("YYYY-MM-DD HH:mm:ss"), "magenta"));

            for (const owner of config.ownerNumber) {
                await client.sendMessage(owner + "@s.whatsapp.net", {
                    text: "✅ *" + config.botName + "* is now online!\n\n📅 Date: " + moment().tz(config.timezone).format("YYYY-MM-DD") + "\n⏰ Time: " + moment().tz(config.timezone).format("HH:mm:ss") + "\n🤖 Status: Active"
                }).catch(() => {});
            }
        }
    });

    client.ev.on("messages.upsert", async (chatUpdate) => {
        try {
            const mek = chatUpdate.messages[0];
            if (!mek.message) return;

            mek.message = getContentType(mek.message) === "ephemeralMessage"
                ? mek.message.ephemeralMessage.message
                : mek.message;

            if (mek.key && mek.key.remoteJid === "status@broadcast") return;
            if (!mek.key.fromMe && config.autoRead) await client.readMessages([mek.key]);

            await messageHandler(client, mek, store);
        } catch (err) {
            console.log(color("Error in message handler: " + err.message, "red"));
        }
    });

    client.ev.on("group-participants.update", async (update) => {
        try {
            const { id, participants, action } = update;
            const groupMetadata = await client.groupMetadata(id);
            const groupName = groupMetadata.subject;

            for (const participant of participants) {
                const user = participant.split("@")[0];

                if (action === "add" && config.welcome) {
                    const welcomeMsg = "👋 *Welcome to " + groupName + "*\n\n@" + user + "\n\n📜 *Group Rules:*\n1. Be respectful\n2. No spam\n3. Have fun!\n\n🤖 Powered by " + config.botName;
                    await client.sendMessage(id, {
                        text: welcomeMsg,
                        mentions: [participant]
                    });
                }

                if (action === "remove" && config.goodbye) {
                    const goodbyeMsg = "👋 *Goodbye* @" + user + "\n\nThanks for being with us!\n\n🤖 " + config.botName;
                    await client.sendMessage(id, {
                        text: goodbyeMsg,
                        mentions: [participant]
                    });
                }
            }
        } catch (err) {
            console.log(color("Group update error: " + err.message, "red"));
        }
    });

    client.decodeJid = (jid) => {
        if (!jid) return jid;
        if (/:\d+@/gi.test(jid)) {
            const decode = jidDecode(jid) || {};
            return decode.user && decode.server ? decode.user + "@" + decode.server : jid;
        }
        return jid;
    };

    client.sendText = (jid, text, quoted = "", options = {}) => {
        return client.sendMessage(jid, { text, ...options }, { quoted });
    };

    return client;
}

startBot().catch(err => console.log(color("Fatal error: " + err.message, "red")));
