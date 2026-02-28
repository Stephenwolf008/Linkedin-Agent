# Development

## Run

From repo root:

```bash
npm run dev
```

- Client: Vite dev server
- Server: Express

## Backend endpoints

- `POST /api/drafts`
- `POST /api/drafts/:id/regenerate`
- `POST /api/drafts/:id/publish`
- `GET /api/drafts/:id`
- `GET /api/config-status`

## Notes

- SQLite file is `server/data.sqlite`.
- Generated images are stored under `server/uploads/` and served at `/uploads/*`.
- LinkedIn session cookies are saved at `server/linkedin-cookies.json`.

## Debugging Playwright

- Run with `PLAYWRIGHT_HEADLESS=false`.
- Keep DevTools open by launching chromium with additional args if needed.
