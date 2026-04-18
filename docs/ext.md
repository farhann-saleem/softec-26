# Runway Copilot Chrome Extension — Final Hackathon Scope

This document captures the narrowed extension plan for the last-mile hackathon demo.

The extension is **not** a replacement for the main web app. The web app remains the place where we manage `5-13` emails and run the broader demo flow.

The extension exists for one job only:

**Take the currently open Gmail email and send it into Runway Copilot with a source name.**

That gives us a strong "zero-auth import" moment without risking a large rewrite.

---

## Core Decision

We are **cutting** the earlier idea of turning the whole product into an extension popup analyzer.

Instead, the final extension flow is:

1. User opens a Gmail email.
2. User clicks the Chrome extension.
3. Extension scrapes the currently open email from the active tab.
4. Extension attaches a short source label such as `Hamza Gmail`.
5. Extension sends the scraped email to our local Runway Copilot system.
6. The email appears in the website's scanned inbox/data manager.

This is the fastest, safest, and most demo-friendly architecture.

---

## What The Extension Does

- Reads the active Gmail email
- Extracts `subject`, `sender`, `received_at`, and `body`
- Adds a human-readable `source_name`
- Sends the result to our local app/backend
- Shows success or failure feedback

---

## What The Extension Does Not Do

To avoid breaking the demo in the last 30 minutes, we explicitly cut:

- Full Gmail inbox sync
- Multi-email scrape from Gmail
- Batch import from Gmail threads
- Stored history
- Saved sessions / persistence
- Profile editing inside the extension
- Chatbot inside the extension
- Full results UI inside the popup

The website already handles the heavy product flow. The extension should stay thin.

---

## Why This Approach Wins

### Zero Auth / Zero Friction
- No Google OAuth
- No Gmail API setup
- No external infrastructure

### Reuses Existing Product
- Main website still owns inbox management and analysis
- Backend stays local at `http://localhost:8000`
- We avoid duplicating the analysis UI in the extension

### Strong Demo Moment
- Open Gmail
- Click extension
- Send email into Runway Copilot
- Show that it appears in the app

That feels magical and is much lower risk than building a second full client.

---

## Phase 1: Extension Architecture & Permissions

The extension should be Manifest V3 and intentionally minimal.

**Required pieces:**
- `manifest.json`
- `popup.html`
- `popup.js`

**Permissions:**
- `"activeTab"` to access the current Gmail tab
- `"scripting"` to run scraping logic in the page

**Host permissions:**
- `"http://127.0.0.1:8000/*"`
- `"http://localhost:8000/*"`

These let the extension talk to the local FastAPI backend without CORS problems.

---

## Phase 2: Gmail DOM Scraping Strategy

We only scrape the **currently open email**, not the entire inbox.

### Target fields
1. **Subject**
   - `document.querySelector('h2.hP')`
2. **Sender**
   - `document.querySelector('span[email]')`
   - Read the `email` attribute
3. **Received time**
   - Fast fallback: `new Date().toISOString()`
4. **Body**
   - Read visible Gmail body blocks from `.a3s`
   - Prefer the latest visible content or concatenate visible blocks

This is hackathon-grade DOM scraping, not production scraping. That is acceptable for the demo.

---

## Phase 3: Payload Shape

The extension should package the scraped Gmail email into the schema already expected by Runway Copilot.

### Target payload
```json
{
  "source_name": "Hamza Gmail",
  "email": {
    "id": "gmail-scraped-1234",
    "subject": "[Extracted Subject]",
    "sender": "[Extracted Sender]",
    "received_at": "[ISO Date]",
    "body": "[Extracted Body]"
  }
}
```

`source_name` is required for the demo because the imported email should be clearly labeled when it lands in the website.

---

## Phase 4: Delivery Strategy

The extension should send the scraped email into the existing product, not analyze it entirely inside the popup.

### Preferred architecture
`Chrome Extension -> Local Backend -> Website Inbox`

This is the cleanest path for the time remaining.

### FastAPI requirement
We should support a lightweight import endpoint such as:

`POST /import_email`

Example request body:
```json
{
  "source_name": "Hamza Gmail",
  "email": {
    "id": "gmail-scraped-1234",
    "subject": "HEC Scholarship 2026",
    "sender": "info@hec.gov.pk",
    "received_at": "2026-04-18T08:00:00Z",
    "body": "..."
  }
}
```

The backend can then make that import available to the web app inbox/data manager.

If a persistent backend import store is too much for the remaining time, the acceptable fallback is:

`Extension -> Website local state import`

But backend import is still the cleaner demo story.

---

## Phase 5: Popup UI Scope

The popup should be intentionally tiny.

It only needs:

1. **Header**
   - `Runway Copilot`
2. **Source Name Input**
   - Pre-filled with something like `Hamza Gmail`
3. **Primary Button**
   - `Send To Runway Copilot`
4. **Loading State**
   - Show while scraping/sending
5. **Result State**
   - `Imported successfully`
   - or `Ensure FastAPI is running on port 8000`

That is enough.

We are **not** building:
- score rendering
- rank rail rendering
- abba brief inside popup
- chat inside popup

Those belong to the website.

---

## Error Handling

The popup must handle the following cleanly:

- Gmail tab not open
- No open email selected in Gmail
- Failed DOM scrape
- FastAPI not running
- Import request failed

Presenter-facing error copy should be simple:

- `Open a Gmail email first.`
- `Could not read this Gmail message.`
- `Ensure FastAPI is running on port 8000.`

---

## Final Review Check

- [ ] Turn ON Developer Mode in `chrome://extensions`
- [ ] Load the `extension/` folder as unpacked
- [ ] Ensure FastAPI is running
- [ ] Ensure website frontend is running
- [ ] Open a Gmail scholarship/internship email
- [ ] Click extension
- [ ] Enter or confirm source name
- [ ] Click `Send To Runway Copilot`
- [ ] Confirm the email appears in the website inbox/data manager
