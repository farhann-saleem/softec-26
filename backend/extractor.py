"""Email classification, extraction, and span verification."""

from schemas import OpportunityExtraction, FieldWithEvidence
from llm import extract_opportunity, classify_email
from pydantic import BaseModel
from typing import Literal, Optional


class ClassificationResult(BaseModel):
    is_opportunity: bool
    opportunity_type: Optional[Literal[
        "scholarship", "internship", "fellowship",
        "competition", "admission", "other"
    ]] = None


def classify(email_body: str, subject: str) -> ClassificationResult:
    """Classify whether an email contains a real opportunity."""
    return classify_email(email_body, subject, ClassificationResult)


def extract(email_body: str) -> OpportunityExtraction:
    """Extract structured opportunity data from email body."""
    result = extract_opportunity(email_body, OpportunityExtraction)
    # Post-hoc verification
    result = verify_extraction(result, email_body)
    return result


def verify_span(email_body: str, source_quote: str | None, source_offset: tuple[int, int] | None) -> str:
    """Verify that email_body[start:end] == source_quote.
    Returns evidence_status."""
    if source_quote is None or source_offset is None:
        return "missing"
    start, end = source_offset
    if start < 0 or end < 0 or start >= len(email_body) or end > len(email_body):
        return "unverified"
    actual = email_body[start:end]
    if actual == source_quote:
        return "verified"
    return "unverified"


def _try_fix_offset(email_body: str, source_quote: str) -> tuple[int, int] | None:
    """If LLM gave wrong offsets but correct quote, find the quote in the body."""
    if not source_quote:
        return None
    idx = email_body.find(source_quote)
    if idx >= 0:
        return (idx, idx + len(source_quote))
    # Try case-insensitive
    idx = email_body.lower().find(source_quote.lower())
    if idx >= 0:
        return (idx, idx + len(source_quote))
    return None


def verify_field(field: FieldWithEvidence, email_body: str) -> FieldWithEvidence:
    """Verify a single FieldWithEvidence against the email body.
    If offset verification fails but quote exists in body, fix the offset."""
    status = verify_span(email_body, field.source_quote, field.source_offset)
    if status == "unverified" and field.source_quote:
        # Try to find the quote in the body and fix offset
        fixed = _try_fix_offset(email_body, field.source_quote)
        if fixed:
            field.source_offset = fixed
            status = "verified"
    field.evidence_status = status
    return field


def verify_extraction(extraction: OpportunityExtraction, email_body: str) -> OpportunityExtraction:
    """Post-hoc verify all fields in an extraction."""
    # Verify deadline
    extraction.deadline = verify_field(extraction.deadline, email_body)

    # If deadline is unverified and has a value, try re-extraction once
    if extraction.deadline.evidence_status == "unverified" and extraction.deadline.value:
        try:
            retry = extract_opportunity(email_body, OpportunityExtraction)
            retry.deadline = verify_field(retry.deadline, email_body)
            if retry.deadline.evidence_status == "verified":
                extraction.deadline = retry.deadline
            # else keep the value but mark unverified — UI shows warning
        except Exception:
            pass  # keep existing unverified deadline

    # Verify eligibility criteria
    for i, crit in enumerate(extraction.eligibility_criteria):
        extraction.eligibility_criteria[i] = verify_field(crit, email_body)

    # Verify stipend
    if extraction.stipend:
        extraction.stipend = verify_field(extraction.stipend, email_body)

    # Verify sender_org
    if extraction.sender_org:
        extraction.sender_org = verify_field(extraction.sender_org, email_body)

    # Verify apply_url
    if extraction.apply_url:
        extraction.apply_url = verify_field(extraction.apply_url, email_body)

    # Verify required documents
    for doc in extraction.required_documents:
        status = verify_span(email_body, doc.source_quote, doc.source_offset)
        # RequiredDocument doesn't have evidence_status field, but we verify the quote

    return extraction


def process_email(email_body: str, subject: str) -> OpportunityExtraction:
    """Full pipeline: classify -> extract -> verify."""
    try:
        classification = classify(email_body, subject)
    except Exception:
        # On LLM failure, default to treating as potential opportunity
        classification = ClassificationResult(is_opportunity=True, opportunity_type=None)

    if not classification.is_opportunity:
        return OpportunityExtraction(
            is_opportunity=False,
            opportunity_type=None,
        )

    try:
        extraction = extract(email_body)
        extraction.is_opportunity = True
        extraction.opportunity_type = classification.opportunity_type or extraction.opportunity_type
        return extraction
    except Exception as e:
        print(f"Extraction failed: {e}")
        return OpportunityExtraction(
            is_opportunity=True,
            opportunity_type=classification.opportunity_type,
        )
