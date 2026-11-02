# UKH Connect

A **student prototype** (not an official University of Kurdistan Hewlêr service) for discovering clubs and organising study groups.

**Current milestone:** a student can register, log in, save a profile (display name, department, year) and log out. Clubs and study groups are not built yet.

## Stack
React, TypeScript, Vite, Tailwind and React Router, with a hosted Supabase project (Postgres, Auth, Row Level Security). There is no custom server and no local Docker.

## Setup
1. Install Node.js LTS, then run `npm install`.
2. Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`. These are public client values. Never put a service-role key in any `VITE_` variable.
3. **Database:** in the Supabase dashboard, open SQL Editor, paste `supabase/migrations/0001_foundation.sql` and run it **once**.
4. In Supabase, go to Authentication > URL Configuration. Set the Site URL to `http://localhost:5173` and add `http://localhost:5173/**` to the Redirect URLs.
5. Run `npm run dev` and open http://localhost:5173

## Email confirmation
The app handles both settings of the Supabase "Confirm email" option:
- **ON:** after registering, the user sees "check your email". They can log in only after clicking the link.
- **OFF:** the user is signed in immediately and taken to the profile form.

## Commands
| Command | Purpose |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` | Typecheck and build |
| `npm test` | Unit and component tests, plus live RLS tests when configured |

See `docs/TESTING.md`, `docs/PERMISSIONS.md`, `docs/ARCHITECTURE.md` and `docs/KNOWN_LIMITATIONS.md`.
