import yaml
import os
from Levenshtein import distance as levenshtein_distance

_dir = os.path.dirname(os.path.abspath(__file__))

with open(os.path.join(_dir, "fixtures", "known_domains.yaml")) as f:
    _known = yaml.safe_load(f)

TRUSTED_DOMAINS = _known["trusted_domains"]

RED_FLAG_KEYWORDS = [
    "processing fee",
    "registration fee",
    "unsolicited selection",
    "congratulations you've been chosen",
    "congratulations you have been chosen",
    "wire transfer",
    "bank details",
    "advance payment",
    "pay to apply",
    "western union",
    "money gram",
    "moneygram",
]


def extract_domain(sender: str) -> str:
    """Extract domain from email sender string like 'Name <email@domain.com>' or 'email@domain.com'."""
    if "<" in sender and ">" in sender:
        email = sender.split("<")[1].split(">")[0]
    elif "@" in sender:
        email = sender.strip()
    else:
        return sender.strip().lower()
    return email.split("@")[-1].lower()


def check_domain_lookalike(sender_domain: str) -> tuple[bool, str | None]:
    """Check if sender domain is a lookalike of a trusted domain.
    Returns (is_lookalike, matched_trusted_domain).

    Checks:
    1. Levenshtein distance <= 2 (typo-squatting)
    2. Domain contains a trusted org's name but isn't the real domain (impersonation)
    """
    for trusted in TRUSTED_DOMAINS:
        if sender_domain == trusted:
            return False, None  # exact match = trusted
        dist = levenshtein_distance(sender_domain, trusted)
        if dist <= 2:
            return True, trusted
        # Check if sender domain contains the org name from trusted domain
        # e.g. "hec-scholarships.info" contains "hec" from "hec.gov.pk"
        trusted_org = trusted.split(".")[0]  # "hec", "usefp", "daad", etc.
        if len(trusted_org) >= 3 and trusted_org in sender_domain and sender_domain != trusted:
            return True, trusted
    return False, None


def detect_red_flags(email_body: str) -> list[str]:
    """Detect red-flag keywords in email body."""
    body_lower = email_body.lower()
    flags = []
    for keyword in RED_FLAG_KEYWORDS:
        if keyword in body_lower:
            flags.append(keyword)
    return flags


def evaluate_trust(sender: str, email_body: str) -> dict:
    """Full trust evaluation. Returns sender_auth_ok, red_flag_count, red_flags, is_lookalike."""
    domain = extract_domain(sender)
    is_lookalike, matched = check_domain_lookalike(domain)
    red_flags = detect_red_flags(email_body)

    # sender_auth_ok: True if domain is exactly a trusted domain
    sender_auth_ok = domain in TRUSTED_DOMAINS

    return {
        "sender_auth_ok": sender_auth_ok,
        "is_lookalike": is_lookalike,
        "lookalike_match": matched,
        "red_flag_count": len(red_flags),
        "red_flags": red_flags,
        "domain": domain,
    }
