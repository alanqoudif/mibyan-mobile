# Mibyan Mobile Chat API (server)

Deploy these routes to the host behind `EXPO_PUBLIC_API_BASE` (e.g. `https://mibyanai.com`).

**Provider API keys must live only on the server** — never in the Expo app.

## Endpoint

`POST /api/mobile/chat/stream`

### Request body

```json
{
  "chatId": "uuid",
  "messages": [{ "role": "user", "content": "..." }],
  "selectedModel": "default",
  "modelId": "@preset/mibyan-41",
  "locale": "ar",
  "userId": "optional-supabase-user-id"
}
```

### Headers

- `Authorization: Bearer <supabase-access-token>` — optional; validated when present
- `Accept: text/event-stream`

### Response

Server-Sent Events stream. Chunks use OpenRouter-compatible deltas or Mibyan agent events.

### Errors

| Status | Meaning        |
|--------|----------------|
| 401    | Invalid session |
| 429    | Rate limited   |
| 5xx    | Provider error |

## Environment (server only)

```bash
OPENROUTER_API_KEY=sk-or-...
SUPABASE_URL=https://...
SUPABASE_ANON_KEY=...
MOBILE_CHAT_RATE_LIMIT_PER_MINUTE=20
```

## Install into Next.js App Router

Copy `api/mobile/chat/stream/route.ts` and `lib/*` into your Next.js project under `app/` and `lib/`.

```bash
# Example
cp -R server/nextjs/app/api/mobile app/api/
cp -R server/nextjs/lib/* lib/
```

## Security checklist

- [ ] `OPENROUTER_API_KEY` is **not** prefixed with `EXPO_PUBLIC_`
- [ ] Mobile bundle contains no provider keys (`rg OPENROUTER mibyan-mobile/`)
- [ ] Rate limiting enabled in production (Redis recommended)
- [ ] Auth token verified via Supabase when `Authorization` header is sent
