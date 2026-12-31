# Code0 Usage Experience — Local Event Radar

This document records 5 development activities where the Code0 (CodeZero AI IDE) extension was used.

## Activity 1: Event Model Validation Review (`server/models/Event.js`)
- **What I asked Code0:** "Review server/models/Event.js. Are all validations correct for an event that must have a future date and capacity >= 1?" and "List any missing or weak validations."
- **What Code0 returned:** Confirmed future date (`v > new Date()`) and capacity >= 1 (`min: 1`) are correct. Identified weaknesses: capacity `NaN` can slip past Mongoose `min: 1` (needs `isFinite` or type check); no uniqueness constraint for duplicate events; no validation on attendees; location/description have no content checks.
- **What I independently verified:** Opened `server/models/Event.js` to confirm validators. Tested via `curl.exe`: past date returned `"Event date must be in the future"`; missing title returned `"Path 'title' is required."`
- **Final outcome:** Required validations confirmed. Weaknesses documented as future improvements.

## Activity 2: RSVP Capacity & Race Condition (`server/controllers/eventController.js`)
- **What I asked Code0:** "Explain how the rsvpEvent function in controllers/eventController.js prevents overbooking. Is there a race condition if two users RSVP at the same time? What would you change to make it atomic?"
- **What Code0 returned:** Confirmed the current read → check (`attendees.length >= capacity`) → push → save sequence has a race condition where concurrent requests can both pass the check and overbook. Suggested making it atomic with `findOneAndUpdate` using `$expr: { $lt: [{ $size: '$attendees' }, '$capacity'] }`, `attendees: { $ne: email }`, and `$addToSet`.
- **What I independently verified:** Tested sequentially on `capacity: 2` — first RSVP succeeded, duplicate returned `"Already RSVPd"`, second succeeded, third returned `"Event is full"`. Cancelled first RSVP and confirmed a new user could then RSVP. Confirmed current code is read-then-save (not atomic).
- **Final outcome:** Sequential capacity and duplicate checks work. Race condition documented as a known limitation with the atomic fix ready.

## Activity 3: PowerShell JSON Quoting Debugging (`curl.exe`)
- **What I asked Code0:** "In PowerShell, why does `-d '{"email":"a@test.com"}'` fail with 'Expected property name or '}' in JSON at position 1'? And why does `--data-binary '@rsvp_a.json'` work?"
- **What Code0 returned:** Explained PowerShell's argument parsing mangles embedded double quotes in inline JSON before `curl.exe` receives them, sending malformed JSON at position 1. `--data-binary @file.json` sends raw file bytes untouched, bypassing PowerShell quoting entirely.
- **What I independently verified:** Reproduced the inline failure. Created `rsvp_a.json`, verified contents with `Get-Content`, ran `curl.exe ... --data-binary "@rsvp_a.json"` and confirmed RSVP succeeded.
- **Final outcome:** File-based payloads (`--data-binary "@file.json"`) work reliably in PowerShell; all POST/RSVP tests passed.

## Activity 4: Error Handler Consistency Review (`server/middleware/errorHandler.js`)
- **What I asked Code0:** "Review middleware/errorHandler.js. Do all error responses return consistent JSON? What error types are handled and what is missing?"
- **What Code0 returned:** Confirmed all responses use `{ message: string }` shape. Handles `ValidationError` (400), `CastError` (400 "Invalid ID"), others (500). Identified missing: no error logging/stack trace for 500s; ignores custom `err.status`/`err.statusCode` (e.g., 409); no handling for duplicate key (`code === 11000`), JSON `SyntaxError`, auth errors; no guard against `ERR_HTTP_HEADERS_SENT`.
- **What I independently verified:** Triggered `ValidationError` (missing title → 400 JSON) and `CastError` (invalid ID → `{"message":"Invalid ID"}`). Inspected `errorHandler.js` to confirm branches.
- **Final outcome:** Consistent JSON confirmed for handled errors; missing cases documented as future improvements.

## Activity 5: Mongoose `CastError` vs `ValidationError`
- **What I asked Code0:** "Explain the difference between Mongoose CastError and ValidationError with examples. Which one is thrown for an invalid ObjectId and which for a missing required field?"
- **What Code0 returned:** `CastError` = value cannot be cast to schema type (e.g., invalid ObjectId in `findById('not-an-id')`). `ValidationError` = right type but fails schema rules (e.g., missing required field). On query paths CastError escapes directly; on `.save()` a failed cast is wrapped in `ValidationError`.
- **What I independently verified:** Sent `GET /api/events/not-an-id` → `{"message":"Invalid ID"}` (CastError). Sent `POST` without `title` → `"Path 'title' is required."` (ValidationError). Confirmed `errorHandler.js` checks both `err.name === 'ValidationError'` and `err.name === 'CastError'`.
- **Final outcome:** Both error types correctly distinguished and handled.