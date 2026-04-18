"""Test runway computation."""

import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from datetime import datetime
from schemas import OpportunityExtraction, FieldWithEvidence, RequiredDocument, Profile
from runway import compute_runway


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


def test_runway_with_lor_required():
    """Email #1: AKF ISP with LOR required, student doesn't have LOR.
    runway_days = deadline - today - 21 (LOR lead time)."""
    today = datetime(2026, 4, 18)
    deadline = "2026-05-03"

    extraction = OpportunityExtraction(
        is_opportunity=True,
        opportunity_type="fellowship",
        deadline=FieldWithEvidence(value=deadline, evidence_status="verified"),
        required_documents=[
            RequiredDocument(doc_type="LOR", source_quote="letter of recommendation", source_offset=(0, 10)),
            RequiredDocument(doc_type="CV", source_quote="CV", source_offset=(0, 2)),
            RequiredDocument(doc_type="transcript", source_quote="transcript", source_offset=(0, 10)),
        ],
    )
    profile = _make_profile()
    result = compute_runway(extraction, profile, today)

    # LOR lead time is 21 days (biggest), student doesn't have LOR
    # start_by = May 3 - 21 days = April 12
    # runway_days = April 12 - April 18 = -6
    assert result.runway_days is not None
    assert result.runway_days == -6
    assert result.deadline == "2026-05-03"


def test_runway_no_deadline():
    extraction = OpportunityExtraction(
        is_opportunity=True,
        deadline=FieldWithEvidence(value=None, evidence_status="missing"),
    )
    profile = _make_profile()
    result = compute_runway(extraction, profile, datetime(2026, 4, 18))
    assert result.runway_days is None


def test_runway_all_docs_present():
    """If student has all required docs, runway_days = deadline - today."""
    today = datetime(2026, 4, 18)
    extraction = OpportunityExtraction(
        is_opportunity=True,
        deadline=FieldWithEvidence(value="2026-05-18", evidence_status="verified"),
        required_documents=[
            RequiredDocument(doc_type="transcript", source_quote="transcript", source_offset=(0, 10)),
            RequiredDocument(doc_type="passport_copy", source_quote="passport", source_offset=(0, 8)),
        ],
    )
    profile = _make_profile(existing_documents={
        "transcript_scan": True,
        "passport_copy": True,
    })
    result = compute_runway(extraction, profile, today)
    # No missing docs, required_lead = 0, start_by = deadline
    # runway_days = deadline - today = May 18 - April 18 = 30
    assert result.runway_days == 30


def test_runway_timeline_steps_generated():
    today = datetime(2026, 4, 18)
    extraction = OpportunityExtraction(
        is_opportunity=True,
        deadline=FieldWithEvidence(value="2026-05-03", evidence_status="verified"),
        required_documents=[
            RequiredDocument(doc_type="LOR", source_quote="LOR", source_offset=(0, 3)),
        ],
    )
    profile = _make_profile()
    result = compute_runway(extraction, profile, today)
    assert len(result.timeline_steps) >= 2  # at least one doc + submit step
