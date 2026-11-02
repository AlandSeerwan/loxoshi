# Permissions Matrix

| Entity | Read | Insert | Update | Delete / Cancel |
|---|---|---|---|---|
| **profiles** | Any signed-in student (no email, no role) | Trigger on signup | Own profile only (`display_name`, `department_id`, `year_of_study`) | Account deletion only |
| **departments** | Any signed-in student | Admin only | Admin only | Admin only |
| **clubs** | Any signed-in student (archived visible only to members/admin) | Admin only | Admin (all fields); Assigned Leader (`short_description`, `description` only) | Admin (archives club). No hard delete. |
| **club_memberships** | Own membership; Assigned leaders of that club; Admin | RPC `join_club` (active clubs only) | None | RPC `leave_club` (leaders cannot leave); Leader/Admin `remove_club_member` |
| **club_leaders** | Any signed-in student | Admin RPC `assign_club_leader` | None | Admin RPC `remove_club_leader` |
| **club_announcements** | Club members, leaders, and admins | Assigned club leader or admin | Author or admin | Author or admin |
| **study_groups** | Any signed-in student (public metadata & aggregate counts) | RPC `create_study_group` (must be future date; club-linked requires club membership) | Organizer or Admin (`update_study_group_details`: capacity cannot drop below current count) | Organizer or Admin `cancel_study_group`. No hard delete. |
| **study_group_members** | Group members, organizer, and admins (counts public via RPC) | RPC `join_study_group` (atomic `FOR UPDATE` capacity check) | None | RPC `leave_study_group` (organizers cannot leave); Organizer `remove_study_group_member` |

### Security Guarantees & Access Boundaries
1. **No Client Bypasses**: Direct inserts/updates on `club_memberships` and `study_group_members` are disabled. All mutations must go through safe `SECURITY DEFINER` functions.
2. **Race-Condition Protection**: `join_study_group` locks the target group row with `SELECT ... FOR UPDATE`, ensuring that simultaneous requests for the final spot cannot exceed capacity.
3. **Cross-Club and Cross-Group Isolation**: All leader and organizer checks query the respective association tables with `auth.uid()`. A leader in Club A cannot edit Club B. An organizer in Group X cannot alter Group Y.
