# UKH Connect — Project Demonstration Script

This walkthrough script guides the university team or evaluators through a complete live demonstration of UKH Connect.

---

## 1. Setup & Starting State
1. Start the Vite dev server:
   ```bash
   npm run dev
   ```
2. Open your browser at `http://localhost:5173`.
3. Notice the top-left **UKH logo**, the campus branding, and the persistent footer disclaimer:
   > *"UKH Connect is a student prototype. It is not an official University of Kurdistan Hewlêr service."*

---

## 2. Authentication & Student Profile (Milestone 1)
1. **Register a Student Account**:
   - Click **Register** on the landing page or navbar.
   - Enter Display Name (e.g., `Aland`), email, and password.
   - Submit. You will be redirected to the **Edit Profile** screen.
2. **Configure Profile**:
   - Select your Department (e.g. `Demo: Computer Science`).
   - Choose Year of Study (e.g. `Year 3`).
   - Save your profile.
3. **Verify Profile Privacy**:
   - View your profile at **My account** (`/account`).
   - Note that your email address is explicitly marked as private and is not exposed in public profile payloads or directory endpoints.

---

## 3. Discovering Clubs & Announcements (Phase 2)
1. **Browse Clubs**:
   - In the top navigation, click **Clubs** (`/clubs`).
   - Demonstrate the live search bar by typing `movie` or `engineering`.
   - Filter by category (e.g. `Academic`, `Sports`, `Arts`).
2. **Joining a Club**:
   - Click **Join club** on *Demo Engineering Club*.
   - The status badge updates to `✓ Member`, and the member count increases immediately.
   - Navigate to **My clubs** (`/my-clubs`) to verify the club appears in your personal club list.
3. **Restricted Announcements**:
   - Click on *Demo Engineering Club* to open its details (`/clubs/:id`).
   - View announcements posted by club leaders.
   - Note: Unregistered visitors or non-members cannot read restricted announcements; RLS blocks unauthorized queries at the database boundary.

---

## 4. Study Groups & Peer Learning (Phase 3)
1. **Browse Study Groups**:
   - Click **Study groups** (`/study-groups`) in the navigation bar.
   - Show the 3 primary tabs:
     - **Upcoming**: Active groups scheduled in the future with available spots or marked `Full`.
     - **Past Sessions**: Historical study sessions whose meeting time has passed (automatically derived, no scheduled jobs needed).
     - **Cancelled**: Groups cancelled by their organizers.
   - Demonstrate filters: by Topic, by Associated Club (or Independent), and by Available Spaces.
2. **Create a Study Group**:
   - Click **+ Create Study Group** (`/study-groups/create`).
   - Title: `Calculus II Exam Prep`
   - Course: `Calculus II`
   - Date & Time: Select a future date. (Notice the server validates future scheduling).
   - Capacity: `4` participants.
   - Association: Choose *Independent* or link to *Demo Engineering Club*.
   - Submit. You are automatically enrolled as the organizer and first participant.
3. **Capacity & Concurrency**:
   - Notice the meeting time displays formatted in **Asia/Baghdad** with explicit timezone labelling.
   - Open the study group details: the participant list is visible only to members.
   - Demonstrate that when capacity is filled, subsequent joins are atomically rejected using Postgres `FOR UPDATE` row locking.
4. **Organizer Controls**:
   - As organizer, show the edit controls: capacity cannot be lowered below current membership count.
   - Demonstrate the **Cancel Group** action.

---

## 5. Unified Student Dashboard & Admin Console (Phase 4)
1. **Student Dashboard**:
   - Navigate to **Dashboard** (`/dashboard`).
   - See your personalized welcome banner.
   - See recent club announcements from clubs you joined.
   - View upcoming joined study sessions at a glance.
2. **Administrator Console** (for users with admin bootstrap):
   - Navigate to `/admin`.
   - Inspect the real system counts (total registered students, active clubs, active study sessions, announcements). No fake analytics.
   - Demonstrate creating a new club or archiving an inactive club.
   - Demonstrate assigning a student as a club leader.

