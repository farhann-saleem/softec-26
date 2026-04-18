import { RankResponse, Profile, EmailRaw, ScoredOpportunity } from './types';
import { DEMO_EMAILS } from './mockData';

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export async function fetchInbox(): Promise<EmailRaw[]> {
  try {
    const res = await fetch(`${API_URL}/inbox`);
    if (!res.ok) throw new Error("Failed to fetch inbox");
    const data = await res.json();
    return data.emails?.length ? data.emails : DEMO_EMAILS;
  } catch {
    return DEMO_EMAILS;
  }
}

export async function rankOpportunities(profile: Profile, emails: EmailRaw[]): Promise<RankResponse> {
  const res = await fetch(`${API_URL}/rank`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ profile, emails })
  });
  if (!res.ok) throw new Error("Ranking failed");
  return res.json();
}

export async function rankOneEmail(
  profile: Profile,
  email: EmailRaw
): Promise<{ opportunity: ScoredOpportunity; rail: string }> {
  const res = await fetch(`${API_URL}/rank_one`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ profile, email })
  });
  if (!res.ok) throw new Error(`Failed to process email: ${email.subject}`);
  return res.json();
}

export async function getAbbaBrief(
  opportunityId: string,
  opportunityData: ScoredOpportunity,
  studentName: string
): Promise<{ urdu_text: string; english_backtranslation: string }> {
  const res = await fetch(`${API_URL}/abba_brief`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      opportunity_id: opportunityId,
      opportunity_data: opportunityData,
      student_name: studentName,
    })
  });
  if (!res.ok) throw new Error("Abba Brief generation failed");
  return res.json();
}

export async function chatWithCopilot(
  message: string,
  opportunity: ScoredOpportunity | null,
  profile: Profile | null,
  allOpportunities: ScoredOpportunity[] = []
): Promise<string> {
  try {
    // Build a compact summary of all opportunities for context
    const opportunitySummaries = allOpportunities.map(o => ({
      title: o.title,
      sender: o.sender_org,
      rail: o.rail,
      score: o.score?.total ?? 0,
      deadline: o.deadline?.value || null,
      runway_days: o.runway?.runway_days ?? null,
      type: o.opportunity_type,
      trust_score: o.trust_score,
      red_flags: o.red_flags,
      docs_needed: o.required_documents.map(d => d.doc_type),
    }));

    const res = await fetch(`${API_URL}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message,
        opportunity,
        profile,
        all_opportunities: opportunitySummaries,
      })
    });
    if (!res.ok) throw new Error("Chat failed");
    const data = await res.json();
    return data.response;
  } catch {
    return "I'm having trouble connecting to the AI. Please try again.";
  }
}

export async function uploadEmails(files: File[]): Promise<{ 
  emails: EmailRaw[]; 
  errors: { file: string; error: string }[]; 
  count: number 
}> {
  try {
    const formData = new FormData();
    files.forEach(file => {
      formData.append("files", file);
    });

    const res = await fetch(`${API_URL}/upload`, {
      method: "POST",
      body: formData,
    });
    if (!res.ok) throw new Error("Upload failed");
    return res.json();
  } catch (error) {
    throw new Error(`File upload failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}
