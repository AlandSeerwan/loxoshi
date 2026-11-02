# Architecture

- **Frontend:** React, TypeScript, Vite, Tailwind and React Router. The `src/lib` folder holds the Supabase client, auth context, validation schemas and time helpers. `src/pages` holds the screens.
- **Backend:** Supabase only. The browser uses the public publishable key, and all authorization lives in RLS policies and database functions (`supabase/migrations`).
- **Time:** stored as `timestamptz`, displayed in Asia/Baghdad via `formatBaghdad`.
- **Validation:** zod schemas in the UI for user feedback, plus CHECK constraints in the database as the real enforcement.

Planned in later phases: club and study-group tables, with safe RPC functions for joining.

