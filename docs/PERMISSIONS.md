# Permissions (milestone 1: accounts and profiles)

| Entity | Read | Insert | Update | Delete |
|---|---|---|---|---|
| profiles | Own row only | Nobody (created by the signup trigger) | Own row; only `display_name`, `department_id`, `year_of_study` | Nobody (removed only if the auth account is deleted) |
| departments | Any signed-in user | Nobody via API | Nobody via API | Nobody via API |

`anon` (not signed in) has no access to either table.

**How it is enforced**
- RLS policies compare the row `id` to `auth.uid()`, so one user can't read or change another user's row.
- Column-level `GRANT UPDATE` limits edits to three fields. `id`, `created_at` and `updated_at` can't be changed by clients.
- `profiles` has no email or role column. Email and password live only in Supabase Auth.
- The signup trigger `handle_new_user` is `SECURITY DEFINER` with an empty `search_path`. It inserts only the new user's own id, and execute rights are revoked from everyone.

Later milestones will extend this document (admin, clubs, study groups).
