from google import genai
import os
from dotenv import load_dotenv

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

if GEMINI_API_KEY:
    _client = genai.Client(api_key=GEMINI_API_KEY)
else:
    _client = None


def _embed_single(text: str) -> list:
    """Embed a single string using Gemini text-embedding-004."""
    res = _client.models.embed_content(
        model='text-embedding-004',
        contents=text
    )
    return list(res.embeddings[0].values)


def get_embedding(text):
    if not _client:
        raise RuntimeError("GEMINI_API_KEY is missing. Cannot fetch embeddings.")

    # Handle list of strings — embed one at a time for compatibility
    if isinstance(text, list):
        return [_embed_single(t) for t in text]

    # Single string
    return _embed_single(text)