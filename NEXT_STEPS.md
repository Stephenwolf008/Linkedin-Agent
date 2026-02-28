# Next Steps (What you need to configure)

This project is complete end-to-end **except for your secrets/credentials**, which you must add locally.

## 1) Create your local `.env`

1. Copy the example env file:

```bash
cd server
cp .env.example .env
```

1. Edit `server/.env` and fill in values.

## 2) Choose your **free** defaults (recommended)

### A) Free LLM: Ollama (local)

1. Install Ollama:

- <https://ollama.com>

1. Pull a model:

```bash
ollama pull llama3.2
```

1. Ensure these are set in `server/.env`:

```env
USE_OLLAMA=true
OLLAMA_HOST=http://localhost:11434
OLLAMA_MODEL=llama3.2
```

### B) Free Images: Pollinations.ai

Pollinations requires no API key.

```env
USE_POLLINATIONS=true
USE_DALLE=false
```

## 3) Optional paid/credit-based provider (OpenAI)

If you want to use OpenAI instead of Ollama:

```env
USE_OLLAMA=false
OPENAI_API_KEY=YOUR_KEY_HERE
```

If you want DALL-E images:

```env
USE_DALLE=true
OPENAI_API_KEY=YOUR_KEY_HERE
```

## 4) LinkedIn automation credentials + URLs

### A) Credentials (required to publish)

```env
LINKEDIN_EMAIL=you@example.com
LINKEDIN_PASSWORD=your_password
```

### B) URLs (optional)

Leave defaults unless you specifically need to override:

```env
LINKEDIN_FEED_URL=https://www.linkedin.com/feed/
LINKEDIN_LOGIN_URL=https://www.linkedin.com/login
```

### C) Headless mode (optional)

For debugging, keep headless off:

```env
PLAYWRIGHT_HEADLESS=false
```

For CI/servers, you can try:

```env
PLAYWRIGHT_HEADLESS=true
```

## 5) Install Playwright browser (required once)

```bash
cd server
npx playwright install chromium
```

## 6) Run the app

From the repo root:

```bash
npm run dev
```

Frontend:

- <http://localhost:5173>

Backend:

- <http://localhost:8787>

## 7) First publish

1. Generate a draft in the UI
2. Verify preview text + images
3. Click **Approve & Publish**
4. A Playwright browser window opens for LinkedIn login if needed
5. If LinkedIn shows a security checkpoint, complete it manually
6. Cookies are saved locally at `server/linkedin-cookies.json`

## 8) Common setup problems

- If generation fails with Ollama:
  - Confirm Ollama is running: `ollama list`
  - Confirm server can reach `OLLAMA_HOST`

- If publishing fails:
  - LinkedIn UI changes frequently; selectors may need updates
  - 2FA/challenges may require manual intervention
  - Try `PLAYWRIGHT_HEADLESS=false` for visibility
