"""Qwen 2.5-72B Urdu generation for Abba Brief."""

from llm import generate_urdu_brief
from schemas import AbbaBriefResponse, ScoredOpportunity


def generate_abba_brief(
    opportunity: ScoredOpportunity,
    student_name: str,
) -> AbbaBriefResponse:
    """Generate an Urdu brief for the student's parents."""
    title = opportunity.title
    org = opportunity.sender_org
    deadline = opportunity.deadline.value or "Not specified"
    stipend = "Not specified"
    if opportunity.stipend and opportunity.stipend.value:
        stipend = str(opportunity.stipend.value)

    fit_summary = f"Matches {opportunity.opportunity_type or 'opportunity'} preference"
    if opportunity.score.fit > 10:
        fit_summary += f", strong profile fit (score: {opportunity.score.fit})"

    result = generate_urdu_brief(
        title=title,
        org=org,
        deadline=str(deadline),
        stipend=stipend,
        fit_summary=fit_summary,
        student_name=student_name,
    )

    return AbbaBriefResponse(
        urdu_text=result.get("urdu_text", ""),
        english_backtranslation=result.get("english_backtranslation", ""),
    )
