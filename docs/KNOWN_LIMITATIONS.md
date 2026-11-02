# Known limitations (Phase 1)

- Registration does not verify UKH student status. The email-domain restriction is disabled until an approved domain is provided.
- The migration is applied by hand in the Supabase SQL editor. No CLI workflow is set up yet.
- Live RLS tests need a service-role key and are skipped by default.
- Not yet browser-tested end to end.
- The production bundle is over 500 kB. Code-splitting is left for the polish phase.

