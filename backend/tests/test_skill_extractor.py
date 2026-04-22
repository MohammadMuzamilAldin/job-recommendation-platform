import pytest
import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.skill_extractor import extract_skills


def test_extract_basic_skills():
    text = "We need a developer with Python, SQL, and React experience."
    skills = extract_skills(text)
    skills_lower = [s.lower() for s in skills]
    assert "python" in skills_lower
    assert "sql" in skills_lower
    assert "react" in skills_lower


def test_extract_ml_skills():
    text = "Machine Learning engineer with TensorFlow and PyTorch experience."
    skills = extract_skills(text)
    skills_lower = [s.lower() for s in skills]
    assert "machine learning" in skills_lower


def test_extract_empty():
    skills = extract_skills("")
    assert skills == []


def test_extract_no_skills():
    text = "The quick brown fox jumps over the lazy dog."
    skills = extract_skills(text)
    assert len(skills) == 0


def test_extract_deduplication():
    text = "Python and python and PYTHON are all the same."
    skills = extract_skills(text)
    python_count = sum(1 for s in skills if s.lower() == "python")
    assert python_count == 1


def test_extract_cloud_skills():
    text = "Experience with AWS, Docker, Kubernetes, and CI/CD pipelines."
    skills = extract_skills(text)
    skills_lower = [s.lower() for s in skills]
    assert "aws" in skills_lower
    assert "docker" in skills_lower
