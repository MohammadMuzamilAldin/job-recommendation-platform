import os
import logging
import numpy as np
from pinecone import Pinecone
from app.embedding_service import encode_skills

logger = logging.getLogger(__name__)
_index = None


def _init_pinecone():
    global _index
    if _index is None:
        pc = Pinecone(api_key=os.getenv('PINECONE_API_KEY'))
        index_name = os.getenv('PINECONE_INDEX', 'job-embeddings')
        _index = pc.Index(index_name)
        logger.info(f"Connected to Pinecone index: {index_name}")
    return _index


def get_recommendations(user_skills: list[str], top_k: int = 50) -> list[dict]:
    """Get top-K job recommendations for a user's skill set."""
    index = _init_pinecone()
    query_vector = encode_skills(user_skills)

    # Query Pinecone for candidates
    results = index.query(vector=query_vector, top_k=top_k, include_metadata=True)

    if not results.matches:
        return []

    recommendations = []
    for m in results.matches:
        meta = m.metadata or {}
        recommendations.append({
            'job_id': m.id,
            'match_score': round(m.score, 4),
            'title': meta.get('title', 'Unknown'),
            'company': meta.get('company', 'Unknown'),
            'location': meta.get('location', 'Unknown'),
            'source': meta.get('source', 'Adzuna'),
            'required_skills': meta.get('skills', '').split(',') if meta.get('skills') else [],
        })

    return recommendations


def compute_skill_gap(user_skills: list[str], job_skills: list[dict]) -> list[dict]:
    """Compute missing skills between user profile and job requirements."""
    user_set = {s.lower().strip() for s in user_skills}
    missing = []
    for js in job_skills:
        skill_name = js.get('skill_name', '').lower().strip()
        if skill_name and skill_name not in user_set:
            priority = 2.0 if js.get('is_required', True) else 1.0
            missing.append({
                'skill': js['skill_name'],
                'priority': priority,
                'is_required': js.get('is_required', True),
            })
    missing.sort(key=lambda x: x['priority'], reverse=True)
    return missing
