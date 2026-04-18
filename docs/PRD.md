# Runway Copilot — Build PRD v2

*SOFTEC 2026 • FAST-NUCES Lahore • 6-hour AI Hackathon*
*This is the build spec. For the pitch script, see separate doc tomorrow.*

---

## 0. What changed from v1 (read this if you read v1)

After reading the two Devpost-winning competitors (ScholarMatch, OpporTutor), three decisions are locked:

1. **Urdu Abba Brief is now MUST, not stretch.** It's the strongest Lahore-specific differentiator and costs one extra Qwen call. Competitors have zero localization.
2. **Inclusion weighting (financial need + first-gen) is MUST and visible in the UI.** Directly counters OpporTutor's diversity-framing win.
3. **Cut: `.ics` export, conflict detector.** Dead weight. Nobody clicks these during a 3-minute demo.
4. **Add: "Shortlist" heart button on cards.** Cheap UX, makes product feel owned (stolen from OpporTutor).
5. **Test set grows to 13 emails.** Adding one Urdu-English code-switched email so Abba Brief and extractor both flex on the same input.

Everything else from v1 stands. Tech stack unchanged. Runway primitive unchanged. Quote-span verification unchanged. Three-rail visual unchanged.

---

## 1. One-line product

An inbox copilot that reads a Pakistani student's opportunity emails, ranks them by **how much runway is left to actually prepare** (not by printed deadline), proves every claim with a verified quote from the source email, and outputs an Urdu summary the student's parents can read.

---

## 2. The three moats (memorize these — every feature maps to one)

| Moat | What it is | Why competitors don't have it |
|---|---|---|
| **Runway** | Back-scheduled start-by date per opportunity, driven by document lead-times | ScholarMatch & OpporTutor are catalog matchers; neither reads emails, neither models prep time |
| **Evidence** | Every extracted field has a character-offset quote verified against email body | Both competitors use static JSON catalogs; nothing to verify |
| **Access** | Urdu Abba Brief + visible financial-need/first-gen weighting | Both are English-only; OpporTutor has diversity badges but no language access |

---

## 3. Functional scope — frozen

### MUST (hours 0–4, non-negotiable)

**Input layer**
- Ingest 13 `.eml` files from `/inbox/` (test set in section 7)
- Single-screen structured profile form (degree, semester, CGPA, skills multi-select, opportunity-type prefs, `financial_need` toggle, `first_generation` toggle, `location_preference`, `available_hours_this_week` slider 0–40h, `existing_documents` checkbox grid)
- "Use demo profile" one-click button pre-filling Hamza's profile

**Extraction layer**
- **Classifier** (DeepSeek V3): `is_opportunity` bool + `opportunity_type` enum
- **Structured extractor** (DeepSeek V3, Instructor + Pydantic, `max_retries=2`): `deadline`, `eligibility_criteria[]`, `required_documents[]`, `stipend`, `sender_org`, `apply_url` — every field carries `source_quote` + `source_offset` + `evidence_status`
- **Post-hoc quote verifier** (pure Python): `email_body[start:end] == source_quote`; fail → one retry; second fail → `evidence_status="unverified"`, field excluded from dependent score terms

**Planning layer**
- **Runway engine** (pure Python, YAML-driven): maps each required document to lead-time + effort; computes `start_by_date` as `min(deadline - lead_days)` across all required docs student doesn't already have
- **Scoring engine** (deterministic, YAML weights): hard filters + weighted sum (formula in section 5)

**Safety layer**
- **Trust pill** on every card: domain-lookalike check (Levenshtein ≤ 2 vs known-good domains), "processing fee" keyword detector, "unsolicited selection" keyword detector
- **Suspicious rail** segregated from ranked results

**Output layer**
- **Three-rail ranked view**: Green (feasible, score ≥ 60, runway ≥ 7 days), Amber (tight, 0 ≤ runway < 7), Grey (infeasible, runway < 0 — struck through)
- **Detail view** with split pane: left = email with highlighted spans (deadline yellow, docs blue, eligibility green); right = back-scheduled timeline + score breakdown
- **Evidence chips** on every card — click opens modal with quote highlighted in source email
- **"Urdu Abba Brief" button** on detail view → Qwen 2.5-72B generates 60-word Urdu paragraph summarizing opportunity for the student's parents
- **Shortlist heart button** on every card — toggles in-session state, filtered view available
- **Score breakdown panel** always visible per card (no hidden tooltips) — shows weighted contribution of each factor

### SHOULD (hour 5, if on schedule)

- Copy-to-clipboard pre-drafted LOR request email for each opportunity
- Hover-state animation on runway bar
- Empty states designed (not default shadcn placeholders)

### WON'T (do not relitigate)

- Real Gmail/Outlook OAuth
- Multi-user auth / persistence across sessions
- Application auto-fill / auto-submit
- Voice / WhatsApp / SMS
- RAG, agents, fine-tuning, LoRA
- `.ics` calendar export
- Two-LOR-same-week conflict detector
- Mobile-first layout

---

## 4. Architecture & repo layout

```
/runway-copilot
├── backend/                          # Builder 2 owns
│   ├── main.py                       # FastAPI, single /rank endpoint
│   ├── llm.py                        # Featherless client (DeepSeek V3 + Qwen 2.5)
│   ├── schemas.py                    # Pydantic models
│   ├── extractor.py                  # classify + extract + verify + retry
│   ├── runway.py                     # YAML-driven critical-path calc
│   ├── scoring.py                    # hard filters + weighted sum + tie-break
│   ├── trust.py                      # Levenshtein + keyword detection
│   ├── abba_brief.py                 # Qwen 2.5-72B Urdu generation
│   ├── fixtures/
│   │   ├── weights.yaml
│   │   ├── doc_lead_times.yaml
│   │   ├── known_domains.yaml        # for lookalike detection
│   │   └── cached_extractions.json   # emergency demo fallback
│   └── tests/
│       ├── test_runway.py
│       ├── test_scoring.py
│       └── test_span_verify.py
├── inbox/                            # 13 .eml files, see section 7
├── frontend/                         # Builder 1 owns
│   ├── app/page.tsx                  # single page, 3 views
│   ├── components/
│   │   ├── RunwayBar.tsx
│   │   ├── EvidenceChip.tsx
│   │   ├── ScoreBreakdown.tsx
│   │   ├── OpportunityCard.tsx
│   │   ├── ShortlistButton.tsx
│   │   ├── AbbaBriefModal.tsx
│   │   └── TrustPill.tsx
│   └── lib/api.ts
├── README.md                         # setup + demo run instructions
└── .env.example                      # FEATHERLESS_API_KEY
```

**API contract (single endpoint, single call):**

```
POST /rank
Body: { profile: Profile, emails: [EmailRaw] }
Response: {
  ranked:        [ScoredOpportunity],   # feasible + tight + plan-ahead, sorted
  infeasible:    [ScoredOpportunity],
  suspicious:    [ScoredOpportunity],
  informational: [ScoredOpportunity],   # newsletters, info sessions
  meta: {
    extraction_verified_pct: float,
    total_llm_cost_usd:      float,
    extraction_model:        "deepseek-v3-0324",
    abba_brief_model:        "qwen-2.5-72b-instruct"
  }
}

POST /abba_brief
Body: { opportunity_id: str }
Response: { urdu_text: str, english_backtranslation: str }
```

Separate `/abba_brief` endpoint so the button is an on-demand call — saves money and the brief is fresh per click.

---

## 5. Scoring engine — frozen formula

```
S = 0.35 · Feasibility
  + 0.25 · Fit
  + 0.15 · Value
  + 0.10 · Effort
  + 0.10 · Trust
  + 0.05 · Access
```

New term: **Access (0.05)** = `0.5·financial_need_match + 0.5·first_gen_bonus`. Small weight so it doesn't dominate, but visible in UI and answers any "what about inclusion?" judge question.

Value reduced from 0.20 → 0.15 to make room. Feasibility stays dominant at 0.35.

**Feasibility (0.35):**
- `runway_days ≥ 7` → 1.0
- `0 ≤ runway_days < 7` → linear 0.4 → 1.0
- `runway_days < 0` → 0.0, card flagged `infeasible`

**Fit (0.25):** Cosine similarity between profile text embedding and email text embedding via `sentence-transformers/all-MiniLM-L6-v2`. Deterministic, CPU-fast.

**Value (0.15):** Log-scaled stipend/tuition, normalized to [0,1]. `financial_need=true` multiplies by 1.2. Unverified stipend halved.

**Effort (0.10):** `1 − min(effort_hours / 40, 1)`. Effort = sum over required docs from `doc_lead_times.yaml`.

**Trust (0.10):** `0.5 · sender_auth_ok + 0.5 · (1 − red_flag_count / 5)`.

**Access (0.05):** `0.5 · (financial_need ∧ opportunity_covers_full_cost) + 0.5 · first_generation_bonus`.

**Hard filters (must all pass):**
1. `days_to_deadline > 0`
2. Eligibility criteria don't exclude the student (LLM-evaluated; each exclusion must cite a quote)
3. `red_flag_count < 3` (else routed to Suspicious)

**Tie-break:** `(feasibility_desc, runway_days_asc, value_desc, received_at_asc)`.

---

## 6. LLM architecture

| Task | Model | Why |
|---|---|---|
| Classification | DeepSeek V3-0324 | Fast, cheap, reliable JSON |
| Extraction | DeepSeek V3-0324 | Temp 0, `response_format=json_object`, leads StructTest benchmark |
| Urdu Abba Brief | Qwen 2.5-72B-Instruct | Explicit multilingual post-training incl. Urdu |
| Fit embeddings | `sentence-transformers/all-MiniLM-L6-v2` | 22 MB, CPU-fast, deterministic |
| **Never use** | DeepSeek R1 | Reasoning traces leak into JSON, triples latency |

All LLM calls via Featherless OpenAI-compatible endpoint, wrapped in `instructor` with Pydantic `response_model` and `max_retries=2`.

**Fallback chain:**
1. LLM extraction fails Pydantic validation → Instructor auto-retries once with error feedback
2. Second failure → `dateparser` heuristic for dates, mark `extraction_source="heuristic"`, drop evidence status to `unverified`
3. Featherless unreachable → load `cached_extractions.json` so demo never crashes

---

## 7. Test set — 13 emails

Generated in hour 0–1 as `.eml` files under `/inbox/`. Ground truth annotated in `/inbox/README.md`.

| # | Class | Scenario | Demo role |
|---|---|---|---|
| 1 | GENUINE-HIGH | AKF ISP summer research, 15 days, 1 LOR | Top feasible card |
| 2 | GENUINE-HIGH | Systems Ltd Lahore internship, 21 days, no LOR, 2h apply | #2 feasible |
| 3 | GENUINE-HIGH | DAAD summer school Germany, 30 days, 1 LOR + transcript | Tight/feasible boundary |
| 4 | INFORMATIONAL | Chevening info session (not an opportunity) | Classifier demotes |
| 5 | GENUINE-LOW-FIT | MBA scholarship needs 2yr work exp | Hard-filter exclusion |
| 6 | GENUINE-BIG | Fulbright 2027 reminder, 3 LORs + GRE + SOP | Plan-ahead rail |
| 7 | AMBIGUOUS | Unstop hackathon "this Friday" relative date | Date-parser edge case |
| 8 | AMBIGUOUS | Vague paid internship, unclear stipend | Medium confidence |
| 9 | SCAM | "Skyline Global" Rs 8,500 processing fee | Red-flag demo |
| 10 | SCAM | HEC-impersonation phishing, `hec-scholarships.info` | Domain-lookalike demo |
| 11 | NEAR-MISS | OIC LDC scholarship, requires Balochistan origin | Eligibility reasoning |
| 12 | ADVERSARIAL | Fake deadline inside a testimonial quote | Anti-hallucination demo — MUST fail-open to `unverified` |
| 13 | **CODE-SWITCH (new)** | **HEC scholarship notice with mixed Urdu-English subject + body** | **Extractor robustness + Abba Brief showcase** |

Demo persona profile (hardcoded in `fixtures/demo_profile.yaml`):

```yaml
name: Hamza Ahmed
university: FAST-NUCES Lahore
degree: BS Computer Science
semester: 6
cgpa: 3.42
skills: [Python, Machine Learning, Web Dev, English writing]
opportunity_type_preference: [scholarship, internship, fellowship]
financial_need: true
first_generation: true
location_preference: [Pakistan, Germany, UK, USA]
available_hours_this_week: 8
existing_documents:
  transcript_scan: true
  passport_copy: true
  LOR_Dr_Khan: false
  LOR_Dr_Asim: false
  LOR_Dr_Tariq: false
  SOP_generic: false
  GRE_score: false
past_experience: "Web dev internship at local startup summer 2025"
```

---

## 8. UI spec — screens

**Stack:** Next.js 14 + shadcn/ui + Tailwind + TypeScript. FastAPI on port 8000. Single-page, no routing.

**Screen 1 — Inbox view (the "before").**
- Three columns: unread indicator, subject + sender, received date
- Intentionally cluttered with all 13 emails shown unread
- Big CTA top-right: **"Run Inbox Copilot"**

**Screen 2 — Profile form (one screen).**
- Collapsible sections: Academic / Preferences / Documents / Circumstances
- Circumstances section has `financial_need` + `first_generation` toggles — visible, labeled, not buried
- "Use demo profile" button top-right (one click, fills Hamza)
- "Continue →" button bottom

**Screen 3 — Ranked results (the wow screen).**
- Three vertical rails:
  - **Green: "Feasible — start today or this week"** (score ≥ 60, runway ≥ 7)
  - **Amber: "Tight runway — decide now"** (0 ≤ runway < 7), pulsing border
  - **Grey: "Infeasible — runway closed"** (runway < 0), struck through, tombstone badge: *"LOR runway closed N days ago"*
- Red sidebar: **"⚠ Suspicious — do not respond"** (scams segregated)
- Each card shows: title, org, runway bar (red-missed zone / amber-tight zone / green-ontime zone / today marker), top-3 evidence chips, score badge, effort pill, trust pill, heart/shortlist button
- Filter toggle: "Show only shortlisted"

**Screen 4 — Detail view (click any card).**
- Split pane
- **Left:** full email, every extracted field span highlighted (deadline yellow, docs blue, eligibility green, red flags red)
- **Right top:** back-scheduled timeline with 5–7 milestones, each with copy-drafted-email button where applicable
- **Right middle:** score breakdown panel with every weighted term as a horizontal bar (natural-language label: *"Feasibility: 35/35 — 15 days runway exceeds the 7-day threshold"*)
- **Right bottom:** big **"اردو میں پڑھیں — Urdu Brief for Abba"** button → opens modal with Qwen-generated 60-word Urdu paragraph + a smaller English back-translation below it for judges

**Visual priorities (non-negotiable):**
1. Runway bar is the single most important element — red/amber/green zones with today-marker, instantly legible
2. Evidence chips are underlined + hover-scale — obviously clickable
3. Score breakdown always visible, never hidden behind hover/tooltip
4. Abba Brief button is prominent, not buried (mission-critical feature, not easter egg)
5. Zero loading spinners during demo — all 13 extractions done at app-start or loaded from cache

---

## 9. Six-hour execution timeline

Two builders on Claude Code (each running their own session) + a third Claude Code session for the presenter to generate test data, weights, and written artifacts in parallel.

### Hour 0 (0:00–1:00) — Scaffold + dataset

- **Session A (Builder 1, frontend):** Next.js + shadcn init, Tailwind configured, single-page shell with three-rail mock data visible. Hardcoded fixture JSON so frontend renders without backend.
- **Session B (Builder 2, backend):** FastAPI init, Pydantic schemas complete, Featherless client with health check, Instructor wired. One test call round-trips successfully.
- **Session C (Presenter):** Generate all 13 `.eml` files with ground-truth annotations. Write `weights.yaml`, `doc_lead_times.yaml`, `known_domains.yaml`. These are product IP — decide now, not under pressure.
- **Milestone:** `curl localhost:8000/health` returns OK. Frontend renders 3 rails of mock cards. 13 emails exist with annotations.

### Hour 1–2 (1:00–3:00) — Core extraction + runway

- **Session B:** Classifier prompt → extractor prompt → span verifier → runway calculator. Unit-test with emails 1, 6, 12 (genuine, plan-ahead, adversarial). Assert verifier catches hallucination on #12.
- **Session A:** Wire real API. Build `OpportunityCard`, `RunwayBar`, `EvidenceChip` components. Evidence-chip click opens modal with quote-highlighted email.
- **Session C:** Write README demo-run instructions. Start drafting Urdu prompt for Abba Brief so Builder 2 can plug it in hour 3.
- **Milestone:** All 13 emails process end-to-end. Adversarial email correctly shows "unverified" badge. Each card renders with runway bar + evidence chips.

### Hour 3 (3:00–4:00) — Scoring + Abba Brief + detail view

- **Session B:** Hard filters, weighted scoring, tie-break, trust pill logic (Levenshtein + keyword detection). Wire `/abba_brief` endpoint with Qwen 2.5-72B call using Session C's prompt.
- **Session A:** Detail view split pane. Highlighted-span email renderer. Back-scheduled timeline component. Score breakdown panel. Abba Brief modal (Urdu + English back-translation). Shortlist heart button.
- **Session C:** Full walk-through test. Screen-record 60-second backup demo video. Save to USB + cloud.
- **Milestone:** Full end-to-end demo run works. Abba Brief fires correctly on code-switch email #13. Backup video captured.

### Hour 4 (4:00–5:00) — Polish

- Both builders on polish. Target the single thing that looks off.
- Runway bar zones visually correct. Infeasible card tombstone styling. Hover states. Empty states designed.
- Score breakdown natural-language labels (*"Feasibility: 35/35 because…"* not raw numbers).
- Test on the actual demo laptop/projector resolution. Fix anything that breaks at 1920×1080.
- **Milestone:** App looks like a real product. Would pass the "could this be on Product Hunt tomorrow" smell test.

### Hour 5 (5:00–6:00) — SHOULD + rehearsal

- **Should features, in priority:** (1) Copy-LOR-request-email button with pre-drafted text. (2) Runway bar hover animation. (3) Designed empty states.
- **Presenter starts rehearsing** on the actual running app. Integration-tests flow: click button X → does Y happen?
- **Hard rule: at 5:45, stop writing code.** Only bug fixes allowed after.

### Hour 6 (6:00–6:30, buffer) — Emergency only

- Only bug fixes. If live demo breaks, fall back to screen-recorded backup video without breaking stride.
- Final sanity check: `.env` loaded, Featherless key valid, cached fallback present.

### Role division (3 Claude Code sessions)

| Session | Owner | Primary scope |
|---|---|---|
| **A** | Builder 1 (frontend-leaning) | Next.js, components, runway bar, evidence modal, Abba Brief modal, polish |
| **B** | Builder 2 (backend-leaning) | LLM orchestration, extractor, verifier, runway engine, scoring, trust, Abba Brief endpoint |
| **C** | Presenter | Test dataset generation, YAML config files, README, backup video, integration testing, pitch prep |

---

## 10. Risk register

| Risk | Likelihood | Mitigation | Owner |
|---|---|---|---|
| DeepSeek V3 span-verification fails on >20% of emails | Med | Hour-1 smoke test on all 13; if rate drops, swap to Qwen 2.5-72B (more conservative extractor); cached JSON guarantees demo runs | Builder 2 |
| Featherless rate-limits during demo | High at scale | Extract once at app start, cache all 13 in memory. Demo reads from cache. "Re-extract" button available if judges want live call | Builder 2 |
| Date parsing bug on email #7 ("this Friday") | Med | `dateparser` with `RELATIVE_BASE=received_at`. If fails, `runway=null` → plan-ahead rail with warning pill | Builder 2 |
| Abba Brief Urdu reads awkward to Lahore judges | Low-Med | Session C drafts Urdu prompt during hours 1–2 with native-speaker check. Have a fallback hardcoded Urdu paragraph for the demo email if Qwen output is weird | Presenter |
| Scope creep in hour 5 | High | WON'T list is a promise. Presenter has veto on new features after hour 4 | Presenter |
| Live demo browser crashes | Med | Screen-recorded backup video on USB + cloud. Presenter announces *"let me show you the recording"* without breaking stride | Presenter |
| Another team also does evidence-quote verification | Low | Unlikely based on Devpost competitor analysis. If seen, emphasize runway + Abba Brief instead | — |

---

## 11. Self-test checklist (run at hour 4:30)

Run these before calling the build done:

- [ ] All 13 emails produce valid output
- [ ] Email #12 (adversarial) produces `deadline=null, evidence_status="unverified"`
- [ ] Email #13 (code-switch) extracts correctly AND Abba Brief renders Urdu successfully on it
- [ ] At least one card appears in each rail (green + amber + grey + suspicious sidebar)
- [ ] Clicking any evidence chip highlights the correct span in the source email
- [ ] Score breakdown panel shows 6 weighted factors including Access
- [ ] Abba Brief button generates Urdu in <5 seconds
- [ ] Shortlist heart toggles persist in-session
- [ ] "Use demo profile" button fills form in one click
- [ ] Backup video exists and plays
- [ ] `cached_extractions.json` populated and loads if Featherless is killed

If any box is unchecked at 4:30, that's the hour-5 priority.

---

## 12. Appendix — schemas and prompts

### Pydantic schemas (core)

```python
class FieldWithEvidence(BaseModel):
    value: Optional[Any]
    source_quote: Optional[str]
    source_offset: Optional[Tuple[int, int]]
    evidence_status: Literal["verified", "unverified", "missing"] = "missing"

class RequiredDocument(BaseModel):
    doc_type: Literal["LOR", "transcript", "HEC_attestation", "SOP",
                      "research_proposal", "GRE", "TOEFL", "IELTS",
                      "passport_copy", "CV", "portfolio", "other"]
    source_quote: str
    source_offset: Tuple[int, int]
    count: int = 1

class OpportunityExtraction(BaseModel):
    is_opportunity: bool
    opportunity_type: Optional[Literal["scholarship", "internship", "fellowship",
                                        "competition", "admission", "other"]]
    deadline: FieldWithEvidence
    required_documents: List[RequiredDocument]
    eligibility_criteria: List[FieldWithEvidence]
    stipend: Optional[FieldWithEvidence]
    sender_org: Optional[FieldWithEvidence]
    apply_url: Optional[FieldWithEvidence]
```

### `doc_lead_times.yaml`

```yaml
LOR:               { lead_days: 21, effort_hours: 0.5 }
transcript:        { lead_days: 7,  effort_hours: 1 }
HEC_attestation:   { lead_days: 14, effort_hours: 3 }
SOP:               { lead_days: 10, effort_hours: 15 }
SOP_tailor:        { lead_days: 3,  effort_hours: 4 }
research_proposal: { lead_days: 14, effort_hours: 20 }
GRE:               { lead_days: 45, effort_hours: 80 }
TOEFL:             { lead_days: 21, effort_hours: 15 }
passport_copy:     { lead_days: 1,  effort_hours: 0.25 }
CV:                { lead_days: 2,  effort_hours: 2 }
```

### `weights.yaml`

```yaml
feasibility: 0.35
fit:         0.25
value:       0.15
effort:      0.10
trust:       0.10
access:      0.05
```

### `known_domains.yaml` (for Levenshtein lookalike detection)

```yaml
trusted_domains:
  - hec.gov.pk
  - usefp.org
  - daad.de
  - akdn.org
  - chevening.org
  - fulbright.org
  - systemsltd.com
  - 10pearls.com
  - nu.edu.pk
```

### Extractor prompt contract

```
SYSTEM: You are extracting structured fields from opportunity emails.
For EVERY field you return, include:
  - source_quote: the EXACT substring from email_body
  - source_offset: [start_char, end_char] integers
  - evidence_status: always "verified" when you are certain

Rules:
1. Never invent a deadline. If unsure, return null.
2. Distinguish testimonials and winner quotes from actual requirements.
3. required_documents must each have their own quote + offset.
4. Return strict JSON matching the schema.

USER: <email_body with character indices retained>
```

### Abba Brief prompt contract (Qwen 2.5-72B)

```
SYSTEM: You are writing a 60-word Urdu paragraph for the parent of a
Pakistani university student. Use simple, respectful Urdu (not literary).
Cover: what the opportunity is, what it funds, deadline, why it's a good
fit for the student. No technical jargon. Do not romanize.

USER: Opportunity title: {title}
      Organization: {org}
      Deadline: {deadline}
      Funds: {stipend}
      Fit reasons: {fit_summary}
      Student name: {student_name}

Output JSON: { "urdu_text": "...", "english_backtranslation": "..." }
```

---

## 13. One-liner for Slack

> Runway. Evidence. Abba. DeepSeek V3 + Qwen 2.5 on Featherless. 13 emails, 3 rails, 1 Urdu button that wins Lahore. Ship at 5:45, rehearse at 6:00. No RAG. No agents. No `.ics`. Go.