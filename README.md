# UKH Connect

A student community and peer-learning web application built for the **University of Kurdistan Hewlêr (UKH)** semester project.

> [!NOTE]
> **Disclaimer**: UKH Connect is a student prototype developed for educational demonstration. It is not an official service of the University of Kurdistan Hewlêr, is not endorsed by university administration, and does not replace official university email or Moodle.

---

## Features

1. **Authentication & Student Profiles**:
   - Email/password registration, login, session retention across page refresh, and password reset.
   - Profile management: display name, department, and academic year.
   - Privacy by design: student email addresses are never exposed in public profiles.
2. **Clubs & Communities**:
   - Club directory with live search and category filtering.
   - Club detail pages with assigned leadership rosters.
   - One-click join/leave with database constraints preventing orphaned leaders.
   - Member-only club announcements with plain-text formatting and creator attribution.
   - Club leader management controls (edit descriptions, post/manage announcements, manage members).
3. **Course-Based Study Groups**:
   - Peer study groups (both independent and club-linked).
   - Discovery directory with filters: topic, club association, availability, and tabs (*Upcoming*, *Past Sessions*, *Cancelled*).
   - Atomic concurrency protection: backend `FOR UPDATE` row locking prevents overfilling group capacity.
   - Meeting dates consistently formatted and labelled in **Asia/Baghdad** time.
   - Participant list privacy (full attendee names visible only to joined members and organizers).
   - Organizer management controls (edit details, cancel group, remove participants).
4. **Dashboards**:
   - **Student Dashboard**: Welcome banner, quick actions, recent announcements feed from joined clubs, and upcoming study sessions.
   - **Leader Dashboard**: Dedicated workspace for students leading campus clubs.
   - **Administrator Console**: Real database counts (no fake analytics), club creation, archiving/restoration, and leader assignment.

---

## Technology Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, React Router v7.
- **Backend**: Hosted Supabase (PostgreSQL 15+, Supabase Auth, Row Level Security).
- **Validation**: Shared Zod schemas + PostgreSQL CHECK constraints and triggers.
- **Testing**: Vitest, React Testing Library, and Supabase RLS integration suites.

---

## Getting Started

### 1. Prerequisites
- Node.js LTS (v20+ or v22+)
- A hosted Supabase project

### 2. Local Setup
```bash
# Clone the repository
git clone https://github.com/AlandSeerwan/loxoshi.git
cd loxoshi

# Install dependencies
npm install

# Configure environment variables
# Copy .env.example to .env.local and enter your Supabase URL & publishable key
cp .env.example .env.local
```

### 3. Database Migrations (Run in Supabase SQL Editor)
Execute the SQL files in order in your Supabase project's **SQL Editor**:
1. `supabase/migrations/0001_foundation.sql` *(Profiles, departments, auth triggers, RLS)*
2. `supabase/migrations/0002_clubs.sql` *(Clubs, memberships, leaders, announcements, RPCs)*
3. `supabase/migrations/0003_study_groups.sql` *(Study groups, atomic capacity join/leave, privacy)*
4. `supabase/migrations/0004_admin_and_dashboard.sql` *(System counts, dashboard feeds, admin RPCs)*
5. `supabase/seed/dev_clubs.sql` *(Seeds the 4 sample clubs: Movie Club, Engineering Club, Sports Club, Medical Club)*
6. `supabase/seed/dev_study_groups.sql` *(Optional: seeds sample study groups with relative dates)*

### 4. Supabase Auth Configuration
In your Supabase Dashboard:
- Under **Authentication** → **URL Configuration**:
  - Set **Site URL** to: `http://localhost:5173`
  - Add to **Redirect URLs**: `http://localhost:5173/**`
- Under **Authentication** → **Providers** → **Email**:
  - Toggle **Confirm email** OFF for immediate local testing, or leave ON to test verification emails.

### 5. Running the App
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## Secure Administrator Bootstrap
Elevated roles are stored in the protected `admins` table, which has no public or client write policies. To designate your account as an initial administrator:
```sql
insert into public.admins (user_id)
select id from auth.users where email = 'your-email@example.com';
```
Once granted, the **Admin** link will automatically appear in your top navigation.

---

## Running Tests
```bash
# Run unit and component test suites (22 tests)
npm test

# Typecheck and production build
npm run build
```

---

## Project Documentation
- [docs/DEMO_SCRIPT.md](docs/DEMO_SCRIPT.md) — Live demonstration walkthrough for presentations.
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — Architectural overview, data model, and concurrency guarantees.
- [docs/PERMISSIONS.md](docs/PERMISSIONS.md) — Comprehensive RBAC & RLS permissions matrix.
- [docs/TESTING.md](docs/TESTING.md) — Automated test inventory and manual verification checklist.
- [docs/KNOWN_LIMITATIONS.md](docs/KNOWN_LIMITATIONS.md) — Known prototype boundaries and future roadmap.
- [AI_USAGE.md](AI_USAGE.md) — Documentation of AI tools and verification procedures.
