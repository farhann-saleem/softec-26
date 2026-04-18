"""Test scoring engine."""

import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from datetime import datetime
from schemas import (
    OpportunityExtraction, FieldWithEvidence, RequiredDocument,
    Profile, RunwayInfo,
)
from scoring import score_opportunity


def _make_profile(**overrides):
    defaults = dict(
        name="Hamza Ahmed",
        university="FAST-NUCES Lahore",
        degree="BS Computer Science",
        semester=6,
        cgpa=3.42,
        skills=["Python", "Machine Learning"],
        opportunity_type_preference=["scholarship", "internship"],
        financial_need=True,
        first_generation=True,
        location_preference=["Pakistan"],
        available_hours_this_week=8,
        existing_documents={
            "transcript_scan": True,
            "passport_copy": True,
            "LOR_Dr_Khan": False,
            "SOP_generic": False,
            "GRE_score": False,
        },
        past_experience="Web dev internship",
    )
    defaults.update(overrides)
    return Profile(**defaults)


def test_feasibility_dominance():
    """Feasibility has weight 0.35 - highest weight. An opportunity with
    high feasibility should score higher than one with low feasibility,
    all else being roughly equal."""
    profile = _make_profile()
    today = datetime(2026, 4, 18)

    extraction = OpportunityExtraction(
        is_opportunity=True,
        opportunity_type="internship",
        deadline=FieldWithEvidence(value="2026-05-18", evidence_status="verified"),
    )

    # High runway = high feasibility
    high_runway = RunwayInfo(
        start_by_date="2026-04-20",
        runway_days=30,
        deadline="2026-05-18",
    )
    trust_ok = {"sender_auth_ok": True, "red_flag_count": 0, "red_flags": [], "is_lookalike": False}
    body = "Great internship at a tech company in Lahore for CS students with Python skills."

    score_high, rail_high = score_opportunity(extraction, high_runway, profile, trust_ok, body, today)

    # Low runway = low feasibility
    low_runway = RunwayInfo(
        start_by_date="2026-04-15",
        runway_days=3,
        deadline="2026-05-18",
    )
    score_low, rail_low = score_opportunity(extraction, low_runway, profile, trust_ok, body, today)

    assert score_high.total > score_low.total
    assert score_high.feasibility > score_low.feasibility


def test_suspicious_rail_on_red_flags():
    """3+ red flags should route to suspicious."""
    profile = _make_profile()
    today = datetime(2026, 4, 18)
    extraction = OpportunityExtraction(is_opportunity=True)
    runway = RunwayInfo(runway_days=10, deadline="2026-05-01")
    trust_bad = {
        "sender_auth_ok": False,
        "red_flag_count": 3,
        "red_flags": ["processing fee", "wire transfer", "bank details"],
        "is_lookalike": False,
    }
    score, rail = score_opportunity(extraction, runway, profile, trust_bad, "scam email", today)
    assert rail == "suspicious"
    assert score.total == 0


def test_infeasible_when_deadline_passed():
    profile = _make_profile()
    today = datetime(2026, 4, 18)
    extraction = OpportunityExtraction(is_opportunity=True)
    runway = RunwayInfo(runway_days=-5, deadline="2026-04-10")
    trust_ok = {"sender_auth_ok": True, "red_flag_count": 0, "red_flags": [], "is_lookalike": False}
    score, rail = score_opportunity(extraction, runway, profile, trust_ok, "past deadline", today)
    assert rail == "infeasible"


def test_access_term_contribution():
    """Access term should contribute when financial_need=True and first_gen=True."""
    profile_with = _make_profile(financial_need=True, first_generation=True)
    profile_without = _make_profile(financial_need=False, first_generation=False)
    today = datetime(2026, 4, 18)

    extraction = OpportunityExtraction(
        is_opportunity=True,
        stipend=FieldWithEvidence(value="Fully funded tuition", evidence_status="verified"),
    )
    runway = RunwayInfo(runway_days=15, deadline="2026-05-18")
    trust_ok = {"sender_auth_ok": True, "red_flag_count": 0, "red_flags": [], "is_lookalike": False}
    body = "Fully funded scholarship for students."

    score_with, _ = score_opportunity(extraction, runway, profile_with, trust_ok, body, today)
    score_without, _ = score_opportunity(extraction, runway, profile_without, trust_ok, body, today)

    assert score_with.access > score_without.access
    assert score_with.total > score_without.total


def test_tiebreak_feasibility_first():
    """When total scores are close, higher feasibility should win."""
    profile = _make_profile()
    today = datetime(2026, 4, 18)
    extraction = OpportunityExtraction(is_opportunity=True)
    trust_ok = {"sender_auth_ok": True, "red_flag_count": 0, "red_flags": [], "is_lookalike": False}

    r1 = RunwayInfo(runway_days=20, deadline="2026-05-18")
    r2 = RunwayInfo(runway_days=5, deadline="2026-05-18")

    s1, _ = score_opportunity(extraction, r1, profile, trust_ok, "opportunity A", today)
    s2, _ = score_opportunity(extraction, r2, profile, trust_ok, "opportunity A", today)

    assert s1.feasibility >= s2.feasibility
