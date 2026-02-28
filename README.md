# LinkedIn Automatic Posting Agent

A full-stack application that generates LinkedIn posts using AI agents and publishes them when you explicitly approve & publish. Built with React, Express, and Playwright automation.

## Features

- **AI-Powered Content Generation**: Two-agent system (Prompt Builder → Writer) creates engaging LinkedIn posts
- **Automatic Image Generation**: Creates relevant images for each post using free AI image generation
- **LinkedIn Auto-Publishing**: Publishes posts directly to LinkedIn using Playwright browser automation
- **Approval Workflow**: Review and approve posts before they go live
- **Free Tier Friendly**: Uses free/open-source options for all AI services

## Architecture

### Agents
1. **Prompt Builder Agent**: Analyzes your raw input and creates a detailed writing prompt
2. **Writer Agent**: Generates the actual LinkedIn post based on the structured prompt
3. **Image Agent**: Creates 2 relevant images for each post using AI image generation

### Tech Stack
- **Frontend**: React + Vite
- **Backend**: Express.js + SQLite
- **AI/LLM**: OpenAI (free tier) or Ollama (local/free)
- **Image Gen**: Pollinations.ai (free) or DALL-E
- **Automation**: Playwright for LinkedIn posting

See:

- `NEXT_STEPS.md` for setup actions you still need to do (keys/credentials)
- `docs/` for extensive documentation

## Quick Start

### 1. Install Dependencies

```bash
# Root level - installs concurrently for running both services
npm install

# Server dependencies
cd server && npm install

# Client dependencies  
cd client && npm install
```

### 1.5 Install Playwright Browser

Playwright requires downloading a browser binary once:

```bash
cd server
npx playwright install chromium
```

### 2. Configure Environment Variables

```bash
cd server
cp .env.example .env
```

Edit `server/.env` with your credentials:

```env
# === LLM Provider ===
# Option 1: OpenAI (free tier for new accounts)
OPENAI_API_KEY=your_openai_key_here

# Option 2: Ollama (completely free, runs locally)
# USE_OLLAMA=true
# OLLAMA_MODEL=llama3.2

# === Image Generation ===
# Pollinations.ai is free and requires no API key
USE_POLLINATIONS=true

# === LinkedIn Credentials ===
LINKEDIN_EMAIL=your_email@example.com
LINKEDIN_PASSWORD=your_password

# Optional: override LinkedIn URLs
LINKEDIN_FEED_URL=https://www.linkedin.com/feed/
LINKEDIN_LOGIN_URL=https://www.linkedin.com/login

# Optional: run Playwright in headless mode
PLAYWRIGHT_HEADLESS=false


```

### 3. Start the Application

```bash
# From root directory - starts both client and server
npm run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:8787

### 4. First Time Setup

1. Open http://localhost:5173
2. Check the Configuration panel - all services should show ✓
3. If any show ✗, update your `.env` file and restart
4. Test by clicking "Generate draft" with a topic
5. When ready, click "Approve & Publish" to post to LinkedIn

## Free Tier Options

### LLM (Choose One)

**Option A: OpenAI (Recommended for ease)**
- New accounts get $5-18 free credits
- gpt-4o-mini is very cheap (~$0.0006 per post)
- Set `OPENAI_API_KEY` in `.env`

**Option B: Ollama (Completely Free)**
- Runs locally on your machine
- No API costs ever
- Install Ollama from https://ollama.com
- Pull a model: `ollama pull llama3.2`
- Set `USE_OLLAMA=true` in `.env`

### Image Generation (Choose One)

**Option A: Pollinations.ai (Default, Free)**
- No API key required
- Unlimited free generations
- Set `USE_POLLINATIONS=true` (default)

**Option B: OpenAI DALL-E**
- Uses your OpenAI credits
- Higher quality images
- Set `USE_DALLE=true` and have `OPENAI_API_KEY` set

## Usage

### Manual Post Creation
1. Enter a topic in "Your raw idea"
2. Adjust tone, audience, and hashtags if needed
3. Click "Generate draft"
4. Review the preview on the right
5. Click "Regenerate" if you want a different version
6. Click "Approve & Publish" to post to LinkedIn

### LinkedIn Authentication
The first time you publish:
1. Playwright will open a visible browser window
2. You'll see LinkedIn login (if not already logged in via saved cookies)
3. If there's a security challenge, complete it manually
4. The session will be saved for future posts

## Project Structure

```
linkedin-agent/
├── client/              # React frontend
│   ├── src/
│   │   ├── App.jsx     # Main UI component
│   │   └── App.css     # Styles
│   └── package.json
├── server/              # Express backend
│   ├── src/
│   │   ├── index.js    # Server entry
│   │   ├── routes.js   # API endpoints
│   │   ├── generate.js # AI agents logic
│   │   ├── llm.js      # LLM providers
│   │   ├── images.js   # Image generation
│   │   ├── linkedin.js # Playwright automation
│   │   ├── config.js   # Environment config
│   │   └── db.js       # SQLite database
│   ├── .env            # Your credentials
│   └── package.json
└── package.json        # Root scripts
```

## API Endpoints

- `POST /api/drafts` - Create new draft
- `GET /api/drafts/:id` - Get draft by ID
- `POST /api/drafts/:id/regenerate` - Regenerate draft
- `POST /api/drafts/:id/publish` - Publish to LinkedIn
- `GET /api/config-status` - Check configuration status

## Troubleshooting

### "LLM not configured" error
- Check that `OPENAI_API_KEY` is set in `server/.env`
- Or set `USE_OLLAMA=true` if using local Ollama

### Images not generating
- Default Pollinations.ai should work without configuration
- Check server logs for specific errors

### LinkedIn publish fails
- Verify `LINKEDIN_EMAIL` and `LINKEDIN_PASSWORD` in `.env`
- First publish requires manual browser interaction for security
- Check that you don't have 2FA enabled (or complete the 2FA challenge)

### Scheduler not running
- Check scheduler status in the UI
- Server must be running 24/7 for scheduler to work
- For local testing, use "Trigger Now (Test)" button

## Security Notes

- `.env` file is gitignored - never commit credentials
- LinkedIn credentials are only used locally by Playwright
- Session cookies are saved to `server/linkedin-cookies.json` (also gitignored)
- SQLite database and uploads are stored locally

## Production Deployment

If you want to run this outside your laptop:

1. **Server**: Use PM2 or systemd to keep Node.js running
2. **LinkedIn**: First login may require GUI; after that cookies can be reused
3. **Database**: SQLite is fine for single-user; migrate to PostgreSQL for multi-user
4. **Environment**: Use actual environment variables instead of `.env` file

## License

MIT
