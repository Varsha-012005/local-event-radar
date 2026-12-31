cd C:\Users\Varsha\local-event-radar

@'
# Local Event Radar

A full-stack MERN (MongoDB, Express, React, Node.js) web application for discovering, posting, and managing local community events with reliable capacity enforcement.

## Project Description and Features

**Problem:** Small community events (workshops, local meetups, classes) often get lost in social media noise. **Local Event Radar** provides a focused board where organizers can post upcoming events and attendees can RSVP without risk of overbooking or duplicate entries.

**Core Features:**
1. **Post an Event** - Create events with title, future date/time, location, category, capacity, and description.
2. **Browse & Filter Events** - View upcoming events sorted by date; past events are automatically excluded. Filter by category (`workshop`, `meetup`, `class`, `other`).
3. **RSVP with Capacity Enforcement** - Users RSVP via email. Duplicate RSVPs and over-capacity requests are rejected.
4. **Cancel RSVP** - Cancel an existing RSVP, immediately freeing a spot.
5. **Event Detail & Attendee View** - View full event details, remaining spots, and current attendee list.
6. **Delete Event** - Remove an event from the board.

## Technologies Used and Application Architecture

### Stack
- **Frontend:** React.js (Vite), React Router DOM, Axios
- **Backend:** Node.js, Express.js
- **Database:** MongoDB with Mongoose ODM
- **Development Tool:** Code0 (CodeZero AI IDE) VS Code Extension

### Folder Structure
```text
local-event-radar/
├── client/                     # React Frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── EventCard.jsx
│   │   │   └── FilterBar.jsx
│   │   ├── pages/
│   │   │   ├── EventList.jsx
│   │   │   ├── CreateEvent.jsx
│   │   │   └── EventDetail.jsx
│   │   ├── api.js              # Axios API layer
│   │   ├── App.jsx             # Routing
│   │   └── main.jsx            # Entry point
│   ├── index.html
│   └── vite.config.js          # Dev proxy to backend
├── server/                     # Express Backend
│   ├── controllers/
│   │   └── eventController.js  # Business logic & RSVP rules
│   ├── middleware/
│   │   └── errorHandler.js     # Centralized JSON error handler
│   ├── models/
│   │   └── Event.js            # Mongoose schema & validations
│   ├── routes/
│   │   └── events.js           # REST API routes
│   ├── .env.example
│   └── app.js                  # Server entry point
├── screenshots/                # UI evidence
├── code0-notes.md              # Detailed Code0 usage log
└── README.md

Data Model (Event)
title: String (required, min length 3)

date: Date (required; custom validator: must be strictly in the future)

location: String (required)

category: String (enum: workshop, meetup, class, other)

capacity: Number (required, min 1)

description: String

attendees: Array of Strings (emails)

timestamps: true

REST API Endpoints
Method	Endpoint	Description
GET	/api/events	List upcoming events (optional ?category=)
GET	/api/events/:id	Get single event details & attendees
POST	/api/events	Create a new event (validated)
POST	/api/events/:id/rsvp	RSVP an email (checks capacity, duplicates, past date)
DELETE	/api/events/:id/rsvp	Cancel RSVP for an email
DELETE	/api/events/:id	Delete an event
Installation and Execution Instructions
Prerequisites
Node.js (v18 or higher)

MongoDB running locally (mongodb://127.0.0.1:27017) or a MongoDB Atlas URI

VS Code (with Code0 extension installed for assessment context)

1. Clone the Repository
bash
git clone https://github.com/YOUR_USERNAME/local-event-radar.git
cd local-event-radar
2. Backend Setup
bash
cd server
npm install
Create .env in server/ (copy from .env.example):

env
MONGO_URI=mongodb://127.0.0.1:27017/eventradar
PORT=5000
Start the backend:

bash
npm run dev
Backend runs at: http://localhost:5000

3. Frontend Setup
Open a second terminal:

bash
cd client
npm install
npm run dev
Frontend runs at: http://localhost:5173

Screenshots
Event List & Category Filter
https://screenshots/event-list.png

Create Event Form
https://screenshots/create-event.png

Event Detail & RSVP Management
https://screenshots/event-detail.png

Capacity Enforced (Event Full Error)
https://screenshots/event-full.png

Testing and Known Limitations
Tested Workflows (Verified via curl.exe and Browser UI)
✅ Create Event: Valid payload creates event and returns HTTP 201.

✅ Past Date Validation: Sending date 2020-01-01 returns HTTP 400: "Event validation failed: date: Event date must be in the future".

✅ Missing Required Field: Omitting title returns HTTP 400: "Event validation failed: title: Path 'title' is required.".

✅ RSVP Success: Valid email adds to attendees array.

✅ Duplicate RSVP Prevention: Same email twice returns HTTP 409: {"message":"Already RSVPd"}.

✅ Capacity Limit: 3rd RSVP on capacity-2 event returns HTTP 409: {"message":"Event is full"}.

✅ Cancel RSVP: Removes attendee and frees slot; subsequent RSVP succeeds.

✅ Invalid ObjectId: /api/events/not-an-id returns HTTP 400: {"message":"Invalid ID"}.

✅ Past Event Exclusion: GET /api/events filters out events where date <= now.

✅ Delete Event: Removes event and returns {"message":"Event deleted"}.

Known Limitations
No User Authentication: Attendees are identified solely by email input; no JWT/session login is implemented.

Concurrency Race Condition: The RSVP controller uses a read-check-save pattern. Under simultaneous concurrent requests, two users could pass the capacity check before saving. An atomic findOneAndUpdate fix with $expr: { $lt: [{ $size: "$attendees" }, "$capacity"] } is documented in the Code0 notes.

Capacity NaN Edge Case: Mongoose min: 1 does not reject NaN (comparisons with NaN are always false). Adding v => Number.isFinite(v) && v >= 1 is recommended.

No Pagination: GET /api/events returns all upcoming events; pagination would be needed at scale.

No Duplicate Event Uniqueness: Two events with identical title, date, and location can be created.

Code0 Usage Experience
The following 5 activities document how the Code0 (CodeZero AI IDE) VS Code extension was used during development: what was asked, what Code0 returned, what was independently verified, and the final outcome.

Activity 1: Event Model Validation Review (server/models/Event.js)
What I asked Code0: "Review server/models/Event.js. Are all validations correct for an event that must have a future date and capacity >= 1? List any missing or weak validations."

What Code0 returned: Confirmed future date (v > new Date()) and capacity (min: 1, required) are correct. Identified weaknesses: capacity: NaN can slip past Mongoose min: 1 (needs isFinite check); no uniqueness constraint for duplicate events; no validation on attendees array; location/description have no content requirements beyond presence.

What I independently verified: Opened server/models/Event.js and confirmed date.validate.validator and capacity.min. Tested via curl.exe: past date rejected with "Event date must be in the future"; missing title rejected with "Path 'title' is required.". Also verified Code0 accurately reported missing files when pointed at the wrong repository rather than hallucinating.

Final outcome: Required validations confirmed working. Weaknesses identified by Code0 documented as future improvements.

Activity 2: RSVP Capacity Enforcement & Race Condition (server/controllers/eventController.js)
What I asked Code0: "Explain how the rsvpEvent function in controllers/eventController.js prevents overbooking. Is there a race condition if two users RSVP at the same time? What would you change to make it atomic?"

What Code0 returned: Confirmed the read -> check (attendees.length >= capacity) -> push -> save sequence has a race condition where concurrent requests can both pass the check. Suggested atomic fix using Event.findOneAndUpdate with filter { _id, date: { $gt: new Date() }, attendees: { $ne: email }, $expr: { $lt: [{ $size: '$attendees' }, '$capacity'] } } and update { $addToSet: { attendees: email } }.

What I independently verified: Tested sequentially on capacity 2: 1st RSVP succeeded, duplicate returned "Already RSVPd" (409), 2nd succeeded, 3rd returned "Event is full" (409). Cancelled 1st RSVP and verified 3rd could then RSVP. Confirmed current controller code uses read-then-save.

Final outcome: Sequential capacity and duplicate rules work. Race condition documented as known limitation with atomic fix ready.

Activity 3: Debugging PowerShell JSON Quoting with curl.exe
What I asked Code0: "In PowerShell, why does curl.exe ... -d '{"email":"a@test.com"}' fail with 'Expected property name or '}' in JSON at position 1'? And why does --data-binary '@rsvp_a.json' work instead?"

What Code0 returned: Explained PowerShell argument parsing mangles embedded double quotes in inline JSON before curl.exe receives them, causing malformed JSON at position 1. --data-binary @file.json reads raw file bytes untouched, bypassing shell quoting completely.

What I independently verified: Reproduced inline failure. Created rsvp_a.json via Set-Content -Encoding UTF8, verified with Get-Content, ran curl.exe ... --data-binary "@rsvp_a.json" and confirmed RSVP succeeded.

Final outcome: File-based payloads (--data-binary "@file.json") work reliably in PowerShell; all POST/RSVP tests passed.

Activity 4: Error Handler Consistency Review (server/middleware/errorHandler.js)
What I asked Code0: "Review middleware/errorHandler.js. Do all error responses return consistent JSON? What error types are handled and what is missing?"

What Code0 returned: Confirmed all responses use { message: string } shape. Handles ValidationError (400), CastError (400 "Invalid ID"), others (500). Identified missing: no logging/stack trace for 500s; ignores custom err.status/err.statusCode (e.g., 409); no handler for duplicate key (err.code === 11000), JSON SyntaxError, auth errors; no guard against ERR_HTTP_HEADERS_SENT.

What I independently verified: Triggered ValidationError (missing title -> 400 JSON) and CastError (invalid ID -> {"message":"Invalid ID"}). Inspected errorHandler.js to confirm both branches.

Final outcome: Consistent JSON error envelope confirmed for handled errors; missing cases documented as future improvements.

Activity 5: Understanding Mongoose CastError vs ValidationError
What I asked Code0: "Explain the difference between Mongoose CastError and ValidationError with examples. Which one is thrown for an invalid ObjectId and which for a missing required field?"

What Code0 returned: CastError occurs when a value cannot be cast to the schema type (e.g., invalid ObjectId in findById('not-an-id')). ValidationError occurs when a value has the right type but fails schema rules (e.g., missing required field). On query paths CastError escapes directly; on .save() a failed cast is wrapped in ValidationError.

What I independently verified: Sent GET /api/events/not-an-id -> {"message":"Invalid ID"} (CastError). Sent POST /api/events without title -> "Path 'title' is required." (ValidationError). Confirmed errorHandler.js checks both err.name === 'ValidationError' and err.name === 'CastError'.

Final outcome: Both error types correctly distinguished and handled by backend.

Author
Varsha
Technical Assessment Submission - Frigga Cloud Labs
Date: January 2027
'@ | Set-Content -Path README.md -Encoding UTF8

Write-Host "README.md created successfully!"

text

---

### Then do the final Git push in one block

```powershell
cd C:\Users\Varsha\local-event-radar

# Make sure .env is not tracked
git rm --cached server\.env -f 2>$null

# Stage everything
git add .

# Single commit
git commit -m "Complete Local Event Radar MERN assessment: backend, frontend, screenshots, README, Code0 notes"

# Set branch and push (replace YOUR_USERNAME and repo URL if needed)
git branch -M main
git push -u origin main