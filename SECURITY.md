# Security

## API key handling

- `GEMINI_API_KEY` is read only in `lib/gemini/client.ts`, which is only ever imported from server-side code (`app/api/**/route.ts`). It is never passed to a client component, never inlined into `next.config.mjs`'s public `env`, and never logged.
- `.env`, `.env.local`, and `.env.*.local` are all git-ignored. `.env.example` contains empty placeholders only.
- Before your first push, double-check no real secret is staged:
  ```
  git grep -n "AIza" -- . ':!node_modules'
  git grep -n "GEMINI_API_KEY=" -- . ':!node_modules' ':!.env.example'
  ```
  Both should return nothing (aside from `.env.example`'s empty line).

## Input validation

`app/api/chat/route.ts` rejects requests that:
- aren't valid JSON
- have no `messages` array
- exceed 40 messages per request
- contain any single message longer than 8000 characters

## Error handling

Server errors are logged with `console.error` (visible in your own deployment logs only) and returned to the client as a short, generic message — no stack traces or internal paths are ever sent to the browser.

## XSS / Markdown rendering

Assistant replies are rendered with `react-markdown`, which does not execute raw HTML by default (no `rehype-raw` is used), so a malicious/unexpected model response can't inject arbitrary HTML/scripts into the page.

## Rate limiting

Not implemented in V1 beyond the message-size/count checks above. If you deploy this publicly (not just for yourself), add a rate limiter (e.g. Vercel's Edge Config + a simple IP-based token bucket, or Upstash Ratelimit) in front of `/api/chat` before sharing the URL.

## Reporting issues

This is a personal project without a public disclosure program — if you find an issue, just fix it directly in the repo.
