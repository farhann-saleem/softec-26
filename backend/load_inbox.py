"""Parse .eml files from /inbox/ directory."""

import os
import email
from email import policy
from schemas import EmailRaw


def parse_email_bytes(content: bytes) -> EmailRaw | None:
    """Parse email from bytes content. Returns EmailRaw or None if parsing fails."""
    try:
        msg = email.message_from_bytes(content, policy=policy.default)
        
        body = ""
        if msg.is_multipart():
            for part in msg.walk():
                if part.get_content_type() == "text/plain":
                    body = part.get_content()
                    break
        else:
            body = msg.get_content()
        
        return EmailRaw(
            id="temp",  # Will be reassigned by caller
            subject=str(msg.get("Subject", "No Subject")),
            sender=str(msg.get("From", "Unknown")),
            received_at=str(msg.get("Date", "")),
            body=body.strip() if isinstance(body, str) else str(body).strip(),
        )
    except Exception:
        return None


def load_eml_files(inbox_dir: str | None = None) -> list[EmailRaw]:
    """Load all .eml files from the inbox directory."""
    if inbox_dir is None:
        inbox_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "inbox")

    if not os.path.exists(inbox_dir):
        return []

    emails = []
    eml_files = sorted([f for f in os.listdir(inbox_dir) if f.endswith(".eml")])

    for i, filename in enumerate(eml_files):
        filepath = os.path.join(inbox_dir, filename)
        with open(filepath, "rb") as f:
            email_obj = parse_email_bytes(f.read())
            if email_obj:
                email_obj.id = f"email_{i+1:02d}"
                emails.append(email_obj)

    return emails
