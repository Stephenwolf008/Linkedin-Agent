# Troubleshooting

## 1) Draft generation fails

### Using Ollama (default)

- Confirm Ollama is installed and running.
- Confirm model exists:

```bash
ollama list
```

- Confirm env:

```env
USE_OLLAMA=true
OLLAMA_HOST=http://localhost:11434
OLLAMA_MODEL=llama3.2
```

### Using OpenAI

- Set `USE_OLLAMA=false`
- Set `OPENAI_API_KEY=...`

## 2) Images missing

Pollinations is free and needs no key.

- Ensure the server can access the internet.
- Check server logs for failed downloads.

## 3) Publish fails

- Install browser:

```bash
cd server
npx playwright install chromium
```

- Set credentials in `server/.env`:

```env
LINKEDIN_EMAIL=...
LINKEDIN_PASSWORD=...
```

- Use non-headless while debugging:

```env
PLAYWRIGHT_HEADLESS=false
```

- If LinkedIn prompts for checkpoint/2FA, complete it in the opened browser.

## 4) Frontend can’t call backend

- Ensure backend is on `http://localhost:8787`.
- If Vite changes port, it still works because the backend allows localhost origins.
- If you set `CLIENT_ORIGIN`, ensure it matches the Vite URL.
