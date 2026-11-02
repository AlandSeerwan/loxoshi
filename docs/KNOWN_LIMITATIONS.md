# Known Limitations & Project Scope

As an educational prototype built for the semester project deadline, UKH Connect intentionally sets clear boundaries:

## 1. University Integrations & Identity
- **No Official SIS / Moodle Integration**: The application operates independently and does not synchronize with UKH's active directory, Moodle, or student records systems.
- **Self-Reported Student Info**: Registration does not verify university matriculation status; departmental affiliations and academic years are self-reported.
- **Email Domain Enforcement**: Configurable via `app_config.allowed_email_domain`, but disabled by default until an official university email domain policy is authorized.

## 2. Study Groups & Clubs
- **No In-App Ownership Transfer**: If an organizer cannot attend or maintain a study group, ownership cannot be reassigned; the group can be cancelled instead.
- **Club Membership for Groups**: For club-linked groups, membership in the associated club is verified at the moment of group creation and joining. If a member subsequently leaves the club, their existing study group registration is preserved.
- **No File Uploads or Real-time Chat**: To ensure reliability and stay within the achievable scope, notes uploads and web-socket chat were deferred in favor of focused peer coordination.

## 3. Database Administration
- **Bootstrap Procedure**: Initial administrator access requires a direct SQL insert into the `admins` table via the Supabase SQL editor. No public promotion endpoints exist.
