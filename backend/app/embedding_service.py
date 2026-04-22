import logging
from sentence_transformers import SentenceTransformer

logger = logging.getLogger(__name__)

_model = None
MODEL_NAME = "all-MiniLM-L6-v2"
EMBEDDING_DIM = 384


def _init_model():
    global _model
    if _model is None:
        logger.info(f"Loading Sentence-BERT model: {MODEL_NAME}...")
        _model = SentenceTransformer(MODEL_NAME)
        logger.info("Model loaded successfully")
    return _model


def encode_text(text: str) -> list[float]:
    """Encode a single text string into a 384-dim embedding vector."""
    model = _init_model()
    embedding = model.encode(text, convert_to_numpy=True)
    return embedding.tolist()


def encode_skills(skills: list[str]) -> list[float]:
    """Encode a list of skills into a single embedding by joining them."""
    combined = ", ".join(skills)
    return encode_text(combined)


def encode_batch(texts: list[str], batch_size: int = 32) -> list[list[float]]:
    """Encode a batch of texts into embeddings."""
    model = _init_model()
    embeddings = model.encode(texts, batch_size=batch_size, convert_to_numpy=True)
    return embeddings.tolist()
