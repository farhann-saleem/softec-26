import os
import yaml
from datetime import datetime, timedelta
from typing import Optional
from schemas import RunwayInfo, OpportunityExtraction, Profile

_dir = os.path.dirname(os.path.abspath(__file__))

with open(os.path.join(_dir, "fixtures", "doc_lead_times.yaml")) as f:
    DOC_LEAD_TIMES = yaml.safe_load(f)


def compute_runway(
    extraction: OpportunityExtraction,
    profile: Profile,
    today: Optional[datetime] = None,
) -> RunwayInfo:
    if today is None:
        today = datetime.now()

    deadline_val = extraction.deadline.value
    if not deadline_val:
        return RunwayInfo(
            start_by_date=None,
            runway_days=None,
            deadline=None,
            timeline_steps=[{"step": "No deadline found", "note": "Cannot compute runway"}],
        )

    # Parse deadline
    from dateutil import parser as dateparser
    try:
        deadline_dt = dateparser.parse(str(deadline_val))
    except (ValueError, TypeError):
        return RunwayInfo(
            start_by_date=None,
            runway_days=None,
            deadline=str(deadline_val),
            timeline_steps=[{"step": "Unparseable deadline", "note": str(deadline_val)}],
        )

    # Map existing_documents to doc_type keys
    existing = _map_existing_docs(profile.existing_documents)

    # Find max lead_days among required docs student doesn't have
    required_lead = 0
    total_effort = 0.0
    timeline_steps = []

    for doc in extraction.required_documents:
        doc_key = doc.doc_type
        has_it = existing.get(doc_key, False)
        lead_info = DOC_LEAD_TIMES.get(doc_key, {"lead_days": 7, "effort_hours": 3})

        if not has_it:
            lead = lead_info["lead_days"]
            effort = lead_info["effort_hours"]
            required_lead = max(required_lead, lead)
            total_effort += effort
            start = deadline_dt - timedelta(days=lead)
            timeline_steps.append({
                "step": f"Prepare {doc_key}",
                "start_date": start.strftime("%Y-%m-%d"),
                "due_date": deadline_dt.strftime("%Y-%m-%d"),
                "lead_days": lead,
                "effort_hours": effort,
                "status": "not_started",
            })
        else:
            timeline_steps.append({
                "step": f"{doc_key} (already have)",
                "start_date": None,
                "due_date": None,
                "lead_days": 0,
                "effort_hours": 0,
                "status": "done",
            })

    # Add final submission step
    timeline_steps.append({
        "step": "Submit application",
        "start_date": (deadline_dt - timedelta(days=1)).strftime("%Y-%m-%d"),
        "due_date": deadline_dt.strftime("%Y-%m-%d"),
        "lead_days": 1,
        "effort_hours": 1,
        "status": "not_started",
    })

    start_by = deadline_dt - timedelta(days=required_lead)
    runway_days = (start_by - today).days

    return RunwayInfo(
        start_by_date=start_by.strftime("%Y-%m-%d"),
        runway_days=runway_days,
        deadline=deadline_dt.strftime("%Y-%m-%d"),
        timeline_steps=timeline_steps,
    )


def _map_existing_docs(existing: dict) -> dict:
    """Map profile's existing_documents (flexible keys) to doc_type enum values."""
    mapping = {}
    for key, val in existing.items():
        k = key.lower()
        if "transcript" in k:
            mapping["transcript"] = val
        elif "passport" in k:
            mapping["passport_copy"] = val
        elif "lor" in k:
            # If any LOR is present
            if val:
                mapping["LOR"] = True
        elif "sop" in k:
            mapping["SOP"] = val
        elif "gre" in k:
            mapping["GRE"] = val
        elif "toefl" in k:
            mapping["TOEFL"] = val
        elif "ielts" in k:
            mapping["IELTS"] = val
        elif "cv" in k or "resume" in k:
            mapping["CV"] = val
        elif "hec" in k:
            mapping["HEC_attestation"] = val
        elif "portfolio" in k:
            mapping["portfolio"] = val
    return mapping
