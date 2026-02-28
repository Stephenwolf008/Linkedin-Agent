# Architecture

This project is a single-user full-stack app:

- **Client**: React (Vite) UI for draft generation, preview, regenerate, and explicit publish.
- **Server**: Express API that orchestrates agents, stores drafts in SQLite, generates images, and publishes via Playwright.

## High-level flow

1. User enters raw input in the UI.
2. UI calls `POST /api/drafts`.
3. Backend runs:
   - **Prompt Builder Agent** -> generates a structured `writerPrompt`.
   - **Writer Agent** -> generates final `postText`.
   - **Image Agent** -> generates images and stores them locally.
4. Backend stores a `draft` in SQLite and returns it.
5. UI renders a preview.
6. User explicitly clicks **Approve & Publish**.
7. Backend uses **Playwright** to create a LinkedIn post (text + images).

## Modules (server)

- **`src/routes.js`**
  - REST endpoints for drafts and config status.
- **`src/generate.js`**
  - Agent orchestration.
- **`src/llm.js`**
  - LLM provider abstraction.
  - Default is **Ollama** (free, local), optional OpenAI.
- **`src/images.js`**
  - Image generation abstraction.
  - Default is **Pollinations.ai** (free, no key), optional DALL-E.
- **`src/linkedin.js`**
  - Playwright automation.
- **`src/db.js`**
  - SQLite schema + connection.

## Data model

### Draft

Stored in SQLite table `drafts`:

- `id`: string
- `raw_input`: original user input
- `writer_prompt`: internal structured prompt
- `post_text`: generated LinkedIn text
- `images_json`: JSON array of image objects `{ id, url, alt, localPath }`
- `status`: `draft` | `published`
- `created_at`, `updated_at`

## Frontend structure

The UI is intentionally minimal and single-page:

- Generate form (raw idea + tone + audience + hashtags)
- Preview card (text + images)
- Actions: Generate / Regenerate / Approve & Publish / Copy

## Extensibility

- Replace `llm.js` with another provider (Gemini, Groq, etc.) behind the same `chat()` signature.
- Replace `images.js` with another image generator.
- Replace `linkedin.js` with the official LinkedIn API if you get access.
