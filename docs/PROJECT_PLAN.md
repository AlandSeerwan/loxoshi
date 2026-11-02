# UKH Connect - Project Plan & Status

- **Phase 1: Foundation (Done)**
  - Project scaffolding (React + Vite + Tailwind + TypeScript)
  - Auth flows (Register, Login, Logout, Password reset)
  - Profile view and edit (display name, department, year of study)
  - Security migration 0001 (triggers, RLS policies, column-level grants)

- **Phase 2: Clubs & Announcements (Done & Pushed to GitHub)**
  - Club directory with search and category filters
  - Club detail page with assigned leaders
  - Instant join/leave with leadership retention constraints
  - Club announcements (member-restricted reading, leader publishing)
  - Leader dashboard and management controls
  - Security migration 0002 & dev demo clubs seed

- **Phase 3: Study Groups (Done)**
  - Study group creation (atomic group + organizer membership)
  - Discovery directory with filters: Topic, Club association, Availability, and Tabs (Upcoming, Past, Cancelled)
  - Safe joining/leaving with atomic backend capacity enforcement (`FOR UPDATE` row locking)
  - Group detail page with participant list privacy (visible only to participants)
  - Organizer controls (edit details, cancel group, remove participant)
  - Club-linked groups (require club membership)
  - Asia/Baghdad timezone display everywhere
  - Security migration 0003 & dev demo study groups seed

- **Phase 4: Integration & Dashboards (Next)**
  - Unified student dashboard combining joined clubs, announcements, and upcoming study sessions
  - Minimal admin interface (system counts, club creation, leader assignment)
  - Responsive polish and accessibility checks

- **Phase 5: Release Preparation**
  - Final end-to-end rehearsal and deployment readiness.
