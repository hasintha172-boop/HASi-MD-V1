# HASi_MD - WhatsApp Multi-Device Bot

A free, powerful WhatsApp bot built with [Baileys](https://github.com/WhiskeySockets/Baileys) featuring group management, media downloads, stickers, AI chat, and more.

---

## Features

- Multi-Device WhatsApp Support
- Group Management (promote, demote, kick, tagall, etc.)
- Media Downloader (YouTube, Facebook, TikTok, Instagram)
- Sticker Maker (image/video to sticker)
- AI Chat
- Auto Welcome/Goodbye
- Plugin System
- Auto-reconnect

---

## Quick Start

### 1. Install Node.js
Download and install [Node.js](https://nodejs.org/) v18 or higher.

### 2. Clone or Download
```bash
git clone https://github.com/yourusername/hasi-md-bot.git
cd hasi-md-bot
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Configure
Edit `config.js` and set your details:
```javascript
ownerNumber: ["94712345678"],  // Your WhatsApp number with country code
ownerName: "Your Name",         // Your name
```

### 5. Run
```bash
npm start
```

### 6. Scan QR Code
- A QR code will appear in the terminal
- Open WhatsApp on your phone
- Go to Settings > Linked Devices > Link a Device
- Scan the QR code

---

## Commands

### General
| Command | Description |
|---------|-------------|
| `.alive` | Check bot status |
| `.menu` | Show all commands |
| `.ping` | Check speed |
| `.runtime` | Show uptime |
| `.owner` | Get owner contact |
| `.info` | Bot info |
| `.help <cmd>` | Command help |

### Group (Admin Only)
| Command | Description |
|---------|-------------|
| `.tagall <msg>` | Tag everyone |
| `.hidetag <msg>` | Hidden tag |
| `.promote @user` | Make admin |
| `.demote @user` | Remove admin |
| `.kick @user` | Remove member |
| `.add <number>` | Add member |
| `.grouplink` | Get invite link |
| `.revoke` | Reset link |
| `.setsubject <name>` | Change group name |
| `.setdesc <text>` | Change description |
| `.group close/open` | Lock/unlock |

### Download
| Command | Description |
|---------|-------------|
| `.song <name>` | YouTube MP3 |
| `.video <name>` | YouTube MP4 |
| `.fb <url>` | Facebook video |
| `.tiktok <url>` | TikTok video |
| `.ig <url>` | Instagram post |

### Sticker
| Command | Description |
|---------|-------------|
| `.sticker` | Image/Video to sticker |
| `.toimg` | Sticker to image |
| `.take <name>` | Steal sticker |

### AI
| Command | Description |
|---------|-------------|
| `.ai <question>` | Chat with AI |
| `.joke` | Random joke |

---

## Free Deployment

### Render (Recommended)
1. Go to [render.com](https://render.com)
2. Create New Web Service
3. Connect your GitHub repo
4. Build Command: `npm install`
5. Start Command: `npm start`
6. Select Free Tier

### Railway
1. Go to [railway.app](https://railway.app)
2. New Project > Deploy from GitHub
3. Select your repo

---

## Project Structure

```
hasi-md-bot/
├── commands/
│   ├── general.js
│   ├── group.js
│   ├── download.js
│   ├── sticker.js
│   └── ai.js
├── lib/
│   ├── handler.js
│   └── functions.js
├── auth/                 # Auto-created (DO NOT SHARE)
├── config.js
├── index.js
├── package.json
├── .gitignore
└── README.md
```

---

## Important Notes

- Keep your phone online for the bot to work
- Use a secondary WhatsApp number, not your main one
- Never share your `auth/` folder
- Do not spam to avoid bans

---

## License

MIT License - Free to use and modify.

---

**Made with love by HASi_MD**
