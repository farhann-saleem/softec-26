import os
import math
import yaml
from datetime import datetime
from schemas import (
    OpportunityExtraction, RunwayInfo, ScoreBreakdown, Profile,
)
from embeddings import compute_fit, profile_to_text

_dir = os.path.dirname(os.path.abspath(__file__))

with open(os.path.join(_dir, "fixtures", "weights.yaml")) as f:
    WEIGHTS = yaml.safe_load(f)

with open(os.path.join(_dir, "fixtures", "doc_lead_times.yaml")) as f:
    DOC_LEAD_TIMES = yaml.safe_load(f)


def score_opportunity(
    extraction: OpportunityExtraction,
    runway: RunwayInfo,
    profile: Profile,
    trust_result: dict,
    email_body: str,
    today: datetime | None = None,
) -> tuple[ScoreBreakdown, str]:
    """Score an opportunity. Returns (ScoreBreakdown, rail)."""
    if today is None:
        today = datetime.now()

    # Hard filter: suspicious
    if trust_result["red_flag_count"] >= 3 or trust_result.get("is_lookalike", False):
        return ScoreBreakdown(total=0), "suspicious"

    # Hard filter: deadline passed
    if runway.deadline:
        from dateutil import parser as dp
        try:
            deadline_dt = dp.parse(runway.deadline)
            days_to_deadline = (deadline_dt - today).days
            if days_to_deadline <= 0:
                return ScoreBreakdown(total=0), "infeasible"
        except (ValueError, TypeError):
            days_to_deadline = None
    else:
        days_to_deadline = None

    # --- Feasibility ---
    rd = runway.runway_days
    if rd is None or rd < 0:
        feasibility = 0.0
    elif rd >= 7:
        feasibility = 1.0
    else:
        feasibility = 0.4 + 0.6 * (rd / 7)

    # --- Fit ---
    profile_text = profile_to_text(profile)
    fit = compute_fit(profile_text, email_body[:1000])  # truncate for speed

    # --- Value ---
    value = _compute_value(extraction, profile)

    # --- Effort ---
    effort = _compute_effort(extraction, profile)

    # --- Trust ---
    trust_score_val = (
        0.5 * (1.0 if trust_result["sender_auth_ok"] else 0.0)
        + 0.5 * max(0, 1 - trust_result["red_flag_count"] / 5)
    )

    # --- Access ---
    access = _compute_access(extraction, profile)

    # Weighted total
    total = 100 * (
        WEIGHTS["feasibility"] * feasibility
        + WEIGHTS["fit"] * fit
        + WEIGHTS["value"] * value
        + WEIGHTS["effort"] * effort
        + WEIGHTS["trust"] * trust_score_val
        + WEIGHTS["access"] * access
    )
    total = round(total, 2)

    # Determine rail
    if rd is not None and rd < 0:
        rail = "infeasible"
    elif rd is not None and rd < 7:
        rail = "tight"
    elif rd is None and days_to_deadline is not None and days_to_deadline <= 0:
        rail = "infeasible"
    else:
        rail = "feasible"

    breakdown = ScoreBreakdown(
        feasibility=round(feasibility * WEIGHTS["feasibility"] * 100, 2),
        fit=round(fit * WEIGHTS["fit"] * 100, 2),
        value=round(value * WEIGHTS["value"] * 100, 2),
        effort=round(effort * WEIGHTS["effort"] * 100, 2),
        trust=round(trust_score_val * WEIGHTS["trust"] * 100, 2),
        access=round(access * WEIGHTS["access"] * 100, 2),
        total=total,
    )
    return breakdown, rail


def _compute_value(extraction: OpportunityExtraction, profile: Profile) -> float:
    if extraction.stipend and extraction.stipend.value:
        try:
            # Try to extract numeric value from stipend
            import re
            nums = re.findall(r"[\d,]+", str(extraction.stipend.value))
            if nums:
                amount = float(nums[0].replace(",", ""))
                val = min(math.log(amount + 1) / math.log(1_000_001), 1.0)
            else:
                val = 0.3
        except (ValueError, IndexError):
            val = 0.3

        if extraction.stipend.evidence_status == "unverified":
            val *= 0.5
        if profile.financial_need:
            val = min(val * 1.2, 1.0)
        return val
    return 0.1  # base value for no-stipend opportunities


def _compute_effort(extraction: OpportunityExtraction, profile: Profile) -> float:
    from runway import _map_existing_docs
    existing = _map_existing_docs(profile.existing_documents)
    total_effort = 0.0
    for doc in extraction.required_documents:
        if not existing.get(doc.doc_type, False):
            info = DOC_LEAD_TIMES.get(doc.doc_type, {"effort_hours": 3})
            total_effort += info["effort_hours"]
    return max(0, 1 - min(total_effort / 40, 1))


def _compute_access(extraction: OpportunityExtraction, profile: Profile) -> float:
    stipend_covers = False
    if extraction.stipend and extraction.stipend.value:
        sval = str(extraction.stipend.value).lower()
        if any(w in sval for w in ["full", "fully funded", "tuition", "stipend", "cover"]):
            stipend_covers = True

    financial_part = 0.5 if (profile.financial_need and stipend_covers) else 0.0
    first_gen_part = 0.5 if profile.first_generation else 0.0
    return financial_part + first_gen_part


def compute_effort_hours(extraction: OpportunityExtraction, profile: Profile) -> float:
    from runway import _map_existing_docs
    existing = _map_existing_docs(profile.existing_documents)
    total = 0.0
    for doc in extraction.required_documents:
        if not existing.get(doc.doc_type, False):
            info = DOC_LEAD_TIMES.get(doc.doc_type, {"effort_hours": 3})
            total += info["effort_hours"]
    return total
