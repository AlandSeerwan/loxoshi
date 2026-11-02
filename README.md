# UKH Connect

A **student prototype** (not an official University of Kurdistan Hewlêr service) for discovering clubs and organising course-based study groups.

**Status: Phase 1 (foundation) done.** Auth and profiles only. Clubs, study groups and dashboards come in later phases.

## Stack
React + TypeScript + Vite + Tailwind + React Router, with Supabase (Postgres, Auth, Row Level Security). There is no custom server.

## Setup
1. Install Node.js LTS.
2. `npm install`
3. Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`. These are public client values. Never put a service-role key in any `VITE_` variable.
4. **Database migration:** open the Supabase dashboard, go to SQL Editor, paste the contents of `supabase/migrations/0001_foundation.sql` and run it once.
5. In Supabase, go to Authentication > URL Configuration and add `http://localhost:5173/**` to the Redirect URLs. This is needed for password reset.
6. `npm run dev`

## Secure admin bootstrap
There is no promotion endpoint. After registering an account, run this in the Supabase SQL editor, which is only reachable by project owners:

```sql
insert into public.admins (user_id)
select id from auth.users where email = 'your-email@example.com';
```

## Email-domain restriction (optional)
Disabled by default. We have not been given an approved domain. To enable it, run `insert into public.app_config values ('allowed_email_domain','<approved-domain>');`. It is enforced by a trigger on `auth.users`, so direct API signups can't bypass it.

## Commands
| Command | Purpose |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` | Typecheck and build |
| `npm test` | Unit, component and live RLS tests |

See [docs/TESTING.md](docs/TESTING.md), [docs/PERMISSIONS.md](docs/PERMISSIONS.md), [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and [docs/KNOWN_LIMITATIONS.md](docs/KNOWN_LIMITATIONS.md).
