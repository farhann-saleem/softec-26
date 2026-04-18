"""FastAPI app for Runway Copilot backend."""

import json
import os
from datetime import datetime
from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware

from schemas import (
    RankRequest, RankResponse, ScoredOpportunity,
    RankOneRequest, RankOneResponse,
    AbbaBriefRequest, AbbaBriefResponse,
    FieldWithEvidence,
)
from extractor import process_email
from runway import compute_runway
from scoring import score_opportunity, compute_effort_hours
from trust import evaluate_trust
from abba_brief import generate_abba_brief
from load_inbox import load_eml_files, parse_email_bytes

app = FastAPI(title="Runway Copilot", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

_dir = os.path.dirname(os.path.abspath(__file__))
CACHE_PATH = os.path.join(_dir, "fixtures", "cached_extractions.json")


def _load_cache() -> dict:
    try:
        with open(CACHE_PATH) as f:
            return json.load(f)
    except (FileNotFoundError, json.JSONDecodeError):
        return {}


def _save_cache(cache: dict):
    with open(CACHE_PATH, "w") as f:
        json.dump(cache, f, indent=2, default=str)


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/inbox")
def get_inbox():
    """Return all emails from the inbox directory."""
    emails = load_eml_files()
    return {"emails": [e.model_dump() for e in emails]}


@app.post("/rank_one", response_model=RankOneResponse)
def rank_one_email(request: RankOneRequest):
    """Process a single email and return its scored opportunity."""
    profile = request.profile
    email_raw = request.email
    today = datetime.now()
    cache = _load_cache()

    # Trust check
    trust_result = evaluate_trust(email_raw.sender, email_raw.body)

    # Try extraction (LLM or cache)
    cached_key = email_raw.id
    extraction = None

    if cached_key in cache:
        try:
            from schemas import OpportunityExtraction
            extraction = OpportunityExtraction(**cache[cached_key])
        except Exception:
            extraction = None

    if extraction is None:
        try:
            extraction = process_email(email_raw.body, email_raw.subject)
            cache[cached_key] = extraction.model_dump()
            _save_cache(cache)
        except Exception as e:
            print(f"Extraction failed for {email_raw.id}: {e}")
            if cached_key in cache:
                from schemas import OpportunityExtraction
                extraction = OpportunityExtraction(**cache[cached_key])
            else:
                from schemas import OpportunityExtraction
                extraction = OpportunityExtraction(is_opportunity=False)

    # Handle informational
    if not extraction.is_opportunity:
        opp = _build_scored_opportunity(
            email_raw, extraction, trust_result, profile, today, "informational"
        )
        return RankOneResponse(opportunity=opp, rail="informational")

    # Compute runway
    runway_info = compute_runway(extraction, profile, today)

    # Score
    score_breakdown, rail = score_opportunity(
        extraction, runway_info, profile, trust_result, email_raw.body, today
    )

    # Override rail for suspicious
    if trust_result["red_flag_count"] >= 3 or trust_result.get("is_lookalike", False):
        rail = "suspicious"

    effort_hours = compute_effort_hours(extraction, profile)

    opp = ScoredOpportunity(
        id=email_raw.id,
        title=email_raw.subject,
        sender_org=extraction.sender_org.value if extraction.sender_org and extraction.sender_org.value else email_raw.sender,
        received_at=email_raw.received_at,
        email_body=email_raw.body,
        opportunity_type=extraction.opportunity_type,
        deadline=extraction.deadline,
        required_documents=extraction.required_documents,
        eligibility_criteria=extraction.eligibility_criteria,
        stipend=extraction.stipend,
        apply_url=extraction.apply_url,
        runway=runway_info,
        score=score_breakdown,
        rail=rail,
        trust_score=int(100 * (0.5 * (1 if trust_result["sender_auth_ok"] else 0) + 0.5 * max(0, 1 - trust_result["red_flag_count"] / 5))),
        red_flags=trust_result["red_flags"],
        effort_hours_estimate=effort_hours,
    )

    return RankOneResponse(opportunity=opp, rail=rail)


@app.post("/rank", response_model=RankResponse)
def rank_opportunities(request: RankRequest):
    profile = request.profile
    emails = request.emails
    today = datetime.now()
    cache = _load_cache()

    ranked = []
    infeasible = []
    suspicious = []
    informational = []

    verified_count = 0
    total_fields = 0
    use_cache = False

    for email_raw in emails:
        # Trust check
        trust_result = evaluate_trust(email_raw.sender, email_raw.body)

        # Try extraction (LLM or cache)
        cached_key = email_raw.id
        extraction = None

        if cached_key in cache:
            try:
                from schemas import OpportunityExtraction
                extraction = OpportunityExtraction(**cache[cached_key])
            except Exception:
                extraction = None

        if extraction is None:
            try:
                extraction = process_email(email_raw.body, email_raw.subject)
                # Cache successful extraction
                cache[cached_key] = extraction.model_dump()
            except Exception as e:
                print(f"Extraction failed for {email_raw.id}: {e}")
                # Try loading from cache as fallback
                if cached_key in cache:
                    from schemas import OpportunityExtraction
                    extraction = OpportunityExtraction(**cache[cached_key])
                else:
                    # Create minimal extraction
                    from schemas import OpportunityExtraction
                    extraction = OpportunityExtraction(is_opportunity=False)

        # Count verified fields
        if extraction.deadline.evidence_status == "verified":
            verified_count += 1
        total_fields += 1

        # Handle informational
        if not extraction.is_opportunity:
            opp = _build_scored_opportunity(
                email_raw, extraction, trust_result, profile, today, "informational"
            )
            informational.append(opp)
            continue

        # Compute runway
        runway_info = compute_runway(extraction, profile, today)

        # Score
        score_breakdown, rail = score_opportunity(
            extraction, runway_info, profile, trust_result, email_raw.body, today
        )

        # Override rail for suspicious
        if trust_result["red_flag_count"] >= 3 or trust_result.get("is_lookalike", False):
            rail = "suspicious"

        effort_hours = compute_effort_hours(extraction, profile)

        opp = ScoredOpportunity(
            id=email_raw.id,
            title=email_raw.subject,
            sender_org=extraction.sender_org.value if extraction.sender_org and extraction.sender_org.value else email_raw.sender,
            received_at=email_raw.received_at,
            email_body=email_raw.body,
            opportunity_type=extraction.opportunity_type,
            deadline=extraction.deadline,
            required_documents=extraction.required_documents,
            eligibility_criteria=extraction.eligibility_criteria,
            stipend=extraction.stipend,
            apply_url=extraction.apply_url,
            runway=runway_info,
            score=score_breakdown,
            rail=rail,
            trust_score=int(100 * (0.5 * (1 if trust_result["sender_auth_ok"] else 0) + 0.5 * max(0, 1 - trust_result["red_flag_count"] / 5))),
            red_flags=trust_result["red_flags"],
            effort_hours_estimate=effort_hours,
        )

        if rail == "suspicious":
            suspicious.append(opp)
        elif rail == "infeasible":
            infeasible.append(opp)
        else:
            ranked.append(opp)

    # Sort ranked by score descending, then by feasibility tiebreak
    ranked.sort(key=lambda o: (-o.score.total, -(o.score.feasibility), o.runway.runway_days or 999, o.received_at))

    # Save cache
    _save_cache(cache)

    verified_pct = (verified_count / total_fields * 100) if total_fields > 0 else 0

    return RankResponse(
        ranked=ranked,
        infeasible=infeasible,
        suspicious=suspicious,
        informational=informational,
        meta={
            "extraction_verified_pct": round(verified_pct, 1),
            "total_llm_cost_usd": 0.0,
            "extraction_model": "deepseek-ai/DeepSeek-V3-0324",
            "abba_brief_model": "Qwen/Qwen2.5-72B-Instruct",
            "total_emails": len(emails),
            "ranked_count": len(ranked),
            "infeasible_count": len(infeasible),
            "suspicious_count": len(suspicious),
            "informational_count": len(informational),
        },
    )


def _build_scored_opportunity(email_raw, extraction, trust_result, profile, today, rail):
    return ScoredOpportunity(
        id=email_raw.id,
        title=email_raw.subject,
        sender_org=email_raw.sender,
        received_at=email_raw.received_at,
        email_body=email_raw.body,
        opportunity_type=extraction.opportunity_type,
        deadline=extraction.deadline,
        required_documents=extraction.required_documents,
        eligibility_criteria=extraction.eligibility_criteria,
        stipend=extraction.stipend,
        apply_url=extraction.apply_url,
        rail=rail,
        trust_score=50,
        red_flags=trust_result.get("red_flags", []),
        effort_hours_estimate=0.0,
    )


@app.post("/abba_brief", response_model=AbbaBriefResponse)
def abba_brief(request: AbbaBriefRequest):
    try:
        result = generate_abba_brief(
            opportunity=request.opportunity_data,
            student_name=request.student_name,
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Abba Brief generation failed: {str(e)}")


from pydantic import BaseModel as PydanticBase

class ChatRequest(PydanticBase):
    message: str
    opportunity: dict | None = None
    profile: dict | None = None
    all_opportunities: list[dict] | None = None

class ChatResponse(PydanticBase):
    response: str

@app.post("/chat", response_model=ChatResponse)
def chat_with_copilot(request: ChatRequest):
    """Student chatbot - ask questions about opportunities."""
    from llm import get_raw_client, DEEPSEEK_MODEL
    try:
        client = get_raw_client()
        context_parts = ["You are Runway Copilot, a helpful AI assistant for Pakistani university students. Be concise, practical, and encouraging. Answer in 2-4 sentences. When the student mentions an email or opportunity by name, find it in the list below and give specific details about it."]

        if request.all_opportunities:
            opp_lines = []
            for o in request.all_opportunities:
                line = f"- \"{o.get('title','')}\" from {o.get('sender','')}: rail={o.get('rail','')}, score={o.get('score',0)}/100, deadline={o.get('deadline','unknown')}, runway={o.get('runway_days','?')} days, type={o.get('type','')}, trust={o.get('trust_score',0)}/100, red_flags={o.get('red_flags',[])}, docs_needed={o.get('docs_needed',[])}"
                opp_lines.append(line)
            context_parts.append("ALL ANALYZED EMAILS:\n" + "\n".join(opp_lines))

        if request.opportunity:
            context_parts.append(f"The student is currently viewing: \"{request.opportunity.get('title', '')}\" from {request.opportunity.get('sender_org', '')}. Deadline: {request.opportunity.get('deadline', {}).get('value', 'unknown')}. Rail: {request.opportunity.get('rail', 'unknown')}.")
        if request.profile:
            context_parts.append(f"Student: {request.profile.get('name', '')}, {request.profile.get('degree', '')} at {request.profile.get('university', '')}, sem {request.profile.get('semester', '')}, CGPA {request.profile.get('cgpa', '')}.")

        response = client.chat.completions.create(
            model=DEEPSEEK_MODEL,
            temperature=0.3,
            max_tokens=400,
            messages=[
                {"role": "system", "content": "\n\n".join(context_parts)},
                {"role": "user", "content": request.message},
            ],
        )
        return ChatResponse(response=response.choices[0].message.content.strip())
    except Exception as e:
        return ChatResponse(response=f"Sorry, I'm having trouble right now. Please try again.")


@app.post("/upload")
async def upload_emails(files: list[UploadFile] = File(...)):
    """Upload and parse .eml, .txt, or .md files.
    Returns: { "emails": [EmailRaw, ...], "errors": [{"file": str, "error": str}, ...] }
    """
    from datetime import datetime
    
    emails = []
    errors = []
    
    # Get existing emails count to continue ID numbering
    existing_emails = load_eml_files()
    email_id_counter = len(existing_emails) + 1
    
    for file in files:
        try:
            # Validate file extension
            filename = file.filename or ""
            ext = filename.lower().split(".")[-1] if "." in filename else ""
            
            if ext not in ["eml", "txt", "md"]:
                errors.append({
                    "file": filename,
                    "error": f"Unsupported file type: .{ext} (only .eml, .txt, .md supported)"
                })
                continue
            
            # Read file content
            content = await file.read()
            
            if ext == "eml":
                # Parse EML format
                try:
                    email_obj = parse_email_bytes(content)
                    if email_obj:
                        email_obj.id = f"email_{email_id_counter:02d}"
                        emails.append(email_obj)
                        email_id_counter += 1
                    else:
                        errors.append({
                            "file": filename,
                            "error": "Failed to parse EML file (invalid format)"
                        })
                except Exception as e:
                    errors.append({
                        "file": filename,
                        "error": f"Failed to parse EML: {str(e)}"
                    })
            else:
                # Parse TXT/MD as plain text email
                try:
                    text = content.decode("utf-8", errors="replace").strip()
                    if not text:
                        errors.append({
                            "file": filename,
                            "error": "File is empty"
                        })
                        continue
                    
                    from schemas import EmailRaw
                    email_obj = EmailRaw(
                        id=f"email_{email_id_counter:02d}",
                        subject=filename.replace(f".{ext}", ""),
                        sender="Uploaded File",
                        received_at=datetime.now().isoformat(),
                        body=text
                    )
                    emails.append(email_obj)
                    email_id_counter += 1
                except Exception as e:
                    errors.append({
                        "file": filename,
                        "error": f"Failed to parse {ext.upper()}: {str(e)}"
                    })
        
        except Exception as e:
            errors.append({
                "file": file.filename or "unknown",
                "error": f"Unexpected error: {str(e)}"
            })
    
    return {
        "emails": [e.model_dump() for e in emails],
        "errors": errors,
        "count": len(emails)
    }

class EmailImport(PydanticBase):
    id: str
    subject: str
    sender: str
    received_at: str
    body: str

class ImportEmailRequest(PydanticBase):
    source_name: str
    email: EmailImport

@app.post("/import_email")
def import_email(request: ImportEmailRequest):
    import os
    from email.message import EmailMessage
    
    msg = EmailMessage()
    msg.set_content(request.email.body)
    msg['Subject'] = request.email.subject
    
    # Clean sender brackets
    s = request.email.sender.strip('<>')
    msg['From'] = f"{request.source_name} <{s}>"
    msg['Date'] = request.email.received_at
    
    _dir = os.path.dirname(os.path.abspath(__file__))
    inbox_dir = os.path.join(_dir, "inbox")
    os.makedirs(inbox_dir, exist_ok=True)
    
    filepath = os.path.join(inbox_dir, f"scraped_{request.email.id}.eml")
    with open(filepath, "wb") as f:
        f.write(bytes(msg))
        
    return {"status": "success", "file": filepath}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
