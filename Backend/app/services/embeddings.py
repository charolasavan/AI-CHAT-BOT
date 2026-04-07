from google import genai
import os
from dotenv import load_dotenv

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

# Initialize client safely
_client = genai.Client(api_key=GEMINI_API_KEY) if GEMINI_API_KEY else None

# Simple in-memory cache (reduces API calls + faster response)
_embedding_cache = {}


def _embed_single(text: str) -> list:
    """Embed a single string using Gemini (stable model)."""
    try:
        res = _client.models.embed_content(
            model="gemini-embedding-001",  # ✅ CORRECT MODEL
            contents=text
        )
        return list(res.embeddings[0].values)

    except Exception as e:
        print(f"❌ Embedding error: {e}")
        return []


def _embed_batch(texts: list) -> list:
    """Embed multiple texts in a single API call for speed."""
    try:
        res = _client.models.embed_content(
            model="gemini-embedding-001",
            contents=texts
        )
        return [list(e.values) for e in res.embeddings]
    except Exception as e:
        print(f"⚠️ Batch embedding failed, falling back to sequential: {e}")
        return [_embed_single(t) for t in texts]


def get_embedding(text):
    """
    Generate embedding for text or list of texts.
    Uses batch API for lists (much faster file uploads).
    Includes caching for performance.
    """
    if not _client:
        raise RuntimeError("❌ GEMINI_API_KEY is missing.")

    # 🔁 If list of texts — use batch embedding
    if isinstance(text, list):
        # Split into cached vs uncached
        uncached_texts = [t for t in text if t not in _embedding_cache]

        if uncached_texts:
            batch_results = _embed_batch(uncached_texts)
            for t, emb in zip(uncached_texts, batch_results):
                _embedding_cache[t] = emb

        return [_embedding_cache.get(t, _embed_single(t)) for t in text]

    # 🧠 Use cache for single text
    if text in _embedding_cache:
        return _embedding_cache[text]

    embedding = _embed_single(text)

    # Save to cache
    _embedding_cache[text] = embedding

    return embedding