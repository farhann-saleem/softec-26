from pydantic import BaseModel, Field
from typing import Literal, Optional, Tuple, List, Any, Dict


class FieldWithEvidence(BaseModel):
    value: Optional[Any] = None
    source_quote: Optional[str] = None
    source_offset: Optional[Tuple[int, int]] = None
    evidence_status: Literal["verified", "unverified", "missing"] = "missing"


class RequiredDocument(BaseModel):
    doc_type: Literal[
        "LOR", "transcript", "HEC_attestation", "SOP",
        "research_proposal", "GRE", "TOEFL", "IELTS",
        "passport_copy", "CV", "portfolio", "other"
    ]
    source_quote: str = ""
    source_offset: Tuple[int, int] = (0, 0)
    count: int = 1


class OpportunityExtraction(BaseModel):
    is_opportunity: bool
    opportunity_type: Optional[Literal[
        "scholarship", "internship", "fellowship",
        "competition", "admission", "other"
    ]] = None
    deadline: FieldWithEvidence = Field(default_factory=FieldWithEvidence)
    required_documents: List[RequiredDocument] = []
    eligibility_criteria: List[FieldWithEvidence] = []
    stipend: Optional[FieldWithEvidence] = None
    sender_org: Optional[FieldWithEvidence] = None
    apply_url: Optional[FieldWithEvidence] = None


class Profile(BaseModel):
    name: str
    university: str
    degree: str
    semester: int
    cgpa: float
    skills: List[str]
    opportunity_type_preference: List[str]
    financial_need: bool
    first_generation: bool
    location_preference: List[str]
    available_hours_this_week: int
    existing_documents: Dict[str, bool]
    past_experience: str


class EmailRaw(BaseModel):
    id: str
    subject: str
    sender: str
    received_at: str
    body: str


class RunwayInfo(BaseModel):
    start_by_date: Optional[str] = None
    runway_days: Optional[int] = None
    deadline: Optional[str] = None
    timeline_steps: List[Dict] = []


class ScoreBreakdown(BaseModel):
    feasibility: float = 0.0
    fit: float = 0.0
    value: float = 0.0
    effort: float = 0.0
    trust: float = 0.0
    access: float = 0.0
    total: float = 0.0


class ScoredOpportunity(BaseModel):
    id: str
    title: str
    sender_org: str
    received_at: str
    email_body: str
    opportunity_type: Optional[str] = None
    deadline: FieldWithEvidence = Field(default_factory=FieldWithEvidence)
    required_documents: List[RequiredDocument] = []
    eligibility_criteria: List[FieldWithEvidence] = []
    stipend: Optional[FieldWithEvidence] = None
    apply_url: Optional[FieldWithEvidence] = None
    runway: RunwayInfo = Field(default_factory=RunwayInfo)
    score: ScoreBreakdown = Field(default_factory=ScoreBreakdown)
    rail: Literal["feasible", "tight", "infeasible", "suspicious", "informational"] = "informational"
    trust_score: int = 0
    red_flags: List[str] = []
    effort_hours_estimate: float = 0.0


class RankOneRequest(BaseModel):
    profile: Profile
    email: EmailRaw


class RankOneResponse(BaseModel):
    opportunity: ScoredOpportunity
    rail: str


class RankRequest(BaseModel):
    profile: Profile
    emails: List[EmailRaw]


class RankResponse(BaseModel):
    ranked: List[ScoredOpportunity] = []
    infeasible: List[ScoredOpportunity] = []
    suspicious: List[ScoredOpportunity] = []
    informational: List[ScoredOpportunity] = []
    meta: Dict = {}


class AbbaBriefRequest(BaseModel):
    opportunity_id: str
    opportunity_data: ScoredOpportunity
    student_name: str


class AbbaBriefResponse(BaseModel):
    urdu_text: str
    english_backtranslation: str
