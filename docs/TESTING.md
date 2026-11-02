# Testing

## Automated (run with `npm test`)
- `tests/unit.test.ts`: Asia/Baghdad display and validation schemas.
- `tests/login.test.tsx`: login form accessible validation errors (React Testing Library).
- `tests/rls.profiles.test.ts`: **live Supabase RLS tests.** They cover own-profile edit, rejection of editing another profile, no email or role data, self-admin prevention, and anonymous denial. They are **skipped** unless `.env.local` contains `SUPABASE_SERVICE_ROLE_KEY` and `TEST_USER_PASSWORD`, and migration 0001 has been applied. The service key is used only to create and delete synthetic users. Never commit it.

## Results log (team to complete)
| Date | Command | Result | Run by |
|---|---|---|---|
| | | | |

## Manual checks still needed (Phase 1)
- [ ] Register, then confirm the email, then log in and log out in a browser.
- [ ] Password-reset email flow.
- [ ] Edit your profile and view it.
- [ ] Keyboard navigation and a mobile viewport.

