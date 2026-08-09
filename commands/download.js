const axios = require("axios");
const { getBuffer } = require("../lib/functions");

const commands = {
    song: {
        category: "download",
        desc: "Download song from YouTube",
        execute: async (client, m, { from, text, quoted }) => {
            if (!text) {
                return client.sendMessage(from, {
                    text: "🎵 Enter a song name!

Usage: .song Shape of You"
                }, { quoted: m });
            }

            await client.sendMessage(from, { text: "🔍 Searching for song..." }, { quoted: m });

            try {
                const searchUrl = "https://api.davidcyriltech.my.id/search/yt?query=" + encodeURIComponent(text);
                const searchRes = await axios.get(searchUrl, { timeout: 10000 });

                if (!searchRes.data || !searchRes.data.result || searchRes.data.result.length === 0) {
                    return client.sendMessage(from, {
                        text: "❌ Song not found! Try another name."
                    }, { quoted: m });
                }

                const song = searchRes.data.result[0];
                const downloadUrl = "https://api.davidcyriltech.my.id/download/ytmp3?url=" + encodeURIComponent(song.url);

                await client.sendMessage(from, {
                    text: "🎵 Found: " + song.title + "
⏱️ Duration: " + (song.duration || "N/A") + "

⬇️ Downloading..."
                }, { quoted: m });

                const dlRes = await axios.get(downloadUrl, { timeout: 30000 });

                if (dlRes.data && dlRes.data.result && dlRes.data.result.downloadUrl) {
                    const audioBuffer = await getBuffer(dlRes.data.result.downloadUrl);

                    await client.sendMessage(from, {
                        audio: audioBuffer,
                        mimetype: "audio/mpeg",
                        fileName: song.title + ".mp3"
                    }, { quoted: m });
                } else {
                    throw new Error("Download failed");
                }

            } catch (err) {
                console.error("Song download error:", err.message);
                await client.sendMessage(from, {
                    text: "❌ Failed to download song!

Please try again later or use a different song name."
                }, { quoted: m });
            }
        }
    },

    video: {
        category: "download",
        desc: "Download video from YouTube",
        execute: async (client, m, { from, text, quoted }) => {
            if (!text) {
                return client.sendMessage(from, {
                    text: "🎬 Enter a video name!

Usage: .video Never Gonna Give You Up"
                }, { quoted: m });
            }

            await client.sendMessage(from, { text: "🔍 Searching for video..." }, { quoted: m });

            try {
                const searchUrl = "https://api.davidcyriltech.my.id/search/yt?query=" + encodeURIComponent(text);
                const searchRes = await axios.get(searchUrl, { timeout: 10000 });

                if (!searchRes.data || !searchRes.data.result || searchRes.data.result.length === 0) {
                    return client.sendMessage(from, {
                        text: "❌ Video not found! Try another name."
                    }, { quoted: m });
                }

                const video = searchRes.data.result[0];
                const downloadUrl = "https://api.davidcyriltech.my.id/download/ytmp4?url=" + encodeURIComponent(video.url);

                await client.sendMessage(from, {
                    text: "🎬 Found: " + video.title + "
⏱️ Duration: " + (video.duration || "N/A") + "

⬇️ Downloading..."
                }, { quoted: m });

                const dlRes = await axios.get(downloadUrl, { timeout: 30000 });

                if (dlRes.data && dlRes.data.result && dlRes.data.result.downloadUrl) {
                    const videoBuffer = await getBuffer(dlRes.data.result.downloadUrl);

                    await client.sendMessage(from, {
                        video: videoBuffer,
                        caption: "🎬 " + video.title + "

📥 Downloaded by HASi_MD",
                        mimetype: "video/mp4"
                    }, { quoted: m });
                } else {
                    throw new Error("Download failed");
                }

            } catch (err) {
                console.error("Video download error:", err.message);
                await client.sendMessage(from, {
                    text: "❌ Failed to download video!

Video might be too large or unavailable."
                }, { quoted: m });
            }
        }
    },

    fb: {
        category: "download",
        desc: "Download Facebook video",
        execute: async (client, m, { from, text, quoted }) => {
            if (!text) {
                return client.sendMessage(from, {
                    text: "📘 Enter a Facebook URL!

Usage: .fb https://facebook.com/..."
                }, { quoted: m });
            }

            await client.sendMessage(from, { text: "⬇️ Downloading from Facebook..." }, { quoted: m });

            try {
                const apiUrl = "https://api.davidcyriltech.my.id/download/facebook?url=" + encodeURIComponent(text);
                const res = await axios.get(apiUrl, { timeout: 30000 });

                if (res.data && res.data.result && res.data.result.hd) {
                    const buffer = await getBuffer(res.data.result.hd);
                    await client.sendMessage(from, {
                        video: buffer,
                        caption: "📘 Facebook Video

📥 Downloaded by HASi_MD",
                        mimetype: "video/mp4"
                    }, { quoted: m });
                } else {
                    throw new Error("No HD link found");
                }
            } catch (err) {
                await client.sendMessage(from, {
                    text: "❌ Failed to download!

Make sure the URL is valid and public."
                }, { quoted: m });
            }
        }
    },

    tiktok: {
        category: "download",
        desc: "Download TikTok video",
        execute: async (client, m, { from, text, quoted }) => {
            if (!text) {
                return client.sendMessage(from, {
                    text: "🎵 Enter a TikTok URL!

Usage: .tiktok https://tiktok.com/..."
                }, { quoted: m });
            }

            await client.sendMessage(from, { text: "⬇️ Downloading from TikTok..." }, { quoted: m });

            try {
                const apiUrl = "https://api.davidcyriltech.my.id/download/tiktok?url=" + encodeURIComponent(text);
                const res = await axios.get(apiUrl, { timeout: 30000 });

                if (res.data && res.data.result && res.data.result.video) {
                    const buffer = await getBuffer(res.data.result.video);
                    await client.sendMessage(from, {
                        video: buffer,
                        caption: "🎵 TikTok Video
👤 Author: " + (res.data.result.author || "Unknown") + "

📥 Downloaded by HASi_MD",
                        mimetype: "video/mp4"
                    }, { quoted: m });
                } else {
                    throw new Error("No video found");
                }
            } catch (err) {
                await client.sendMessage(from, {
                    text: "❌ Failed to download!

" + err.message
                }, { quoted: m });
            }
        }
    },

    ig: {
        category: "download",
        desc: "Download Instagram post/reel",
        execute: async (client, m, { from, text, quoted }) => {
            if (!text) {
                return client.sendMessage(from, {
                    text: "📸 Enter an Instagram URL!

Usage: .ig https://instagram.com/..."
                }, { quoted: m });
            }

            await client.sendMessage(from, { text: "⬇️ Downloading from Instagram..." }, { quoted: m });

            try {
                const apiUrl = "https://api.davidcyriltech.my.id/download/instagram?url=" + encodeURIComponent(text);
                const res = await axios.get(apiUrl, { timeout: 30000 });

                if (res.data && res.data.result && res.data.result.length > 0) {
                    const media = res.data.result[0];
                    const buffer = await getBuffer(media.url);

                    if (media.type === "video") {
                        await client.sendMessage(from, {
                            video: buffer,
                            caption: "📸 Instagram Video

📥 Downloaded by HASi_MD",
                            mimetype: "video/mp4"
                        }, { quoted: m });
                    } else {
                        await client.sendMessage(from, {
                            image: buffer,
                            caption: "📸 Instagram Image

📥 Downloaded by HASi_MD"
                        }, { quoted: m });
                    }
                } else {
                    throw new Error("No media found");
                }
            } catch (err) {
                await client.sendMessage(from, {
                    text: "❌ Failed to download!

" + err.message
                }, { quoted: m });
            }
        }
    }
};

module.exports = { commands };
