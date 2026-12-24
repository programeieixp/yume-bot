# Yume Bot 🌸

A Thai-first Discord AI and entertainment bot built with discord.js v14.

## Features
- Mention `@Yume` to chat with the AI.
- Groq API integration with short per-user/channel conversation context.
- Thai-first friendly persona; never logs API keys or chat prompts.
- Slash-command loader, per-user command cooldowns, and health endpoint at `GET /healthz`.
- Commands: `/ping`, `/help`, `/ship`.

## Environment
Set these in your hosting provider's environment/secrets settings:
- `DISCORD_TOKEN`
- `DISCORD_CLIENT_ID`
- `GROQ_API_KEY`
- Optional: `GROQ_MODEL` (defaults to `llama-3.3-70b-versatile`), `PORT`, `LOG_LEVEL`

Never commit `.env` or paste API keys into chat.

## Quick start
```bash
npm install
cp .env.example .env
# Fill in the environment variables in .env
npm run register
npm start
npm test
```

Requires Node.js 22 or newer. Enable the **Message Content Intent** in the Discord Developer Portal so Yume can read messages that mention it.
