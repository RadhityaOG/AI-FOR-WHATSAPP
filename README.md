# WA AI Bot Kit — Universal WhatsApp AI Starter

A beginner-friendly Node.js WhatsApp AI bot starter kit supporting Google Gemini and OpenAI-compatible APIs, per-contact in-memory chat history, automatic pause on manual owner replies, and optional live web search via Tavily.

> **Important Security & Usage Notice**
> - Use a **spare WhatsApp number** (not your primary account). Unofficial WhatsApp Web connections carry a risk of rate limits or account bans.
> - This repository does **not** provide a VPS, API keys, passwords, or WhatsApp session credentials. Every user must bring their own server and keys.
> - Never commit `.env`, your personal `persona.txt`, or your `auth_info/` folder to a public repository.

## 1. Requirements
- **GitHub account** — to clone or fork this repository (`github.com`).
- **Linux VPS** — Ubuntu or Debian running 24/7 (1 vCPU and 1 GB RAM is sufficient). Static hosts such as GitHub Pages or Netlify will not run this bot.
- **SSH client app** — **Termius** (iPhone & Android) or **Termux** (Android). These apps only connect remotely to your VPS; the bot runs on the VPS itself.
- **AI API key** — from Google AI Studio (`gemini`) or any OpenAI-compatible provider (`openai-compat`).
- **Tavily API key (optional)** — enables live web search (`app.tavily.com`).
- **Spare WhatsApp number** — dedicated to the bot.

## 2. Connect to Your VPS via SSH
- **Termius:** add a **New Host**, set **Hostname** to your VPS IP, **Port** to `22`, and enter your VPS username and password.
- **Termux (Android):**
  ```bash
  pkg update && pkg install openssh -y
  ssh VPS_USER@VPS_IP
  ```
  *(Passwords are hidden while typing — press **Enter** when done.)*

## 3. Install Git, Node.js 22, and PM2
Run these commands inside your VPS terminal:
```bash
sudo apt update && sudo apt install -y git curl
```
Install **Node.js 22** (via `nvm` or the official Node.js website), then verify:
```bash
node -v && npm -v
```
Install PM2 so the bot keeps running after you close your SSH app:
```bash
npm install -g pm2
```

## 4. Clone the Repository & Install Dependencies
```bash
git clone [https://github.com/RadhityaOG/wa-ai-bot-kit.git](https://github.com/RadhityaOG/wa-ai-bot-kit.git)
cd wa-ai-bot-kit
npm install
```

## 5. Configure `.env` and `persona.txt`
Copy the example templates first:
```bash
cp .env.example .env
cp persona.example.txt persona.txt
nano .env
```
Fill in at least `AI_PROVIDER`, `AI_API_KEY`, `AI_MODEL`, and `BOT_NAME`.
- **Gemini (default):** keep `AI_PROVIDER=gemini` and paste your Google AI Studio key into `AI_API_KEY`.
- **OpenAI-compatible:** set `AI_PROVIDER=openai-compat`, then fill in `AI_BASE_URL` (e.g. `https://api.openai.com/v1`), `AI_MODEL`, and `AI_API_KEY`.
- **Optional web search:** paste your Tavily key into `TAVILY_API_KEY`, or leave it blank to disable web search.

To save in `nano`, press `Ctrl+O`, `Enter`, then `Ctrl+X`. Edit `nano persona.txt` to customize the bot's personality and tone.

## 6. Verify, Start & Link WhatsApp
```bash
npm run check
pm2 start index.js --name wa-ai-bot
pm2 logs wa-ai-bot --lines 50
```
- **QR Code mode (default):** scan the QR code in the terminal via WhatsApp -> **Linked Devices**. If the QR clips on a phone screen, rotate to landscape or shrink the terminal font size.
- **Pairing Code mode:** set `USE_PAIRING_CODE=true` and `PAIRING_PHONE_NUMBER=628xxxxxxxxxx` (international digits only, no `+`) in `.env`, then run `pm2 restart wa-ai-bot`.

Enable auto-start after a VPS reboot:
```bash
pm2 save
pm2 startup
```
Copy and run the single command printed after `pm2 startup`.

## 7. Daily Commands
```bash
pm2 status
pm2 stop wa-ai-bot
pm2 start wa-ai-bot
pm2 restart wa-ai-bot
pm2 logs wa-ai-bot --lines 30
```
Always run `pm2 restart wa-ai-bot` after editing `.env` or `persona.txt`.

## Troubleshooting
- **HTTP `429` / quota exceeded:** check usage limits on your AI provider dashboard.
- **OpenAI-compatible provider rejects tool calling:** the adapter automatically retries without `tools` when it receives HTTP `400`.
- **Switching to another WhatsApp number:** run `pm2 stop wa-ai-bot`, unlink the old device in WhatsApp, move the session folder (`mv auth_info auth_info.bak-old`), then run `pm2 start wa-ai-bot` and link the new number.
- **Changes to `persona.txt` are not applied:** restart the process with `pm2 restart wa-ai-bot`.
- **Tone & tool-calling differences:** response style and function-calling reliability vary across models and providers.

## License
Released under the [MIT License](LICENSE).
