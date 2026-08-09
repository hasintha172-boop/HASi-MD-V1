const axios = require("axios");

const commands = {
    ai: {
        category: "ai",
        desc: "Chat with AI",
        alias: ["gpt", "chatgpt", "openai"],
        execute: async (client, m, { from, text, quoted }) => {
            if (!text) {
                return client.sendMessage(from, {
                    text: "🤖 Ask me anything!

Usage: .ai What is JavaScript?"
                }, { quoted: m });
            }

            await client.sendMessage(from, { text: "🤖 Thinking..." }, { quoted: m });

            try {
                const apiUrl = "https://api.davidcyriltech.my.id/ai/chatbot?query=" + encodeURIComponent(text);
                const res = await axios.get(apiUrl, { timeout: 30000 });

                if (res.data && res.data.result) {
                    await client.sendMessage(from, {
                        text: "🤖 *AI Response:*

" + res.data.result + "

_Powered by HASi_MD_"
                    }, { quoted: m });
                } else {
                    throw new Error("No response");
                }
            } catch (err) {
                try {
                    const fallback = await axios.get("https://api.simsimi.net/v2/?text=" + encodeURIComponent(text) + "&lc=en", { timeout: 10000 });
                    await client.sendMessage(from, {
                        text: "🤖 *AI:* " + fallback.data.success
                    }, { quoted: m });
                } catch {
                    await client.sendMessage(from, {
                        text: "❌ AI service is busy! Try again later."
                    }, { quoted: m });
                }
            }
        }
    },

    joke: {
        category: "ai",
        desc: "Get a random joke",
        execute: async (client, m, { from, quoted }) => {
            try {
                const res = await axios.get("https://official-joke-api.appspot.com/random_joke", { timeout: 10000 });
                await client.sendMessage(from, {
                    text: "😂 *" + res.data.setup + "*

" + res.data.punchline
                }, { quoted: m });
            } catch {
                await client.sendMessage(from, { text: "❌ Failed to get joke!" }, { quoted: m });
            }
        }
    }
};

module.exports = { commands };
