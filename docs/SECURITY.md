# Security

## What is stored locally

- **Secrets**: `server/.env` (never commit)
- **Session cookies**: `server/linkedin-cookies.json` (never commit)
- **Draft database**: `server/data.sqlite` (local)
- **Generated images**: `server/uploads/`

## Git hygiene

A root `.gitignore` is included to prevent committing:

- `.env` files
- SQLite DB
- uploads
- Playwright cookies

## Authentication model

This is a **single-user local app**:

- No user accounts
- No auth middleware

If you deploy publicly, you must add authentication.

## LinkedIn automation risks

Playwright-based automation is inherently:

- Fragile (UI changes can break selectors)
- Risky (LinkedIn may block automated behavior)

Recommendations:

- Keep posting frequency low (you’re doing 1/day which is good).
- Keep `PLAYWRIGHT_HEADLESS=false` until stable.
- Expect occasional manual intervention (checkpoints/2FA).

## API keys

- Never hardcode keys in source.
- Put them only in `server/.env`.

## CORS

Backend CORS policy:

- By default allows `localhost` / `127.0.0.1` origins.
- You can lock down to a single origin with `CLIENT_ORIGIN`.
