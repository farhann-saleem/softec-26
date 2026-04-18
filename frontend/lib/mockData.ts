import { RankResponse } from './types';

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
