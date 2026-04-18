import { EmailRaw, RankResponse } from './types';

// This will be populated from the backend's mock_response.json
// For now, empty defaults so the app can render
export const MOCK_RANK_RESPONSE: RankResponse = {
  ranked: [],
  infeasible: [],
  suspicious: [],
  informational: [],
  meta: {
    extraction_model: "deepseek-ai/DeepSeek-V3-0324",
    abba_brief_model: "Qwen/Qwen2.5-72B-Instruct",
  }
};

export const DEMO_PROFILE = {
  name: "Hamza Ahmed",
  university: "FAST-NUCES Lahore",
  degree: "BS Computer Science",
  semester: 6,
  cgpa: 3.42,
  skills: ["Python", "Machine Learning", "Web Dev", "English writing"],
  opportunity_type_preference: ["scholarship", "internship", "fellowship"],
  financial_need: true,
  first_generation: true,
  location_preference: ["Pakistan", "Germany", "UK", "USA"],
  available_hours_this_week: 8,
  existing_documents: {
    transcript_scan: true,
    passport_copy: true,
    LOR_Dr_Khan: false,
    LOR_Dr_Asim: false,
    LOR_Dr_Tariq: false,
    SOP_generic: false,
    GRE_score: false,
  },
  past_experience: "Web dev internship at local startup summer 2025",
};

export const DEMO_EMAILS: EmailRaw[] = [
  {
    id: "demo_email_01",
    sender: "opportunities@akdn.org",
    subject: "AKF ISP Summer Research Fellowship 2026 - Applications Open",
    received_at: "2026-04-18T09:00:00+05:00",
    body: "Summer research fellowship opportunity from AKF ISP. Deadline: May 3, 2026. Required documents include LOR, CV, and transcript.",
  },
  {
    id: "demo_email_02",
    sender: "careers@systemsltd.com",
    subject: "Systems Limited - Summer Internship Program 2026 (Lahore)",
    received_at: "2026-04-17T14:30:00+05:00",
    body: "Systems Limited internship in Lahore. Deadline: May 9, 2026. CV required for application.",
  },
  {
    id: "demo_email_03",
    sender: "info@daad.de",
    subject: "DAAD Summer School 2026 - Artificial Intelligence & Society (Germany)",
    received_at: "2026-04-16T10:00:00+05:00",
    body: "DAAD summer school in Germany. Deadline: May 18, 2026. Required documents: LOR, transcript, CV, and SOP.",
  },
  {
    id: "demo_email_04",
    sender: "pakistan@chevening.org",
    subject: "Chevening Scholarship Info Session - Lahore Campus Visit",
    received_at: "2026-04-15T11:00:00+05:00",
    body: "Informational session announcement for Chevening. No application in this email.",
  },
  {
    id: "demo_email_05",
    sender: "admissions@lums.edu.pk",
    subject: "LUMS MBA Merit Scholarship 2026 - Full Tuition Coverage",
    received_at: "2026-04-14T09:00:00+05:00",
    body: "MBA scholarship with full tuition coverage. Deadline: June 30, 2026. Requires GRE, LOR, CV, SOP, and transcript.",
  },
  {
    id: "demo_email_06",
    sender: "info@usefp.org",
    subject: "Fulbright Scholarship 2027-28 - Early Preparation Reminder",
    received_at: "2026-04-13T08:00:00+05:00",
    body: "Early reminder for Fulbright 2027-28. Deadline: August 15, 2026. Requires three LORs, GRE, SOP, transcript, passport copy, and TOEFL.",
  },
  {
    id: "demo_email_07",
    sender: "events@unstop.com",
    subject: "Code Rush Hackathon - This Friday! Cash Prizes Worth Rs 500,000",
    received_at: "2026-04-14T16:00:00+05:00",
    body: "Hackathon announcement with relative deadline this Friday and prize details.",
  },
  {
    id: "demo_email_08",
    sender: "hr@techvista.pk",
    subject: "Paid Internship Opportunity - Tech Company (Lahore)",
    received_at: "2026-04-16T15:00:00+05:00",
    body: "Paid internship opportunity in Lahore with rolling applications. CV requested.",
  },
  {
    id: "demo_email_09",
    sender: "awards@skylineglobalscholarship.org",
    subject: "CONGRATULATIONS! You Have Been Selected for the Skyline Global Scholarship 2026",
    received_at: "2026-04-17T03:00:00+05:00",
    body: "Suspicious scholarship selection email requesting processing fee and urgent payment details.",
  },
  {
    id: "demo_email_10",
    sender: "scholarships@hec-scholarships.info",
    subject: "HEC Scholarship 2026 - Urgent Action Required",
    received_at: "2026-04-16T02:00:00+05:00",
    body: "Urgent scholarship email from a lookalike HEC domain.",
  },
  {
    id: "demo_email_11",
    sender: "scholarships@oic-oci.org",
    subject: "OIC-LDC Scholarship for Students from Balochistan 2026",
    received_at: "2026-04-15T09:00:00+05:00",
    body: "Scholarship for students from Balochistan. Deadline: June 1, 2026. Requires domicile, income certificate, and transcript.",
  },
  {
    id: "demo_email_12",
    sender: "newsletter@globalscholars.net",
    subject: "Global Scholars Network - Rising Stars Program",
    received_at: "2026-04-14T10:00:00+05:00",
    body: "Adversarial testimonial-heavy email where quoted dates should not be treated as real deadlines.",
  },
  {
    id: "demo_email_13",
    sender: "info@hec.gov.pk",
    subject: "HEC اسکالرشپ 2026 - Need-Based Scholarship for Undergraduate Students",
    received_at: "2026-04-18T08:00:00+05:00",
    body: "Need-based undergraduate scholarship email in Urdu-English mix. Deadline: May 25, 2026. Documents include transcript, CNIC, and photographs.",
  },
];
