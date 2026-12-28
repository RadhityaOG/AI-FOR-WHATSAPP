<p align="center">
  <img src="assets/<p align="center">
  <img src="assets/IMG_7495.jpeg" alt="RadhityaOG" width="120" />
</p>

<h1 align="center">AI-FOR-WHATSAPP</h1>

<p align="center">
  <strong>Universal WhatsApp AI Bot Starter Kit (Node.js)</strong><br />
  Multi-provider API ready • Per-contact RAM memory • Manual-reply auto-pause • Optional live web search
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-22%2B-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js 22+" />
  <img src="https://img.shields.io/badge/JavaScript-ESM-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript ESM" />
  <img src="https://img.shields.io/badge/API-Gemini%20%7C%20OpenAI--Compat-4285F4?style=for-the-badge" alt="Multi Provider" />
  <img src="https://img.shields.io/badge/License-MIT-black?style=for-the-badge" alt="MIT License" />
</p>

<p align="center">
  <a href="#features">Features</a> •
  <a href="#requirements">Requirements</a> •
  <a href="#quick-start">Quick Start</a> •
  <a href="#daily-commands">Commands</a> •
  <a href="#troubleshooting">Troubleshooting</a> •
  <a href="#author">Author</a>
</p>

---

> [!WARNING]
> **Read before using**
> - Always use a **spare WhatsApp number** (not your main account). Unofficial WhatsApp Web connections carry a risk of rate limits or account bans.
> - This repository does **not** include a VPS, API keys, passwords, or WhatsApp session files. Every user brings their own server and keys.
> - **Never commit** `.env`, your personal `persona.txt`, or your `auth_info/` folder to a public repo.

## Features

| Feature | Details |
| --- | --- |
| **Multi-Provider AI** | Switch between Google `gemini` and any `openai-compat` endpoint through `.env` only |
| **Per-Contact Memory** | Keeps recent conversation context per contact in RAM with TTL expiration and chat limits |
| **Live Web Search (Optional)** | Plug in a Tavily API key for real-time news, scores, weather, prices, and latest info |
| **Owner Auto-Pause** | Manual replies sent from your phone automatically pause the bot in that chat |
| **Flexible Linking** | Connect via terminal QR code (default) or WhatsApp Pairing Code for small screens |
| **Zero Hardcoded Secrets** | Customize keys, bot name, nicknames, and behavior strictly in `.env` and `persona.txt` |

## Project Structure

```text
AI-FOR-WHATSAPP/
├── index.js              # WhatsApp socket, debounce, auto-pause, QR / pairing flow
├── providers/
│   ├── aiClient.js       # Provider router (gemini / openai-compat)
│   ├── gemini.js         # Google Gemini adapter + web_search tool handling
│   └── openaiCompat.js   # OpenAI-compatible fetch adapter with fallback
├── lib/
│   ├── memory.js         # In-memory per-contact history (TTL + LRU cap)
│   └── search.js         # Optional Tavily web search client
├── assets/
│   └── IMG_7495.jpeg     # Creator avatar
├── .env.example          # Safe environment config template
├── persona.example.txt   # Neutral starter persona
├── .gitignore            # Keeps secrets, sessions, logs & node_modules out of Git
└── package.json          # Dependencies & check scripts
```

## Requirements

- **GitHub account** — to clone or fork this repository
- **Linux VPS** — Ubuntu or Debian running 24/7 (`1 vCPU / 1 GB RAM` is enough; static hosts like GitHub Pages or Netlify will not run this bot)
- **SSH client app** — **Termius** (iOS & Android) or **Termux** (Android). These only remote into your VPS; the bot runs on the server itself
- **AI API key** — from Google AI Studio (`gemini`) or any OpenAI-compatible provider (`openai-compat`)
- **Tavily API key (optional)** — enables live web search via `app.tavily.com`
- **Spare WhatsApp number** — dedicated to the bot

## Quick Start

### 1. Connect to Your VPS via SSH
- **Termius:** add a **New Host**, set **Hostname** to your VPS IP, **Port** `22`, then enter your username and password.

<details>
<summary>Using Termux on Android?</summary>

```bash
pkg update && pkg install openssh -y
ssh VPS_USER@VPS_IP
```
*(Passwords stay hidden while typing — press **Enter** when done.)*

</details>

### 2. Install Git, Node.js 22 & PM2
```bash
sudo apt update && sudo apt install -y git curl
```
Install **Node.js 22** via `nvm` or the official Node.js website, then verify:
```bash
node -v && npm -v
```
Install PM2 so the bot stays online after you close your SSH app:
```bash
npm install -g pm2
```

### 3. Clone & Install Dependencies
```bash
git clone [https://github.com/RadhityaOG/AI-FOR-WHATSAPP.git](https://github.com/RadhityaOG/AI-FOR-WHATSAPP.git)
cd AI-FOR-WHATSAPP
npm install
```

### 4. Configure `.env` and `persona.txt`
```bash
cp .env.example .env
cp persona.example.txt persona.txt
nano .env
```
- **Gemini (default):** keep `AI_PROVIDER=gemini` and the default `AI_MODEL` from `.env.example`, then paste your Google AI Studio key into `AI_API_KEY` and set `BOT_NAME`.
- **OpenAI-compatible:** set `AI_PROVIDER=openai-compat`, then fill in `AI_BASE_URL` (e.g. `https://api.openai.com/v1`), `AI_MODEL`, `AI_API_KEY`, and `BOT_NAME`.
- **Web search (optional):** add your Tavily key to `TAVILY_API_KEY`, or leave it blank to keep search off.

Save in `nano` with `Ctrl+O`, `Enter`, then `Ctrl+X`. Run `nano persona.txt` to shape how the bot talks.

### 5. Verify, Start & Link WhatsApp
```bash
npm run check
pm2 start index.js --name ai-for-whatsapp
pm2 logs ai-for-whatsapp --lines 50
```
- **QR Code (default):** scan via WhatsApp → **Linked Devices**. Rotate your phone to landscape or shrink the terminal font if the QR clips.

<details>
<summary>Prefer Pairing Code instead of scanning QR?</summary>

Set these inside `.env`, then run `pm2 restart ai-for-whatsapp`:
```env
USE_PAIRING_CODE=true
PAIRING_PHONE_NUMBER=628xxxxxxxxxx
```
*(International digits only, no `+` sign.)*

</details>

Enable auto-start after a VPS reboot:
```bash
pm2 save
pm2 startup
```
Copy and run the single command printed right after `pm2 startup`.

## Daily Commands

```bash
pm2 status                         # Check if the bot is online
pm2 stop ai-for-whatsapp           # Stop the bot
pm2 start ai-for-whatsapp          # Start it again
pm2 restart ai-for-whatsapp        # Apply .env or persona.txt changes
pm2 logs ai-for-whatsapp --lines 30 # View recent logs
```

> [!TIP]
> Always run `pm2 restart ai-for-whatsapp` whenever you edit `.env` or `persona.txt`.

## Troubleshooting

<details>
<summary>Click to expand common issues & fixes</summary>

- **HTTP `429` / quota exceeded:** check usage and rate limits on your AI provider dashboard.
- **OpenAI-compatible endpoint rejects tool calling:** the adapter automatically retries without `tools` when it gets HTTP `400`.
- **Switching WhatsApp numbers:** run `pm2 stop ai-for-whatsapp`, unlink the old device in WhatsApp, move the auth folder (`mv auth_info auth_info.bak-old`), then run `pm2 start ai-for-whatsapp` and link the new number.
- **Edits to `persona.txt` aren't showing up:** restart with `pm2 restart ai-for-whatsapp`.
- **Reply tone or tool accuracy varies:** behavior depends heavily on which model and provider you configure.

</details>

## License

Released under the [MIT License](LICENSE).

---

<p id="author" align="center">
  <sub>Built by <a href="https://github.com/RadhityaOG"><strong>RadhityaOG</strong></a> • Found this starter kit useful? Leave a star on the repo.</sub>
</p>" alt="RadhityaOG" width="120" />
</p>

<h1 align="center">AI-FOR-WHATSAPP</h1>

<p align="center">
  <strong>Universal WhatsApp AI Bot Starter Kit (Node.js)</strong><br />
  Multi-provider API ready • Per-contact RAM memory • Manual-reply auto-pause • Optional live web search
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-22%2B-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js 22+" />
  <img src="https://img.shields.io/badge/JavaScript-ESM-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript ESM" />
  <img src="https://img.shields.io/badge/API-Gemini%20%7C%20OpenAI--Compat-4285F4?style=for-the-badge" alt="Multi Provider" />
  <img src="https://img.shields.io/badge/License-MIT-black?style=for-the-badge" alt="MIT License" />
</p>

<p align="center">
  <a href="#features">Features</a> •
  <a href="#requirements">Requirements</a> •
  <a href="#quick-start">Quick Start</a> •
  <a href="#daily-commands">Commands</a> •
  <a href="#troubleshooting">Troubleshooting</a> •
  <a href="#author">Author</a>
</p>

---

> [!WARNING]
> **Read before using**
> - Always use a **spare WhatsApp number** (not your main account). Unofficial WhatsApp Web connections carry a risk of rate limits or account bans.
> - This repository does **not** include a VPS, API keys, passwords, or WhatsApp session files. Every user brings their own server and keys.
> - **Never commit** `.env`, your personal `persona.txt`, or your `auth_info/` folder to a public repo.

## Features

| Feature | Details |
| --- | --- |
| **Multi-Provider AI** | Switch between Google `gemini` and any `openai-compat` endpoint through `.env` only |
| **Per-Contact Memory** | Keeps recent conversation context per contact in RAM with TTL expiration and chat limits |
| **Live Web Search (Optional)** | Plug in a Tavily API key for real-time news, scores, weather, prices, and latest info |
| **Owner Auto-Pause** | Manual replies sent from your phone automatically pause the bot in that chat |
| **Flexible Linking** | Connect via terminal QR code (default) or WhatsApp Pairing Code for small screens |
| **Zero Hardcoded Secrets** | Customize keys, bot name, nicknames, and behavior strictly in `.env` and `persona.txt` |

## Project Structure

```text
AI-FOR-WHATSAPP/
├── index.js              # WhatsApp socket, debounce, auto-pause, QR / pairing flow
├── providers/
│   ├── aiClient.js       # Provider router (gemini / openai-compat)
│   ├── gemini.js         # Google Gemini adapter + web_search tool handling
│   └── openaiCompat.js   # OpenAI-compatible fetch adapter with fallback
├── lib/
│   ├── memory.js         # In-memory per-contact history (TTL + LRU cap)
│   └── search.js         # Optional Tavily web search client
├── assets/
│   └── IMG_7495.jpeg     # Creator avatar
├── .env.example          # Safe environment config template
├── persona.example.txt   # Neutral starter persona
├── .gitignore            # Keeps secrets, sessions, logs & node_modules out of Git
└── package.json          # Dependencies & check scripts
```

## Requirements

- **GitHub account** — to clone or fork this repository
- **Linux VPS** — Ubuntu or Debian running 24/7 (`1 vCPU / 1 GB RAM` is enough; static hosts like GitHub Pages or Netlify will not run this bot)
- **SSH client app** — **Termius** (iOS & Android) or **Termux** (Android). These only remote into your VPS; the bot runs on the server itself
- **AI API key** — from Google AI Studio (`gemini`) or any OpenAI-compatible provider (`openai-compat`)
- **Tavily API key (optional)** — enables live web search via `app.tavily.com`
- **Spare WhatsApp number** — dedicated to the bot

## Quick Start

### 1. Connect to Your VPS via SSH
- **Termius:** add a **New Host**, set **Hostname** to your VPS IP, **Port** `22`, then enter your username and password.

<details>
<summary>Using Termux on Android?</summary>

```bash
pkg update && pkg install openssh -y
ssh VPS_USER@VPS_IP
```
*(Passwords stay hidden while typing — press **Enter** when done.)*

</details>

### 2. Install Git, Node.js 22 & PM2
```bash
sudo apt update && sudo apt install -y git curl
```
Install **Node.js 22** via `nvm` or the official Node.js website, then verify:
```bash
node -v && npm -v
```
Install PM2 so the bot stays online after you close your SSH app:
```bash
npm install -g pm2
```

### 3. Clone & Install Dependencies
```bash
git clone [https://github.com/RadhityaOG/AI-FOR-WHATSAPP.git](https://github.com/RadhityaOG/AI-FOR-WHATSAPP.git)
cd AI-FOR-WHATSAPP
npm install
```

### 4. Configure `.env` and `persona.txt`
```bash
cp .env.example .env
cp persona.example.txt persona.txt
nano .env
```
- **Gemini (default):** keep `AI_PROVIDER=gemini` and the default `AI_MODEL` from `.env.example`, then paste your Google AI Studio key into `AI_API_KEY` and set `BOT_NAME`.
- **OpenAI-compatible:** set `AI_PROVIDER=openai-compat`, then fill in `AI_BASE_URL` (e.g. `https://api.openai.com/v1`), `AI_MODEL`, `AI_API_KEY`, and `BOT_NAME`.
- **Web search (optional):** add your Tavily key to `TAVILY_API_KEY`, or leave it blank to keep search off.

Save in `nano` with `Ctrl+O`, `Enter`, then `Ctrl+X`. Run `nano persona.txt` to shape how the bot talks.

### 5. Verify, Start & Link WhatsApp
```bash
npm run check
pm2 start index.js --name ai-for-whatsapp
pm2 logs ai-for-whatsapp --lines 50
```
- **QR Code (default):** scan via WhatsApp → **Linked Devices**. Rotate your phone to landscape or shrink the terminal font if the QR clips.

<details>
<summary>Prefer Pairing Code instead of scanning QR?</summary>

Set these inside `.env`, then run `pm2 restart ai-for-whatsapp`:
```env
USE_PAIRING_CODE=true
PAIRING_PHONE_NUMBER=628xxxxxxxxxx
```
*(International digits only, no `+` sign.)*

</details>

Enable auto-start after a VPS reboot:
```bash
pm2 save
pm2 startup
```
Copy and run the single command printed right after `pm2 startup`.

## Daily Commands

```bash
pm2 status                         # Check if the bot is online
pm2 stop ai-for-whatsapp           # Stop the bot
pm2 start ai-for-whatsapp          # Start it again
pm2 restart ai-for-whatsapp        # Apply .env or persona.txt changes
pm2 logs ai-for-whatsapp --lines 30 # View recent logs
```

> [!TIP]
> Always run `pm2 restart ai-for-whatsapp` whenever you edit `.env` or `persona.txt`.

## Troubleshooting

<details>
<summary>Click to expand common issues & fixes</summary>

- **HTTP `429` / quota exceeded:** check usage and rate limits on your AI provider dashboard.
- **OpenAI-compatible endpoint rejects tool calling:** the adapter automatically retries without `tools` when it gets HTTP `400`.
- **Switching WhatsApp numbers:** run `pm2 stop ai-for-whatsapp`, unlink the old device in WhatsApp, move the auth folder (`mv auth_info auth_info.bak-old`), then run `pm2 start ai-for-whatsapp` and link the new number.
- **Edits to `persona.txt` aren't showing up:** restart with `pm2 restart ai-for-whatsapp`.
- **Reply tone or tool accuracy varies:** behavior depends heavily on which model and provider you configure.

</details>

## License

Released under the [MIT License](LICENSE).

---

<p id="author" align="center">
  <sub>Built by <a href="https://github.com/RadhityaOG"><strong>RadhityaOG</strong></a> • Found this starter kit useful? Leave a star on the repo.</sub>
</p>
