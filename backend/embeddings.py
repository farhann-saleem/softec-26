"""Fit score computation using sentence-transformers MiniLM."""

import numpy as np

_model = None


def _get_model():
    global _model
    if _model is None:
        from sentence_transformers import SentenceTransformer
        _model = SentenceTransformer("all-MiniLM-L6-v2")
    return _model


def compute_fit(profile_text: str, email_text: str) -> float:
    """Compute cosine similarity between profile and email embeddings."""
    model = _get_model()
    embeddings = model.encode([profile_text, email_text])
    a, b = embeddings[0], embeddings[1]
    cos_sim = float(np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b) + 1e-8))
    return max(0.0, min(1.0, cos_sim))


def profile_to_text(profile) -> str:
    """Convert a Profile object to a text string for embedding."""
    parts = [
        f"Student: {profile.name}",
        f"University: {profile.university}",
        f"Degree: {profile.degree}, Semester {profile.semester}, CGPA {profile.cgpa}",
        f"Skills: {', '.join(profile.skills)}",
        f"Interests: {', '.join(profile.opportunity_type_preference)}",
        f"Location preference: {', '.join(profile.location_preference)}",
        f"Experience: {profile.past_experience}",
    ]
    if profile.financial_need:
        parts.append("Has financial need")
    if profile.first_generation:
        parts.append("First generation student")
    return ". ".join(parts)
