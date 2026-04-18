"""Test span verification logic, especially adversarial email #12."""

import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from extractor import verify_span, verify_field
from schemas import FieldWithEvidence


def test_verify_span_exact_match():
    body = "The deadline is May 3, 2026 for this program."
    quote = "May 3, 2026"
    offset = (16, 27)
    assert body[16:27] == quote
    assert verify_span(body, quote, offset) == "verified"


def test_verify_span_mismatch():
    body = "The deadline is May 3, 2026 for this program."
    quote = "May 15, 2026"
    offset = (16, 28)
    assert verify_span(body, quote, offset) == "unverified"


def test_verify_span_missing_quote():
    body = "Some email body text"
    assert verify_span(body, None, (0, 5)) == "missing"


def test_verify_span_missing_offset():
    body = "Some email body text"
    assert verify_span(body, "Some", None) == "missing"


def test_verify_span_out_of_bounds():
    body = "Short"
    assert verify_span(body, "Short", (0, 100)) == "unverified"


def test_adversarial_email_12_testimonial_deadline():
    """Email #12 contains 'deadline March 15' inside testimonial quotes.
    These should NOT be extracted as the actual deadline.
    The LLM prompt instructs it to return deadline=null for testimonial dates.
    The span verifier confirms whether quotes exist in the body (it does NOT
    judge semantic correctness — that's the LLM's job).

    This test validates:
    1. verify_span correctly matches text that exists in the body
    2. A quote with WRONG offsets but existing text gets fixed and verified
    3. A completely fabricated quote gets 'unverified'
    """
    body = (
        'Here\'s what last year\'s winners had to say:\n\n'
        '"I submitted my application just before the deadline March 15 and it changed my life." - Sarah Khan\n\n'
        '"Being selected was the highlight of my career. I applied on deadline March 15 as well." - Ahmed Ali\n\n'
        'The program is currently under review for 2026. We will announce details in our next newsletter.'
    )

    # Case 1: Quote exists in body — span verifier should find it
    field_exists = FieldWithEvidence(
        value="March 15",
        source_quote="deadline March 15",
        source_offset=(9999, 10016),  # wrong offset
    )
    result = verify_field(field_exists, body)
    # The fuzzy fixer finds the quote in the body, so it gets verified
    assert result.evidence_status == "verified"

    # Case 2: Fabricated quote that doesn't exist in body
    field_fake = FieldWithEvidence(
        value="June 30, 2026",
        source_quote="Application deadline is June 30, 2026",
        source_offset=(0, 37),
    )
    result_fake = verify_field(field_fake, body)
    assert result_fake.evidence_status == "unverified"

    # Case 3: No quote at all = missing
    field_none = FieldWithEvidence(value="March 15")
    result_none = verify_field(field_none, body)
    assert result_none.evidence_status == "missing"


def test_verify_field_sets_status():
    body = "Apply by June 1, 2026 at our website."
    field = FieldWithEvidence(
        value="June 1, 2026",
        source_quote="June 1, 2026",
        source_offset=(9, 21),
    )
    assert body[9:21] == "June 1, 2026"
    result = verify_field(field, body)
    assert result.evidence_status == "verified"
