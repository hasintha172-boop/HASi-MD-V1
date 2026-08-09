const config = require("../config");
const { getGroupAdmins } = require("../lib/functions");

const commands = {
    tagall: {
        category: "group",
        desc: "Tag all group members",
        adminOnly: true,
        execute: async (client, m, { from, text, isGroup }) => {
            if (!isGroup) return;

            const groupMetadata = await client.groupMetadata(from);
            const participants = groupMetadata.participants;
            const admins = getGroupAdmins(participants);

            let teks = "📢 *Attention Everyone!*

";
            teks += text ? "📝 *Message:* " + text + "

" : "";
            teks += "👥 *Total Members:* " + participants.length + "
";
            teks += "👮 *Admins:* " + admins.length + "

";

            const mentions = participants.map(p => p.id);

            for (const participant of participants) {
                teks += "• @" + participant.id.split("@")[0] + "
";
            }

            await client.sendMessage(from, { text: teks, mentions }, { quoted: m });
        }
    },

    hidetag: {
        category: "group",
        desc: "Hidden tag all members",
        adminOnly: true,
        execute: async (client, m, { from, text, isGroup }) => {
            if (!isGroup) return;

            const groupMetadata = await client.groupMetadata(from);
            const participants = groupMetadata.participants;
            const mentions = participants.map(p => p.id);

            await client.sendMessage(from, {
                text: text || "📢 Attention!",
                mentions
            }, { quoted: m });
        }
    },

    promote: {
        category: "group",
        desc: "Promote member to admin",
        adminOnly: true,
        botAdmin: true,
        execute: async (client, m, { from, text, isGroup, quoted }) => {
            if (!isGroup) return;

            let users = m.message?.extendedTextMessage?.contextInfo?.mentionedJid || [];
            if (quoted) {
                users = [m.message.extendedTextMessage.contextInfo.participant];
            }
            if (text && !quoted && users.length === 0) {
                users = [text.replace(/[^0-9]/g, "") + "@s.whatsapp.net"];
            }

            if (users.length === 0) {
                return client.sendMessage(from, {
                    text: "⚠️ Mention someone or reply to their message!

Usage: .promote @user"
                }, { quoted: m });
            }

            await client.groupParticipantsUpdate(from, users, "promote");
            await client.sendMessage(from, {
                text: "✅ Promoted " + users.length + " member(s) to admin!",
                mentions: users
            }, { quoted: m });
        }
    },

    demote: {
        category: "group",
        desc: "Demote admin to member",
        adminOnly: true,
        botAdmin: true,
        execute: async (client, m, { from, text, isGroup, quoted }) => {
            if (!isGroup) return;

            let users = m.message?.extendedTextMessage?.contextInfo?.mentionedJid || [];
            if (quoted) {
                users = [m.message.extendedTextMessage.contextInfo.participant];
            }
            if (text && !quoted && users.length === 0) {
                users = [text.replace(/[^0-9]/g, "") + "@s.whatsapp.net"];
            }

            if (users.length === 0) {
                return client.sendMessage(from, {
                    text: "⚠️ Mention someone or reply to their message!

Usage: .demote @user"
                }, { quoted: m });
            }

            await client.groupParticipantsUpdate(from, users, "demote");
            await client.sendMessage(from, {
                text: "✅ Demoted " + users.length + " admin(s) to member!",
                mentions: users
            }, { quoted: m });
        }
    },

    kick: {
        category: "group",
        desc: "Remove member from group",
        adminOnly: true,
        botAdmin: true,
        execute: async (client, m, { from, text, isGroup, quoted }) => {
            if (!isGroup) return;

            let users = m.message?.extendedTextMessage?.contextInfo?.mentionedJid || [];
            if (quoted) {
                users = [m.message.extendedTextMessage.contextInfo.participant];
            }
            if (text && !quoted && users.length === 0) {
                users = [text.replace(/[^0-9]/g, "") + "@s.whatsapp.net"];
            }

            if (users.length === 0) {
                return client.sendMessage(from, {
                    text: "⚠️ Mention someone or reply to their message!

Usage: .kick @user"
                }, { quoted: m });
            }

            await client.groupParticipantsUpdate(from, users, "remove");
            await client.sendMessage(from, {
                text: "🚫 Removed " + users.length + " member(s)!",
                mentions: users
            }, { quoted: m });
        }
    },

    add: {
        category: "group",
        desc: "Add member to group",
        adminOnly: true,
        botAdmin: true,
        execute: async (client, m, { from, text, isGroup }) => {
            if (!isGroup) return;
            if (!text) {
                return client.sendMessage(from, {
                    text: "⚠️ Enter a phone number!

Usage: .add 947XXXXXXXX"
                }, { quoted: m });
            }

            const users = [text.replace(/[^0-9]/g, "") + "@s.whatsapp.net"];
            const response = await client.groupParticipantsUpdate(from, users, "add");

            if (response[0].status === "409") {
                await client.sendMessage(from, {
                    text: "⚠️ User is already in the group!"
                }, { quoted: m });
            } else if (response[0].status === "403") {
                await client.sendMessage(from, {
                    text: "⚠️ Could not add user. They may have privacy settings enabled."
                }, { quoted: m });
            } else {
                await client.sendMessage(from, {
                    text: "✅ Added successfully!",
                    mentions: users
                }, { quoted: m });
            }
        }
    },

    grouplink: {
        category: "group",
        desc: "Get group invite link",
        adminOnly: true,
        botAdmin: true,
        execute: async (client, m, { from, isGroup }) => {
            if (!isGroup) return;

            const code = await client.groupInviteCode(from);
            await client.sendMessage(from, {
                text: "🔗 *Group Invite Link:*

https://chat.whatsapp.com/" + code + "

⚠️ Don't share with strangers!"
            }, { quoted: m });
        }
    },

    revoke: {
        category: "group",
        desc: "Revoke group invite link",
        adminOnly: true,
        botAdmin: true,
        execute: async (client, m, { from, isGroup }) => {
            if (!isGroup) return;

            await client.groupRevokeInvite(from);
            await client.sendMessage(from, {
                text: "✅ Group link has been revoked!

Old link is now invalid."
            }, { quoted: m });
        }
    },

    setsubject: {
        category: "group",
        desc: "Change group name",
        adminOnly: true,
        botAdmin: true,
        execute: async (client, m, { from, text, isGroup }) => {
            if (!isGroup) return;
            if (!text) {
                return client.sendMessage(from, {
                    text: "⚠️ Enter a new group name!

Usage: .setsubject New Group Name"
                }, { quoted: m });
            }

            await client.groupUpdateSubject(from, text);
            await client.sendMessage(from, {
                text: "✅ Group name changed to: " + text
            }, { quoted: m });
        }
    },

    setdesc: {
        category: "group",
        desc: "Change group description",
        adminOnly: true,
        botAdmin: true,
        execute: async (client, m, { from, text, isGroup }) => {
            if (!isGroup) return;
            if (!text) {
                return client.sendMessage(from, {
                    text: "⚠️ Enter a new description!

Usage: .setdesc This is our group"
                }, { quoted: m });
            }

            await client.groupUpdateDescription(from, text);
            await client.sendMessage(from, {
                text: "✅ Group description updated!"
            }, { quoted: m });
        }
    },

    group: {
        category: "group",
        desc: "Open/close group",
        adminOnly: true,
        botAdmin: true,
        execute: async (client, m, { from, text, isGroup }) => {
            if (!isGroup) return;

            const action = text.toLowerCase();
            if (action === "close" || action === "lock") {
                await client.groupSettingUpdate(from, "announcement");
                await client.sendMessage(from, {
                    text: "🔒 Group has been closed!

Only admins can send messages now."
                }, { quoted: m });
            } else if (action === "open" || action === "unlock") {
                await client.groupSettingUpdate(from, "not_announcement");
                await client.sendMessage(from, {
                    text: "🔓 Group has been opened!

All members can send messages now."
                }, { quoted: m });
            } else {
                await client.sendMessage(from, {
                    text: "⚠️ Usage:
• .group close - Lock group
• .group open - Unlock group"
                }, { quoted: m });
            }
        }
    }
};

module.exports = { commands };
