# Yume Bot 🌸

A simple Thai Discord bot with AI chat and music playback.

## Features
- Mention `@Yume` to chat with the AI (Groq).
- Music playback from YouTube and SoundCloud.
- Slash commands: `/play`, `/pause`, `/resume`, `/skip`, `/queue`, `/stop`, `/leave`.
- Per-server music queues and a small now-playing message.
- Health endpoint: `GET /healthz`.

## Environment
Set these in your host's environment/secrets settings:
- `DISCORD_TOKEN`
- `DISCORD_CLIENT_ID`
- `GROQ_API_KEY`
- Optional: `GROQ_MODEL`, `DISCORD_DEV_GUILD_ID`, `PORT`, `LOG_LEVEL`

Never commit `.env` or paste API keys into chat.

## Setup
1. Use Node.js 22.12 or newer.
2. Install dependencies with `npm install`.
3. Set the environment variables in your host.
4. In Discord Developer Portal, enable **Message Content Intent** and invite the bot with bot + applications.commands scopes and permissions to view channels, send messages, embed links, connect, and speak.
5. Run `npm run register` once to register slash commands, then start with `npm start`.

For local development, copy `.env.example` to `.env`.

Music playback needs a host that supports the bot's voice connection and audio engine. A sleeping/free web host may not keep music running continuously.
