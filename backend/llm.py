import os
import random
from openai import OpenAI
import instructor
from dotenv import load_dotenv

load_dotenv()

FEATHERLESS_URL = "https://api.featherless.ai/v1"
DEEPSEEK_MODEL = "deepseek-ai/DeepSeek-V3-0324"
QWEN_MODEL = "Qwen/Qwen2.5-72B-Instruct"

_api_keys = [
    os.getenv("FEATHERLESS_API_KEY_F1", ""),
    os.getenv("FEATHERLESS_API_KEY_F2", ""),
    os.getenv("FEATHERLESS_API_KEY_F3", ""),
    os.getenv("FEATHERLESS_API_KEY_F4", ""),
]
_api_keys = [k for k in _api_keys if k]


def _get_key() -> str:
    if not _api_keys:
        raise RuntimeError("No FEATHERLESS_API_KEY set in .env")
    return random.choice(_api_keys)


def get_instructor_client():
    client = OpenAI(
        base_url=FEATHERLESS_URL,
        api_key=_get_key(),
    )
    return instructor.from_openai(client, mode=instructor.Mode.JSON)


def get_raw_client():
    return OpenAI(
        base_url=FEATHERLESS_URL,
        api_key=_get_key(),
    )


def extract_opportunity(email_body: str, response_model):
    client = get_instructor_client()
    return client.chat.completions.create(
        model=DEEPSEEK_MODEL,
        temperature=0,
        max_retries=2,
        response_model=response_model,
        messages=[
            {
                "role": "system",
                "content": (
                    "You are extracting structured fields from opportunity emails.\n"
                    "For EVERY field you return, include:\n"
                    "  - source_quote: the EXACT substring from email_body\n"
                    "  - source_offset: [start_char, end_char] integers such that email_body[start:end] == source_quote\n"
                    "  - evidence_status: always 'verified' when you are certain\n\n"
                    "Rules:\n"
                    "1. Never invent a deadline. If unsure, return null for deadline value.\n"
                    "2. Distinguish testimonials and winner quotes from actual requirements. "
                    "A quote from a past winner saying 'deadline March 15' is NOT the actual deadline.\n"
                    "3. required_documents must each have their own quote + offset.\n"
                    "4. Return strict JSON matching the schema.\n"
                    "5. is_opportunity should be false for newsletters, info sessions, and non-actionable emails.\n"
                    "6. For source_offset, count characters from the very start of email_body (index 0)."
                ),
            },
            {
                "role": "user",
                "content": f"Extract structured opportunity data from this email body:\n\n{email_body}",
            },
        ],
    )


def classify_email(email_body: str, subject: str, response_model):
    client = get_instructor_client()
    return client.chat.completions.create(
        model=DEEPSEEK_MODEL,
        temperature=0,
        max_retries=2,
        response_model=response_model,
        messages=[
            {
                "role": "system",
                "content": (
                    "Classify whether this email contains a real, actionable opportunity "
                    "(scholarship, internship, fellowship, competition, admission) or is just "
                    "informational (newsletter, info session invite, general announcement). "
                    "Return is_opportunity=true only if the email contains a specific opportunity "
                    "a student can apply to with a clear action step."
                ),
            },
            {
                "role": "user",
                "content": f"Subject: {subject}\n\nBody:\n{email_body}",
            },
        ],
    )


def generate_urdu_brief(title: str, org: str, deadline: str, stipend: str,
                        fit_summary: str, student_name: str) -> dict:
    client = get_raw_client()
    import json
    response = client.chat.completions.create(
        model=QWEN_MODEL,
        temperature=0,
        messages=[
            {
                "role": "system",
                "content": (
                    "You are writing a 60-word Urdu paragraph for the parent of a "
                    "Pakistani university student. Use simple, respectful Urdu (not literary). "
                    "Cover: what the opportunity is, what it funds, deadline, why it's a good "
                    "fit for the student. No technical jargon. Do not romanize. "
                    "Output JSON: {\"urdu_text\": \"...\", \"english_backtranslation\": \"...\"}"
                ),
            },
            {
                "role": "user",
                "content": (
                    f"Opportunity title: {title}\n"
                    f"Organization: {org}\n"
                    f"Deadline: {deadline}\n"
                    f"Funds: {stipend}\n"
                    f"Fit reasons: {fit_summary}\n"
                    f"Student name: {student_name}\n\n"
                    "Output JSON:"
                ),
            },
        ],
    )
    text = response.choices[0].message.content.strip()
    # Try to parse JSON from the response
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        # Try to extract JSON from markdown code block
        if "```" in text:
            json_str = text.split("```")[1]
            if json_str.startswith("json"):
                json_str = json_str[4:]
            return json.loads(json_str.strip())
        return {"urdu_text": text, "english_backtranslation": ""}
