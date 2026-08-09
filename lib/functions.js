const axios = require("axios");
const moment = require("moment-timezone");
const config = require("../config");

const isOwner = (sender) => {
    return config.ownerNumber.includes(sender.split("@")[0]);
};

const isAdmin = async (client, groupId, userId) => {
    try {
        const groupMetadata = await client.groupMetadata(groupId);
        const participants = groupMetadata.participants;
        const admins = participants.filter(p => p.admin !== null).map(p => p.id);
        return admins.includes(userId);
    } catch {
        return false;
    }
};

const isBotAdmin = async (client, groupId) => {
    try {
        const groupMetadata = await client.groupMetadata(groupId);
        const botId = client.user.id;
        const participants = groupMetadata.participants;
        const botParticipant = participants.find(p => p.id === botId);
        return botParticipant && botParticipant.admin !== null;
    } catch {
        return false;
    }
};

const getGroupAdmins = (participants) => {
    return participants.filter(p => p.admin !== null).map(p => p.id);
};

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const fetchJson = async (url, options = {}) => {
    try {
        const res = await axios({
            url,
            method: "GET",
            headers: { "User-Agent": "Mozilla/5.0" },
            ...options
        });
        return res.data;
    } catch (err) {
        return { error: err.message };
    }
};

const getBuffer = async (url, options = {}) => {
    try {
        const res = await axios({
            url,
            method: "GET",
            responseType: "arraybuffer",
            headers: { "User-Agent": "Mozilla/5.0" },
            ...options
        });
        return res.data;
    } catch (err) {
        return null;
    }
};

const runtime = (seconds) => {
    seconds = Number(seconds);
    const d = Math.floor(seconds / (3600 * 24));
    const h = Math.floor(seconds % (3600 * 24) / 3600);
    const m = Math.floor(seconds % 3600 / 60);
    const s = Math.floor(seconds % 60);
    const dDisplay = d > 0 ? d + (d == 1 ? " day, " : " days, ") : "";
    const hDisplay = h > 0 ? h + (h == 1 ? " hour, " : " hours, ") : "";
    const mDisplay = m > 0 ? m + (m == 1 ? " minute, " : " minutes, ") : "";
    const sDisplay = s > 0 ? s + (s == 1 ? " second" : " seconds") : "";
    return dDisplay + hDisplay + mDisplay + sDisplay;
};

const getTime = () => {
    return moment().tz(config.timezone).format("YYYY-MM-DD HH:mm:ss");
};

module.exports = {
    isOwner,
    isAdmin,
    isBotAdmin,
    getGroupAdmins,
    sleep,
    fetchJson,
    getBuffer,
    runtime,
    getTime
};
