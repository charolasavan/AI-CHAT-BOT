from google import genai
import os
from dotenv import load_dotenv

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

if GEMINI_API_KEY:
    client = genai.Client(api_key=GEMINI_API_KEY)
else:
    client = None

def get_embedding(text):
    if not client:
        raise RuntimeError("GEMINI_API_KEY is missing. Cannot fetch embeddings.")
    
    if isinstance(text, list):
        res = client.models.embed_content(
            model='text-embedding-004',
            contents=text
        )
        return [e.values for e in res.embeddings]
    
    res = client.models.embed_content(
        model='text-embedding-004',
        contents=text
    )
    return res.embeddings[0].values