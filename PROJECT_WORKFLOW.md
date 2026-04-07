# SkillConnect — Complete Project Workflow & Documentation

> _Generated for university presentation — covers architecture, codebase, database design, and the full data flow of a booking._

---

## Table of Contents

1. [High-Level Overview](#1-high-level-overview)
2. [Database Architecture & Normalization](#2-database-architecture--normalization)
3. [Directory Breakdown](#3-directory-breakdown)
4. [Deep Dive — Backend](#4-deep-dive--backend)
5. [Deep Dive — Frontend](#5-deep-dive--frontend)
6. [The Complete Booking Workflow (Step-by-Step)](#6-the-complete-booking-workflow-step-by-step)

---

## 1. High-Level Overview

### What is SkillConnect?

**SkillConnect** is a full-stack web application designed for a university environment. It enables students to **exchange skills peer-to-peer**: a student who is good at React JS can list themselves as a tutor, and another student who wants to learn it can browse the platform, select a tutor, pick a time slot and venue, and complete a booking — all from the browser.

### Problem It Solves

Universities have a wealth of student expertise that goes untapped. SkillConnect provides a structured, conflict-free booking system that:
- Prevents double-booking of venues (time-slot conflict detection)
- Ensures booking IDs are generated safely by the server (no client-side collisions)
- Stores all transactional data persistently in a relational database

### Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| **Frontend** | React 18 + Vite | UI rendering and routing |
| **Styling** | Tailwind CSS | Utility-first responsive design |
| **HTTP Client** | Axios | Sending API requests from browser |
| **Backend** | Node.js + Express | REST API server |
| **Database** | SQLite3 | Persistent relational data storage |
| **ORM Layer** | Custom promise wrappers | Async SQLite queries (`dbRun`, `dbGet`, `dbAll`) |

---

## 2. Database Architecture & Normalization

### The 8 Tables

The database (`skillconnect.sqlite`) contains 8 interrelated tables:

```
CATEGORY ──< SKILL ──< TUTOR_LISTING ──< BOOKING >── STUDENT
                                              │
                                         VENUE ────┘
                                              │
                                         FEEDBACK ──< FEEDBACK (1-to-1)
                                         PAYMENT  ──< PAYMENT  (1-to-1)
```

#### Table Descriptions

| Table | Primary Key | Description |
|---|---|---|
| `CATEGORY` | `Category_ID` | Groups skills into categories (e.g., Programming, Mathematics) |
| `SKILL` | `Skill_ID` | Individual skills (React JS, Calculus I, etc.) with difficulty levels |
| `STUDENT` | `Student_ID` | All registered students — both tutors and learners |
| `VENUE` | `Venue_ID` | Campus rooms available for sessions (building, room, capacity) |
| `TUTOR_LISTING` | `Listing_ID` | A student offering to tutor a specific skill at a given hourly rate |
| `BOOKING` | `Booking_ID` | A confirmed session linking a learner, a tutor listing, and a venue |
| `FEEDBACK` | `Feedback_ID` | Post-session rating and comments tied to a single booking |
| `PAYMENT` | `Payment_ID` | Payment record tied 1-to-1 with a booking |

#### Foreign Key Relationships

```sql
SKILL.Category_ID         → CATEGORY.Category_ID
TUTOR_LISTING.Student_ID  → STUDENT.Student_ID
TUTOR_LISTING.Skill_ID    → SKILL.Skill_ID
BOOKING.Learner_ID        → STUDENT.Student_ID
BOOKING.Listing_ID        → TUTOR_LISTING.Listing_ID
BOOKING.Venue_ID          → VENUE.Venue_ID
FEEDBACK.Booking_ID       → BOOKING.Booking_ID  (UNIQUE — 1-to-1)
PAYMENT.Booking_ID        → BOOKING.Booking_ID  (UNIQUE — 1-to-1)
```

### BCNF Normalization Explained

**Boyce-Codd Normal Form (BCNF)** is a strict version of the 3rd Normal Form (3NF). A table is in BCNF if, for every non-trivial functional dependency `X → Y`, the left-hand side `X` is a **superkey** of the table.

#### How SkillConnect Achieves BCNF

**Example 1: Splitting Student from Tutor Listing**

Instead of storing tutor details like `Hourly_Rate` and `Experience_Years` directly inside the `STUDENT` table (which would create a partial dependency on the role), we have a separate `TUTOR_LISTING` table. This ensures:
- `STUDENT` only contains facts about a student (name, email, dept)
- `TUTOR_LISTING` only contains facts about a tutoring offer (skill, rate, experience)
- No data is duplicated if a student tutors multiple skills

**Example 2: Separating VENUE from BOOKING**

Room details (Building_Name, Room_Number, Capacity) live in `VENUE`, not in `BOOKING`. The `BOOKING` table only stores a `Venue_ID` reference. This means:
- Updating a room's capacity doesn't require changing every booking row
- VENUE data is the single source of truth

**Example 3: FEEDBACK and PAYMENT as separate 1-to-1 tables**

Rather than adding `Rating`, `Comments`, `Amount`, and `Payment_Method` columns to the `BOOKING` table (which may be NULL for unreviewed/unpaid bookings), they are split into their own tables. This removes the partial dependencies where non-key columns would only be relevant in certain cases.

> In summary: every table in SkillConnect stores exactly one concept. Each non-key column depends on the whole primary key and nothing but the primary key — satisfying BCNF.

---

## 3. Directory Breakdown

```
dbms project/
├── backend/                   # Node.js/Express REST API server
│   ├── server.js              # App entry point — middleware and routing
│   ├── database.js            # SQLite connection, table creation, seeding
│   ├── skillconnect.sqlite    # The actual database file
│   ├── routes/
│   │   ├── bookings.js        # GET/POST for Bookings
│   │   ├── venues.js          # GET available venues (conflict-aware)
│   │   ├── users.js           # GET/POST for Students
│   │   ├── skills.js          # GET categories, skills, and tutor listings
│   │   └── reviews.js         # POST reviews (Feedback) and Payments
│   ├── package.json           # Backend dependencies (express, sqlite3, cors)
│   └── server.log             # Server startup log
│
├── frontend/                  # React + Vite single-page application
│   ├── index.html             # HTML shell — Vite injects the React bundle here
│   ├── src/
│   │   ├── App.jsx            # Root component — sets up routing
│   │   ├── main.jsx           # Mounts App into the DOM
│   │   ├── index.css          # Global styles + Tailwind imports
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx  # Shows a user's bookings (as learner & tutor)
│   │   │   └── FindTutor.jsx  # Browse and filter tutors, open booking modal
│   │   └── components/
│   │       ├── Navbar.jsx     # Top navigation bar
│   │       └── BookingModal.jsx  # Multi-step booking form (date → venue → confirm)
│   ├── tailwind.config.js     # Tailwind CSS configuration
│   ├── postcss.config.js      # PostCSS processors for Tailwind
│   └── package.json           # Frontend dependencies (react, axios, lucide-react)
│
├── db_setup.sql               # Reference SQL schema for MySQL (original design)
└── PROJECT_WORKFLOW.md        # This documentation file
```

### Why Frontend and Backend are Separated

This is called a **decoupled architecture**:

- The **frontend** (React/Vite) runs on port `5173` and only handles what the user *sees* and *interacts with*. It knows nothing about the database.
- The **backend** (Express) runs on port `5000` and only handles *data logic*, *validation*, and *database operations*. It knows nothing about HTML or CSS.
- They communicate exclusively through **JSON over HTTP** (`axios.get/post`).

**Benefits:**
1. You can change the entire frontend design without touching the backend
2. The backend API can be consumed by a mobile app in the future
3. Security: the database is never directly exposed to the browser

---

## 4. Deep Dive — Backend

### `server.js` — The Entry Point

```js
const express = require('express');
const cors = require('cors');
const app = express();
const PORT = process.env.PORT || 5000;
```
- Creates an Express application instance.
- `PORT` defaults to 5000 but can be overridden via environment variables.

```js
app.use(cors());
```
- **CORS (Cross-Origin Resource Sharing)**: Browsers block JavaScript from calling APIs on a different domain/port by default. Since the frontend runs on port 5173 and the backend on 5000, this middleware tells the browser: _"This API is allowed to be called from anywhere."_

```js
app.use(express.json());
```
- Enables Express to automatically **parse incoming JSON request bodies** (e.g., the booking data sent from `BookingModal.jsx`). Without this, `req.body` would be `undefined`.

```js
const bookingRoutes = require('./routes/bookings');
app.use('/api/bookings', bookingRoutes);
```
- Imports the bookings router module and mounts it under the `/api/bookings` prefix. Any route inside `bookings.js` is now accessible under this path. Same pattern for all other route files.

---

### `database.js` — Database Connection & Initialization

```js
const dbPath = path.resolve(__dirname, 'skillconnect.sqlite');
const exists = fs.existsSync(dbPath);
```
- Checks if the SQLite database file already exists on disk before connecting.

```js
const db = new sqlite3.Database(dbPath, (err) => { ... });
```
- Opens (or creates) the SQLite database file. All SQL operations run on this single `db` object.

```js
db.serialize(() => {
    db.run("PRAGMA foreign_keys = ON;");
    if (!exists) {
        // CREATE TABLE statements...
        // INSERT mock data...
    }
});
```
- `PRAGMA foreign_keys = ON` activates SQLite's foreign key constraint enforcement (it is OFF by default in SQLite).
- `db.serialize()` ensures all SQL commands inside run **sequentially**, not in parallel.
- The `if (!exists)` block only creates tables and inserts mock data the **very first time** the server runs. On subsequent starts, it skips this block to avoid duplicate data errors.

```js
const dbRun = (sql, params = []) => new Promise((resolve, reject) =>
    db.run(sql, params, function (err) { if (err) reject(err); else resolve(this); }));

const dbGet = (sql, params = []) => new Promise(...);
const dbAll = (sql, params = []) => new Promise(...);
```
- SQLite3 uses **callbacks** natively, which leads to nested code. These three wrapper functions convert all database operations into **Promises**, enabling the cleaner `async/await` syntax used throughout all route files.

---

### Key Route: `GET /api/venues/available`

```js
router.get('/available', async (req, res) => {
    const { date, start, end } = req.query;
```
- Extracts `date`, `start`, and `end` from the URL query string.
- Example URL: `GET /api/venues/available?date=2026-04-10&start=10:00&end=11:00`

```js
    const query = `
        SELECT * FROM VENUE V 
        WHERE V.Venue_ID NOT IN (
            SELECT B.Venue_ID FROM BOOKING B
            WHERE B.Session_Date = ? AND 
            ((? >= B.Start_Time AND ? < B.End_Time) OR ...)
        )
    `;
```
- This is a **conflict-detection SQL query**. It returns only venues that do *not* have an existing booking that overlaps with the requested time slot. The overlap conditions check all possible overlap cases (starts inside, ends inside, fully contains).

---

### Key Route: `POST /api/bookings`

```js
router.post('/', async (req, res) => {
    const {
        learnerId: Learner_ID,
        listingId: Listing_ID,
        venueId:   Venue_ID,
        sessionDate: Session_Date,
        startTime:   Start_Time,
        endTime:     End_Time
    } = req.body;
```
- **camelCase → snake_case mapping**: The frontend sends `learnerId` (camelCase, JavaScript convention). The database column is `Learner_ID` (snake_case, SQL convention). The destructuring syntax (`: Learner_ID`) renames the variable inline during extraction. This is the core data-mapping fix.

```js
    if (!Learner_ID || !Listing_ID || !Venue_ID || !Session_Date) {
        return res.status(400).json({ error: 'Missing required fields' });
    }
```
- **Validation**: Returns a `400 Bad Request` immediately if any required field is missing, before touching the database.

```js
    const maxIdResult = await dbAll('SELECT MAX(Booking_ID) as maxId FROM BOOKING');
    const maxId = maxIdResult[0].maxId;
    const Booking_ID = maxId ? maxId + 1 : 1000;
```
- **Server-side ID generation**: Instead of trusting a random ID from the client (which risks `UNIQUE constraint failed` collisions), the server queries the current highest `Booking_ID` and simply adds 1. If the table is empty, it starts at 1000.

```js
    await dbRun(`INSERT INTO BOOKING (...) VALUES (?, ?, ?, ?, ?, ?, ?, 'Confirmed')`,
        [Booking_ID, Learner_ID, Listing_ID, Venue_ID, Session_Date, Start_Time, End_Time]);
    res.status(201).json({ message: 'Booking created successfully' });
```
- Executes the `INSERT` with parameterized `?` placeholders — this prevents **SQL Injection** attacks.
- Returns `HTTP 201 Created` with a success message.

---

## 5. Deep Dive — Frontend

### How React and Routing Work

React is a **component-based JavaScript library**. Instead of loading new HTML pages, it renders different *components* based on the URL — this is called a **Single Page Application (SPA)**.

### `App.jsx` — The Router

```jsx
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
```
- Imports `react-router-dom`, the routing library for React.

```jsx
<Router>
  <Navbar />
  <main>
    <Routes>
      <Route path="/"           element={<Navigate to="/dashboard" replace />} />
      <Route path="/dashboard"  element={<Dashboard />} />
      <Route path="/find-tutor" element={<FindTutor />} />
    </Routes>
  </main>
</Router>
```
- `<Router>` wraps the whole app and tracks the current URL.
- `<Navbar />` is always visible — it doesn't change with routing.
- `<Routes>` renders whichever `<Route>` matches the current URL path.
- `path="/"` immediately redirects to `/dashboard` (the default landing page).
- Navigating to `/find-tutor` unmounts `<Dashboard>` and mounts `<FindTutor>` — **no page reload happens**.

---

### `BookingModal.jsx` — State Management & API Communication

#### State Variables

```jsx
const [step, setStep]               = useState(1);           // Which step of the form (1=datetime, 2=venue)
const [date, setDate]               = useState('');           // Selected date string
const [startTime, setStartTime]     = useState('');           // Start time string
const [endTime, setEndTime]         = useState('');           // End time string
const [availableVenues, setAvailableVenues] = useState([]);  // Venue list from API
const [selectedVenue, setSelectedVenue]     = useState('');  // The chosen venue ID
const [loadingVenues, setLoadingVenues]     = useState(false); // Shows spinner
const [bookingStatus, setBookingStatus]     = useState(null);  // 'loading','success','error'
```
- React's `useState` hook gives each piece of UI data its own variable. When state changes, React **automatically re-renders** the affected component.

#### Step 1 — Fetch Available Venues

```jsx
const fetchVenues = async () => {
    setLoadingVenues(true);
    const res = await axios.get(
        `http://localhost:5000/api/venues/available?date=${date}&start=${startTime}&end=${endTime}`
    );
    setAvailableVenues(res.data);  // Updates the venue list → triggers re-render
    setStep(2);                    // Advances to the venue-selection step
};
```
- When the user fills in date/time and clicks "Find Available Venues", this function fires.
- It calls the backend with the chosen time parameters.
- The returned list of conflict-free venues is stored in state and displayed.

#### Step 2 — Confirm Booking

```jsx
const handleBooking = async () => {
    setBookingStatus('loading');
    await axios.post('http://localhost:5000/api/bookings', {
        learnerId:   LEARNER_ID,       // Bob's hardcoded ID = 2 (demo mode)
        listingId:   tutor.Listing_ID, // Passed in from FindTutor as a prop
        venueId:     selectedVenue,    // The venue the user selected
        sessionDate: date,
        startTime:   startTime,
        endTime:     endTime
        // NOTE: No bookingId — the backend generates this safely
    });
    setBookingStatus('success');       // Triggers the success overlay render
    setTimeout(() => {
        onClose();
        window.location.href = '/dashboard'; // Redirect after 1.5s
    }, 1500);
};
```
- Notice `bookingId` is **not** sent. The server generates it from `MAX(Booking_ID) + 1`.
- The `tutor` object is passed as a **prop** from `FindTutor.jsx` — this is React's way of passing data down from a parent component to a child.

---

## 6. The Complete Booking Workflow (Step-by-Step)

This section traces exactly what happens when a user books a session, from button click to database write.

---

### Step 1 — User Clicks "Book Session"

**Location:** `FindTutor.jsx`

```jsx
<button onClick={() => openBooking(tutor)}>Book Session</button>
```

The `openBooking` function runs:
```jsx
const openBooking = (tutor) => {
    setSelectedTutor(tutor);        // Store the tutor object in state
    setBookingModalOpen(true);      // Set flag to render the modal
};
```
React re-renders and the `<BookingModal tutor={selectedTutor} />` appears on screen.

---

### Step 2 — User Selects Date & Time, Clicks "Find Available Venues"

**Location:** `BookingModal.jsx`, Step 1 UI

The user fills in:
- Date: `2026-04-15`
- Start Time: `10:00`
- End Time: `11:00`

Axios fires a GET request:
```
GET http://localhost:5000/api/venues/available?date=2026-04-15&start=10:00&end=11:00
```

---

### Step 3 — Backend Checks for Venue Conflicts

**Location:** `backend/routes/venues.js`

Express receives the request. The handler runs the conflict-detection SQL query:
```sql
SELECT * FROM VENUE V 
WHERE V.Venue_ID NOT IN (
    SELECT B.Venue_ID FROM BOOKING B
    WHERE B.Session_Date = '2026-04-15'
    AND (
        ('10:00' >= B.Start_Time AND '10:00' < B.End_Time) OR
        ('11:00' > B.Start_Time AND '11:00' <= B.End_Time) OR
        ('10:00' <= B.Start_Time AND '11:00' >= B.End_Time)
    )
)
```

SQLite returns a list of venues with no conflicts. Express sends the JSON back:
```json
[
  { "Venue_ID": 1, "Building_Name": "Science Building", "Room_Number": "101A", "Capacity": 30 },
  { "Venue_ID": 2, "Building_Name": "Library", "Room_Number": "Study Room 4", "Capacity": 4 }
]
```

---

### Step 4 — User Selects a Venue and Clicks "Confirm Booking"

**Location:** `BookingModal.jsx`, Step 2 UI

The user clicks a venue card. `setSelectedVenue(v.Venue_ID)` stores `1`.
The user clicks "Confirm Booking". `handleBooking()` runs.

Axios fires a POST request with this JSON payload:
```json
{
  "learnerId":   2,
  "listingId":   1,
  "venueId":     1,
  "sessionDate": "2026-04-15",
  "startTime":   "10:00",
  "endTime":     "11:00"
}
```

---

### Step 5 — Backend Receives the POST, Generates ID, Writes to DB

**Location:** `backend/routes/bookings.js`

```js
// 1. Map camelCase → snake_case
const { learnerId: Learner_ID, listingId: Listing_ID, venueId: Venue_ID,
        sessionDate: Session_Date, startTime: Start_Time, endTime: End_Time } = req.body;

// 2. Validate
if (!Learner_ID || !Listing_ID || !Venue_ID || !Session_Date) { return 400; }

// 3. Generate safe ID
const maxIdResult = await dbAll('SELECT MAX(Booking_ID) as maxId FROM BOOKING');
// If current max is 8888, new Booking_ID = 8889

// 4. INSERT into SQLite
await dbRun(`INSERT INTO BOOKING (Booking_ID, Learner_ID, Listing_ID, Venue_ID,
              Session_Date, Start_Time, End_Time, Status)
              VALUES (8889, 2, 1, 1, '2026-04-15', '10:00', '11:00', 'Confirmed')`);
```

The new row in the `BOOKING` table now looks like:

| Booking_ID | Learner_ID | Listing_ID | Venue_ID | Session_Date | Start_Time | End_Time | Status |
|---|---|---|---|---|---|---|---|
| 8889 | 2 | 1 | 1 | 2026-04-15 | 10:00 | 11:00 | Confirmed |

---

### Step 6 — Success Response Returns to UI

**Location:** `backend/routes/bookings.js` → `BookingModal.jsx`

Backend sends:
```
HTTP 201 Created
{ "message": "Booking created successfully" }
```

`BookingModal.jsx` receives the response in the `await axios.post(...)` call:
```js
setBookingStatus('success'); // Triggers the green ✓ overlay
setTimeout(() => {
    window.location.href = '/dashboard'; // Redirect to dashboard
}, 1500);
```

The Dashboard then fetches:
```
GET http://localhost:5000/api/bookings/user/2
```
And the newly confirmed session appears in Bob's "Your Learning Sessions" list.

---

## Summary

| Concept | Implementation |
|---|---|
| Separation of Concerns | Frontend (React/Vite) and Backend (Express) are completely separated |
| Relational Design | 8 normalized tables with proper foreign key constraints |
| BCNF | Each table stores exactly one entity; no transitive dependencies |
| Conflict Detection | SQL `NOT IN (subquery)` prevents double-booking venues |
| Server-side ID generation | `MAX(Booking_ID) + 1` prevents UNIQUE constraint collisions |
| SQL Injection Prevention | Parameterized `?` placeholders in all queries |
| camelCase ↔ snake_case | Destructuring rename in route handlers maps frontend ↔ DB naming |
| Async/Await | Promise wrappers (`dbRun`, `dbGet`, `dbAll`) on SQLite callbacks |
