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


def get_embedding(text):
    """
    Generate embedding for text or list of texts.
    Includes caching for performance.
    """
    if not _client:
        raise RuntimeError("❌ GEMINI_API_KEY is missing.")

    # 🔁 If list of texts
    if isinstance(text, list):
        return [get_embedding(t) for t in text]

    # 🧠 Use cache
    if text in _embedding_cache:
        return _embedding_cache[text]

    embedding = _embed_single(text)

    # Save to cache
    _embedding_cache[text] = embedding

    return embedding