import pytest
import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.embedding_service import encode_text, encode_skills, encode_batch, EMBEDDING_DIM


def test_encode_text_dimension():
    vec = encode_text("Python developer with SQL experience")
    assert len(vec) == EMBEDDING_DIM


def test_encode_skills():
    vec = encode_skills(["Python", "SQL", "Docker"])
    assert len(vec) == EMBEDDING_DIM


def test_encode_batch():
    texts = ["Python developer", "Java engineer", "Data scientist"]
    vecs = encode_batch(texts)
    assert len(vecs) == 3
    assert all(len(v) == EMBEDDING_DIM for v in vecs)


def test_similar_texts_closer():
    import numpy as np
    v1 = np.array(encode_text("Python machine learning engineer"))
    v2 = np.array(encode_text("ML Python developer"))
    v3 = np.array(encode_text("Italian pasta recipe"))

    sim_12 = np.dot(v1, v2) / (np.linalg.norm(v1) * np.linalg.norm(v2))
    sim_13 = np.dot(v1, v3) / (np.linalg.norm(v1) * np.linalg.norm(v3))

    assert sim_12 > sim_13  # Related texts should be more similar
