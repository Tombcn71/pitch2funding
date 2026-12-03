# Pitch2Funding

The pitch-to-funding platform: startups build their pitch and get it coached, investors receive only pitches that are ready and match what they invest in.

> **Prototype:** no logins and no database yet. All data (demo startups, pitches, feedback, notifications) lives in the browser's localStorage. Use "Reset demo" in the footer to start over.

## Run locally

```bash
pnpm install
pnpm dev
```

Optional: add `GOOGLE_API_KEY` to `.env.local` for real AI-written pitches (see `.env.example`). Without a key, a template-based demo script is generated.

## Pages

| Route | For | What |
|---|---|---|
| `/` | everyone | Home, recently joined startups |
| `/pitch` | everyone | Free AI pitch generator, save to "My space" |
| `/space`, `/space/[id]` | startups | Company profile, pitches, canvas, script versions, teleprompter, feedback, training requests, notifications |
| `/coach`, `/coach/[id]` | coach | Training requests, all startups, feedback per part, mark "investment ready" |
| `/investors` (+ `/settings`, `/email`, `/[id]`) | investors | Matched deal flow, notifications, preferences, email preview, request intro |
| `/startups/[id]` | everyone | Public startup profile (opt-in): logo, sector, team, share, upvote |
| `/agenda` | everyone | Pitch events in Spain (example data) |
| `/coaching` | everyone | Coach profile and pricing |
| `/contact` | everyone | Contact form (Web3Forms) |

## Code

- `lib/store.ts` — pitches (localStorage); `lib/profile.ts`, `lib/investors.ts`, `lib/trainings.ts`, `lib/notifications.ts` — other prototype state
- `lib/demo-data.ts`, `lib/teams.ts`, `lib/events.ts` — demo content
- `lib/ai.ts`, `lib/generate-pitch.ts` — pitch generation with Gemini (server action)
- `lib/brand.ts` — name, domain, tagline
