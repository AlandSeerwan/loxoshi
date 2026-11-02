# Permissions (Phase 1 entities)

| Entity | Read | Insert | Update | Delete |
|---|---|---|---|---|
| profiles | Signed-in (no email, no role column) | Automatic trigger on signup | Own row; only display_name, department_id, year_of_study and bio (column grants) | Cascade from auth only |
| profile_interests / student_courses | Signed-in | Own rows only | n/a | Own rows only |
| departments / interests / courses | Signed-in | Admin | Admin | Admin |
| admins | Admin | SQL editor only | SQL editor only | SQL editor only |
| app_config | Admin | SQL editor only | SQL editor only | SQL editor only |

**How it is enforced:** every policy compares the row owner to `auth.uid()`. The `anon` role has all privileges revoked. `profiles` has no role field, and `admins` has no client write policy, so self-promotion is impossible. `is_admin()` is `security definer` with an empty `search_path`, so policies don't recurse.

Later phases will extend this document.
