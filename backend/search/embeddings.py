from sentence_transformers import SentenceTransformer
import numpy as np

_model = None

def _get_model():
    global _model
    if _model is None:
        _model = SentenceTransformer('all-MiniLM-L6-v2')
    return _model

def generate_embedding(text):
    return _get_model().encode(text, convert_to_numpy=True)

def generate_embeddings_batch(texts):
    return _get_model().encode(texts, convert_to_numpy=True,
                               batch_size=32, show_progress_bar=False)

def cosine_similarity(a, b):
    a, b = np.array(a), np.array(b)
    denom = np.linalg.norm(a) * np.linalg.norm(b)
    return float(np.dot(a, b) / denom) if denom else 0.0
