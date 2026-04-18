<div align="center">
  <div style="background: #2563EB; width: 60px; height: 60px; border-radius: 12px; display: inline-flex; align-items: center; justify-content: center; font-size: 28px; color: white; margin-bottom: 16px;">✧</div>
  <h1 align="center">Runway Copilot</h1>
  <p align="center">
    <strong>The Autonomous AI Inbox Manager for Student Opportunities</strong>
  </p>
  <p align="center">
    Built for <b>SOFTEC 2026</b> · Powered by DeepSeek V3 & Qwen 2.5-72B
  </p>
</div>

<br />

## 🌟 The Problem
University students in Pakistan handle chaotic inboxes filled with dense, unstructured emails about scholarships, fellowships, and internships. Critical deadlines are missed, eligibility criteria are misunderstood, and communicating these complex opportunities to parents often creates friction due to language barriers.

## 🚀 Our Solution
**Runway Copilot** is a local, privacy-first AI engine that acts as an intelligent layer over your inbox. It autonomously ingests your emails, extracts rigid data points using LLMs, calculates your "runway" before a deadline hits, and provides a localized Urdu summary for parents.

### 🔥 Key Innovations & Moats

#### 1. Zero-Auth Gmail Ingestion (Chrome Extension)
Instead of forcing users onto complex Google OAuth flows or requiring production developer keys to read their Gmail, we built a standalone **DOM-Scraping Chrome Extension**. 
- It acts as a hyper-fast "Clipper". You open a Gmail thread, click the extension, and the script reliably extracts the sender, subject, and body from Gmail's hidden `.a3s` and `h2.hP` classes.
- It pushes the data directly into the local FastAPI backend bypassing CORS, ensuring 100% privacy and zero setup friction.

#### 2. DeepSeek V3 Triaging Engine
Our FastAPI backend uses Pydantic schema enforcement to force DeepSeek V3 to extract unstructured email text into structured data. It scores every email on a 0-100 scale based on:
- **Runway Math**: Offline Semantic calculations (MiniLM) to figure out if you actually have enough time to apply.
- **Trust Checks**: Heuristics to catch lookalike scams (e.g., `.org` vs `.info`), placing them on the `Suspicious` rail.

#### 3. "The Abba Brief" (Qwen 2.5-72B)
To solve the parent-student communication gap, we integrated **Qwen 2.5-72B**. With a single click, it translates complex corporate internship emails into a localized, respectful Urdu summary ("The Abba Brief") read right-to-left, making family discussions over dinner seamless.

#### 4. Context-Aware Student Chatbot
Embedded directly into the Next.js results page, our chatbot is fully context-aware. It knows your exact profile (CGPA, degree, semester) and knows exactly which email opportunity you are looking at. You can ask *"Am I eligible for this?"*, and it answers based on both you and the email text.

---

## 🛠 Tech Stack

- **Frontend**: Next.js 14, React, Tailwind CSS (Glassmorphism & Localized State Persistence)
- **Backend**: FastAPI (Python), Pydantic
- **AI/LLMs**: DeepSeek V3 (Data Extraction), Qwen 2.5-72B (Urdu Localization), `sentence-transformers` (Offline ML).
- **Ingestion**: Native Chrome Extension (Manifest V3)

---

## 💻 How to Run Locally

Because Runway Copilot is built for maximum privacy, everything runs on `localhost`.

### 1. Start the Backend (FastAPI)
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### 2. Start the Frontend (Next.js)
```bash
cd frontend
npm install
npm run dev
# App runs on http://localhost:3000
```

### 3. Load the Chrome Extension (Zero-Auth Sync)
1. Open Google Chrome and navigate to `chrome://extensions`.
2. Toggle **Developer mode** ON (top right corner).
3. Click **Load unpacked** and select the `/extension` folder in this repository.
4. Go to Gmail, open any scholarship email, and click the Runway Copilot extension to push it to your local dashboard!

---
<div align="center">
  <i>"Don't miss the runway. Let AI organize your future."</i>
</div>
