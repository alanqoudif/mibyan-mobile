# Mibyan Mobile

A minimal AI assistant app built with Expo Router, React Native, and TypeScript. Clean UI, Arabic/English support, RTL, dark mode, and local-first chat storage.

## Run

```bash
npm install
npm run start
```

Open in Expo Go on iOS or Android.

## Environment (mobile — no provider keys)

`.env` should include:

```bash
EXPO_PUBLIC_SUPABASE_URL=https://...
EXPO_PUBLIC_SUPABASE_ANON_KEY=...
EXPO_PUBLIC_API_BASE=https://mibyanai.com
EXPO_PUBLIC_APP_SCHEME=mibyan
EXPO_PUBLIC_AI_MODE=auto          # or "mock" for offline demo
```

**Never put OpenRouter or other provider API keys in `EXPO_PUBLIC_*` variables.** Provider keys belong on the server only. See `server/README.md`.

## Chat API

The mobile app streams chat via:

`POST {EXPO_PUBLIC_API_BASE}/api/mobile/chat/stream`

Deploy the reference handler from `server/nextjs/` to your backend.

## Screens

- **Splash** — branded loading on launch
- **Onboarding** — 3-slide intro (first launch only)
- **Auth** — Google, email/password, or guest access
- **Chat** — streaming AI with stop, regenerate, retry
- **Settings** — theme, language, account

## Build

```bash
npx eas build --platform ios --profile preview
npx eas build --platform android --profile preview
```

## Dev-only routes

Legacy dashboard tabs live at `/dev/(tabs)/*` and are blocked in production builds.
