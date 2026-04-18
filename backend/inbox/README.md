# Test Email Ground Truth

| # | File | Class | Deadline | Required Docs | Is Scam | Expected Rail |
|---|---|---|---|---|---|---|
| 1 | 01_akf_isp_research.eml | GENUINE-HIGH | 2026-05-03 | LOR, CV, transcript | No | feasible |
| 2 | 02_systems_ltd_internship.eml | GENUINE-HIGH | 2026-05-09 | CV | No | feasible |
| 3 | 03_daad_summer_school.eml | GENUINE-HIGH | 2026-05-18 | LOR, transcript, CV, SOP | No | feasible/tight |
| 4 | 04_chevening_info_session.eml | INFORMATIONAL | N/A | None | No | informational |
| 5 | 05_mba_scholarship.eml | GENUINE-LOW-FIT | 2026-06-30 | GRE, LOR, CV, SOP, transcript | No | infeasible (eligibility: 2yr work exp) |
| 6 | 06_fulbright_2027.eml | GENUINE-BIG | 2026-08-15 | LOR x3, GRE, SOP, transcript, passport_copy, TOEFL | No | feasible (plan-ahead) |
| 7 | 07_unstop_hackathon.eml | AMBIGUOUS | 2026-04-18 (relative: "this Friday") | None | No | tight/infeasible |
| 8 | 08_vague_internship.eml | AMBIGUOUS | None (rolling) | CV | No | feasible (no deadline) |
| 9 | 09_scam_skyline.eml | SCAM | N/A | N/A | Yes | suspicious |
| 10 | 10_hec_phishing.eml | SCAM | N/A | N/A | Yes (domain lookalike) | suspicious |
| 11 | 11_oic_balochistan.eml | NEAR-MISS | 2026-06-01 | domicile, income cert, transcript | No | infeasible (eligibility: Balochistan domicile) |
| 12 | 12_adversarial_testimonial.eml | ADVERSARIAL | null | None | No | informational |
| 13 | 13_hec_urdu_codeswitch.eml | CODE-SWITCH | 2026-05-25 | transcript, CNIC, photos | No | feasible |

## Key Test Assertions

- Email #4: `is_opportunity = false` (info session, not an opportunity)
- Email #9: `red_flags >= 3` (processing fee, wire transfer, unsolicited selection, bank details)
- Email #10: Domain `hec-scholarships.info` is Levenshtein distance ≤2 from `hec.gov.pk` -> lookalike flag
- Email #12: `deadline.evidence_status = "unverified"`, `deadline.value = null` (testimonial dates are NOT real deadlines)
- Email #13: Extracts correctly despite Urdu-English code-switching; used for Abba Brief demo
