# UI Wireframes

Low-fidelity wireframes for every core screen in **TheJUClubHouse** (Week 1 deliverable),
aligned with the implemented React pages in `frontend/src/pages/`.

---

## 1. Homepage (`/`)

```text
+------------------------------------------------------------------------------+
| [TheJUClubHouse]   Home   Clubs   |   Login   Register   (or Dashboard/Out)  |
+------------------------------------------------------------------------------+
|                                                                              |
|  Jahangirnagar Student Societies.        +--------------------------------+  |
|  Official registry of autonomous clubs,  |  [Spotlight Club Visual Plate] |  |
|  debate unions & research collectives.   |  Robotics Club                 |  |
|                                          |  Technology · N active members |  |
|  [Browse All Societies] [Register]       |  [Open Society Dossier]        |  |
|                                          +--------------------------------+  |
+------------------------------------------------------------------------------+
|  Match Your Campus Hours.                         Active Venue: <venue>      |
|  [All Windows] [Evening Labs] [Afternoon TSC] [Weekend Auditorium]           |
|  +----------------------+  +----------------------+  +--------------------+  |
|  | [Visual]             |  | [Visual]             |  | [Visual]           |  |
|  | Club Name            |  | Club Name            |  | Club Name          |  |
|  | Category · Convenor  |  | Category · Convenor  |  | Category · Convenor|  |
|  | N enrolled [Inspect] |  | N enrolled [Inspect] |  | N enrolled [Inspect|  |
|  +----------------------+  +----------------------+  +--------------------+  |
+------------------------------------------------------------------------------+
|  Chartered Campus Collectives.                   [Open Full Directory (N)]   |
|  +------------------------------------------------------------------------+  |
|  | [Visual Plate]  Club Name · Category · Description · Member count [->] |  |
|  +------------------------------------------------------------------------+  |
+------------------------------------------------------------------------------+
|  Five Campus Disciplines. (Dark section)                                     |
|  [Technology]  [Academic]  [Arts]  [Sports]  [Community]                     |
+------------------------------------------------------------------------------+
|  Footer: TheJUClubHouse · Jahangirnagar University · Session 2026-2027       |
+------------------------------------------------------------------------------+
```

---

## 2. Club Directory (`/clubs`)

```text
+------------------------------------------------------------------------------+
|  Navbar                                                                      |
+------------------------------------------------------------------------------+
|  Club Directory.                        Search by name or keyword            |
|  Search by society name, topic, or      [ e.g. robotics, debate... ] [Reset] |
|  discipline across chartered clubs.                                          |
+------------------------------------------------------------------------------+
|  [All Disciplines] [Technology] [Academic] [Arts] [Sports] [Community]       |
|                                                       Showing N societies    |
+------------------------------------------------------------------------------+
|  +----------------------+  +----------------------+  +--------------------+  |
|  | [Club Visual Plate]  |  | [Club Visual Plate]  |  | [Club Visual Plate]|  |
|  | Robotics Club        |  | Debate Society       |  | Photography Club   |  |
|  | Technology · N mem   |  | Academic · N mem     |  | Arts · N mem       |  |
|  | Short description... |  | Short description... |  | Short description  |  |
|  | [View Dossier ->]    |  | [View Dossier ->]    |  | [View Dossier ->]  |  |
|  +----------------------+  +----------------------+  +--------------------+  |
+------------------------------------------------------------------------------+
```

---

## 3. Club Profile (`/clubs/:slug`)

```text
+------------------------------------------------------------------------------+
|  Navbar                                                                      |
+------------------------------------------------------------------------------+
|  <- Return to Club Directory                                                 |
|                                                                              |
|  Robotics Club                           +--------------------------------+  |
|  Technology · N approved members         |     [Club Visual / Logo]       |  |
|  Full club description paragraph...      +--------------------------------+  |
|                                          | Society Registry Details       |  |
|  +------------------------------------+  |  Assigned Manager: Name/Email  |  |
|  | Membership Standing                |  |  Contact Email: mailto:...     |  |
|  |  Guest   : [Sign in] [Register]    |  |  Website: https://...          |  |
|  |  None    : [Join Club]             |  |  Channels: [facebook] [github] |  |
|  |  PENDING : [Pending — Withdraw]    |  +--------------------------------+  |
|  |  APPROVED: [Joined ✓ — Leave Club] |                                      |
|  |  REJECTED: [Rejected — Reapply]    |                                      |
|  +------------------------------------+                                      |
+------------------------------------------------------------------------------+
|  Approved Member Roster.                              Total Enrolled: N      |
|  (Guest: "Sign in to View Roster" prompt)                                    |
|  +----------------------+  +----------------------+  +--------------------+  |
|  | Student Name         |  | Student Name         |  | Student Name       |  |
|  | email@university.edu |  | email@university.edu |  | email@...          |  |
|  +----------------------+  +----------------------+  +--------------------+  |
+------------------------------------------------------------------------------+
```

---

## 4. Authentication Pages (`/login` and `/register`)

### Login (`/login`)
```text
+------------------------------------------------------------------------------+
|  +------------------------------------+  +--------------------------------+  |
|  | University Sign In.                |  | Seeded Evaluation Accounts.    |  |
|  | Email    [ name@university.edu ]   |  | [Student One                 ] |  |
|  | Password [ ******************* ]   |  | [Student Two                 ] |  |
|  |                                    |  | [Robotics Manager            ] |  |
|  | [Sign in to Registry]              |  | [Debate Manager              ] |  |
|  | New student? Create account link   |  | [System Admin                ] |  |
|  +------------------------------------+  +--------------------------------+  |
+------------------------------------------------------------------------------+
```

### Register (`/register`)
```text
+------------------------------------------------------------------------------+
|  +------------------------------------+  +--------------------------------+  |
|  | Student Registration.              |  | Role & Charter Policy.         |  |
|  | Full Name [ Farhan Rahman      ]   |  | - Default Student Standing     |  |
|  | Email     [ student@univ.edu   ]   |  |   (self-assigned role blocked) |  |
|  | Password  [ min 8 characters   ]   |  | - Direct Society Applications  |  |
|  | [Register Student Account]         |  |                                |  |
|  | Already registered? Sign in link   |  |                                |  |
|  +------------------------------------+  +--------------------------------+  |
+------------------------------------------------------------------------------+
```

---

## 5. Student Dashboard (`/dashboard/student`)

```text
+------------------------------------------------------------------------------+
|  Student Memberships Desk.             [Active] [Pending] [Declined] [Total] |
|  Signed in as <Name> (<Email>)                                               |
+------------------------------------------------------------------------------+
|  My Active Clubs.                                 [Explore More Societies]   |
|  +------------------------------------------------------------------------+  |
|  | Robotics Club  · Technology · Approved Member   [View] [Leave Club]    |  |
|  +------------------------------------------------------------------------+  |
+------------------------------------------------------------------------------+
|  My Applications.                                                            |
|  +------------------------------------------------------------------------+  |
|  | Debate Society · Pending Manager Approval    [Withdraw Application]    |  |
|  | Some Club      · Declined by Manager         [Reapply to Society]      |  |
|  +------------------------------------------------------------------------+  |
+------------------------------------------------------------------------------+
```

---

## 6. Manager Dashboard (`/dashboard/manager`)

```text
+------------------------------------------------------------------------------+
|  Club Manager Desk.                    [Assigned] [Pending] [Total Requests] |
|  Editing Society: [Robotics Club] [Photography Club]   (if >1 assigned club) |
+------------------------------------------------------------------------------+
|  Edit Assigned Society.                             [View Public Dossier]    |
|  +-----------------------------------+  +---------------------------------+  |
|  | Name        | Category dropdown   |  | [Current Emblem Preview]        |  |
|  | Description textarea              |  | [Upload New Emblem] (JPG/PNG)   |  |
|  | Contact email | Website URL       |  | Read-only Metadata:             |  |
|  | Facebook URL  | GitHub URL        |  |  slug, is_published, convenor   |  |
|  | [Save Society Dossier]            |  |                                 |  |
|  +-----------------------------------+  +---------------------------------+  |
+------------------------------------------------------------------------------+
|  Membership Applications.                [All] [Pending] [Approved] [Reject] |
|  +------------------------------------------------------------------------+  |
|  | Applicant    | Email            | Society       | Status  | Actions    |  |
|  | Student Two  | student2@...     | Robotics Club | Pending | [✓] [✕]    |  |
|  +------------------------------------------------------------------------+  |
+------------------------------------------------------------------------------+
```

---

## 7. Admin Dashboard (`/dashboard/admin`)

```text
+------------------------------------------------------------------------------+
|  University Admin Desk.                [Total Clubs] [Published] [Users]     |
+------------------------------------------------------------------------------+
|  Tabs: [Manage All Clubs (N)] [Manage Users & Roles (M)]  [+ Charter Club]   |
+------------------------------------------------------------------------------+
|  (Optional expandable Charter New Society form: Name, Category, Manager,     |
|   Description, Email, Website, Publish immediately checkbox, [Create])       |
+------------------------------------------------------------------------------+
|  Tab 1 — Chartered Societies Ledger                                          |
|  +------------------------------------------------------------------------+  |
|  | Society | Discipline | Manager <select> | Members | Visibility | Del   |  |
|  +------------------------------------------------------------------------+  |
|                                                                              |
|  Tab 2 — University Account Roles                                            |
|  +------------------------------------------------------------------------+  |
|  | ID | Full Name | University Email | Current Role | Change Role <select>|  |
|  +------------------------------------------------------------------------+  |
+------------------------------------------------------------------------------+
```
