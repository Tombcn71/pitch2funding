# Pitch2Funding

Startups and students get their pitch ready to apply for an accelerator or funding programme in Spain: practise for free with the tools, train with a professional pitch coach, and get invited by accelerators.

> **Beta:** logins via Clerk, data in Neon Postgres. Tables are created automatically on first use, together with five demo startups (owner `demo`). Video pitches are links (YouTube unlisted, Vimeo, Loom); the in-app recorder lets founders film themselves with the teleprompter and download the file.

## Roles

| Role | How you get it | Home |
|---|---|---|
| Startup or student | Choose it after signing up (`/onboarding`) | `/space` |
| Accelerator programme | Choose it after signing up, then approve in the Clerk dashboard: set public metadata `"approved": true` | `/accelerators` |
| Coach | Add the e-mail address to `COACH_EMAILS` in `.env.local` | `/coach` |

The role is stored in Clerk as `publicMetadata.role` (`startup` / `accelerator`). To change it, edit the user's public metadata in the Clerk dashboard.

## Run locally

```bash
pnpm install
pnpm dev
```

Copy `.env.example` to `.env.local` and fill in the Clerk keys and `DATABASE_URL` (Neon). Optional: add `GOOGLE_API_KEY` to `.env.local` for real AI-written pitches (see `.env.example`). Without a key, a template-based demo script is generated.

## Pages

| Route | For | What |
|---|---|---|
| `/` | everyone | Home, recently joined startups |
| `/pitch` | everyone | Free AI pitch generator, save to the dashboard |
| `/sign-in`, `/sign-up`, `/onboarding` | everyone | Log in, create account, choose role |
| `/space`, `/space/[id]` | startups & students | Company profile, pitches, canvas, script versions, teleprompter, feedback, training requests, notifications |
| `/coach`, `/coach/[id]` | coach | Training requests, all startups, feedback per part, mark "ready to apply" |
| `/accelerators` (+ `/settings`, `/[id]`) | accelerators | All startups, matches, notifications, preferences, invite to events |
| `/startups/[id]` | everyone | Public startup profile (opt-in): logo, sector, team, share, upvote |
| `/agenda` | everyone | Pitch events in Spain (example data) |
| `/coaching` | everyone | Coach profile and pricing |
| `/contact` | everyone | Contact form (Web3Forms) |

## Code

- `lib/db.ts` — Neon connection, tables, demo data · `lib/data.ts` — all reads/writes as server actions, with a permission check per role
- `lib/store.ts`, `lib/profile.ts`, `lib/trainings.ts`, `lib/user-state.ts` — the same data in the browser (`lib/remote.ts`: load, show changes immediately, save to the server)
- `components/video-recorder.tsx`, `components/video-embed.tsx` — record with the teleprompter, play YouTube/Vimeo/Loom links
- `lib/demo-data.ts`, `lib/teams.ts`, `lib/events.ts` — demo content
- `lib/ai.ts`, `lib/generate-pitch.ts` — pitch generation with Gemini (server action)
- `lib/roles.ts`, `lib/role-types.ts`, `middleware.ts` — logins and roles (Clerk)
- `lib/brand.ts` — name, domain, tagline
