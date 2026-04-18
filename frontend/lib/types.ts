export interface FieldWithEvidence<T = string> {
  value: T | null;
  source_quote: string | null;
  source_offset: [number, number] | null;
  evidence_status: "verified" | "unverified" | "missing";
}

export interface RequiredDocument {
  doc_type: string;
  source_quote: string;
  source_offset: [number, number];
  count: number;
}

export interface ScoreBreakdown {
  feasibility: number;
  fit: number;
  value: number;
  effort: number;
  trust: number;
  access: number;
  total: number;
}

export interface TimelineStep {
  step: string;
  start_date: string | null;
  due_date: string | null;
  lead_days: number;
  effort_hours: number;
  status: string;
}

export interface RunwayInfo {
  start_by_date: string | null;
  runway_days: number | null;
  deadline: string | null;
  timeline_steps: TimelineStep[];
}

export interface ScoredOpportunity {
  id: string;
  title: string;
  sender_org: string;
  received_at: string;
  email_body: string;
  opportunity_type: string | null;
  deadline: FieldWithEvidence;
  required_documents: RequiredDocument[];
  eligibility_criteria: FieldWithEvidence[];
  stipend: FieldWithEvidence | null;
  apply_url: FieldWithEvidence | null;
  runway: RunwayInfo;
  score: ScoreBreakdown;
  rail: "feasible" | "tight" | "infeasible" | "suspicious" | "informational";
  trust_score: number;
  red_flags: string[];
  effort_hours_estimate: number;
}

export interface EmailRaw {
  id: string;
  subject: string;
  sender: string;
  received_at: string;
  body: string;
}

export interface Profile {
  name: string;
  university: string;
  degree: string;
  semester: number;
  cgpa: number;
  skills: string[];
  opportunity_type_preference: string[];
  financial_need: boolean;
  first_generation: boolean;
  location_preference: string[];
  available_hours_this_week: number;
  existing_documents: Record<string, boolean>;
  past_experience: string;
}

export interface RankResponse {
  ranked: ScoredOpportunity[];
  infeasible: ScoredOpportunity[];
  suspicious: ScoredOpportunity[];
  informational: ScoredOpportunity[];
  meta: Record<string, any>;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}
