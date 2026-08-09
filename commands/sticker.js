const { getBuffer } = require("../lib/functions");
const { downloadContentFromMessage } = require("@whiskeysockets/baileys");

const commands = {
    sticker: {
        category: "sticker",
        desc: "Create sticker from image/video",
        alias: ["s", "stiker"],
        execute: async (client, m, { from, quoted }) => {
            const quotedMsg = m.message?.extendedTextMessage?.contextInfo?.quotedMessage;

            if (!quotedMsg) {
                return client.sendMessage(from, {
                    text: "🎨 Reply to an image or video to make a sticker!

Usage: Reply to media with .sticker"
                }, { quoted: m });
            }

            const mediaType = quotedMsg.imageMessage ? "image" :
                             quotedMsg.videoMessage ? "video" : null;

            if (!mediaType) {
                return client.sendMessage(from, {
                    text: "❌ Please reply to an image or video!"
                }, { quoted: m });
            }

            await client.sendMessage(from, { text: "🎨 Creating sticker..." }, { quoted: m });

            try {
                const stream = await downloadContentFromMessage(
                    quotedMsg[mediaType + "Message"],
                    mediaType
                );

                let buffer = Buffer.from([]);
                for await (const chunk of stream) {
                    buffer = Buffer.concat([buffer, chunk]);
                }

                await client.sendMessage(from, {
                    sticker: buffer,
                    mimetype: mediaType === "image" ? "image/webp" : "video/webp"
                }, { quoted: m });

            } catch (err) {
                console.error("Sticker error:", err);
                await client.sendMessage(from, {
                    text: "❌ Failed to create sticker!

Make sure the media is not too large."
                }, { quoted: m });
            }
        }
    },

    toimg: {
        category: "sticker",
        desc: "Convert sticker to image",
        alias: ["toimage", "stickertoimg"],
        execute: async (client, m, { from, quoted }) => {
            const quotedMsg = m.message?.extendedTextMessage?.contextInfo?.quotedMessage;

            if (!quotedMsg || !quotedMsg.stickerMessage) {
                return client.sendMessage(from, {
                    text: "🖼️ Reply to a sticker to convert to image!"
                }, { quoted: m });
            }

            await client.sendMessage(from, { text: "🖼️ Converting..." }, { quoted: m });

            try {
                const stream = await downloadContentFromMessage(
                    quotedMsg.stickerMessage,
                    "image"
                );

                let buffer = Buffer.from([]);
                for await (const chunk of stream) {
                    buffer = Buffer.concat([buffer, chunk]);
                }

                await client.sendMessage(from, {
                    image: buffer,
                    caption: "🖼️ Sticker converted to image!"
                }, { quoted: m });

            } catch (err) {
                await client.sendMessage(from, {
                    text: "❌ Failed to convert!"
                }, { quoted: m });
            }
        }
    },

    take: {
        category: "sticker",
        desc: "Steal sticker with your name",
        alias: ["steal", "swm"],
        execute: async (client, m, { from, text, quoted }) => {
            const quotedMsg = m.message?.extendedTextMessage?.contextInfo?.quotedMessage;

            if (!quotedMsg || !quotedMsg.stickerMessage) {
                return client.sendMessage(from, {
                    text: "🎨 Reply to a sticker to steal it!

Usage: .take MyName (reply to sticker)"
                }, { quoted: m });
            }

            const packName = text || "HASi_MD";

            await client.sendMessage(from, { text: "🎨 Processing..." }, { quoted: m });

            try {
                const stream = await downloadContentFromMessage(
                    quotedMsg.stickerMessage,
                    "image"
                );

                let buffer = Buffer.from([]);
                for await (const chunk of stream) {
                    buffer = Buffer.concat([buffer, chunk]);
                }

                await client.sendMessage(from, {
                    sticker: buffer,
                    mimetype: "image/webp"
                }, { quoted: m });

                await client.sendMessage(from, {
                    text: "✅ Sticker stolen!
📦 Pack: " + packName
                }, { quoted: m });

            } catch (err) {
                await client.sendMessage(from, {
                    text: "❌ Failed!"
                }, { quoted: m });
            }
        }
    }
};

module.exports = { commands };
