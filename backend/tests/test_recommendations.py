import pytest
import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.recommendation_engine import compute_skill_gap


def test_skill_gap_finds_missing():
    user_skills = ["Python", "SQL"]
    job_skills = [
        {"skill_name": "Python", "is_required": True},
        {"skill_name": "SQL", "is_required": True},
        {"skill_name": "Docker", "is_required": True},
        {"skill_name": "AWS", "is_required": False},
    ]
    missing = compute_skill_gap(user_skills, job_skills)
    missing_names = [m['skill'] for m in missing]
    assert "Docker" in missing_names
    assert "AWS" in missing_names
    assert "Python" not in missing_names


def test_skill_gap_priority_ordering():
    user_skills = ["Python"]
    job_skills = [
        {"skill_name": "Docker", "is_required": True},
        {"skill_name": "Kubernetes", "is_required": False},
    ]
    missing = compute_skill_gap(user_skills, job_skills)
    assert missing[0]['skill'] == "Docker"  # Required skills first
    assert missing[0]['priority'] > missing[1]['priority']


def test_skill_gap_no_gaps():
    user_skills = ["Python", "SQL"]
    job_skills = [
        {"skill_name": "Python", "is_required": True},
        {"skill_name": "sql", "is_required": True},
    ]
    missing = compute_skill_gap(user_skills, job_skills)
    assert len(missing) == 0


def test_skill_gap_case_insensitive():
    user_skills = ["python", "REACT"]
    job_skills = [
        {"skill_name": "Python", "is_required": True},
        {"skill_name": "React", "is_required": True},
    ]
    missing = compute_skill_gap(user_skills, job_skills)
    assert len(missing) == 0
