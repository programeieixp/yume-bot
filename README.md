# Yume Bot 🌸

A Thai-first Discord entertainment bot built with discord.js v14.

## Current foundation
- Environment/config validation; secrets are not printed.
- Structured JSON logging with secret redaction.
- Automatic slash-command loader and per-user cooldowns.
- Thai error replies, health endpoint at GET /healthz, graceful shutdown.
- Commands: /ping, /help, /ship.
- Unit tests for config, logger, cooldown, percentage engine and layout.

## Not built yet
The remaining entertainment commands, image rendering/templates, PostgreSQL/Prisma persistence, Premium system, and Discord OAuth2 dashboard are not included yet.

## Quick start
```bash
npm install
cp .env.example .env
# Fill DISCORD_TOKEN and DISCORD_CLIENT_ID in .env
npm run register
npm start
npm test
```

Requires Node.js 22 or newer. Never commit the real .env file or bot token.
