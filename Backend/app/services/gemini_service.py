import os
from typing import AsyncGenerator
from google import genai
from dotenv import load_dotenv

# ==========================================
# 🔹 Load Environment
# ==========================================
load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if not GEMINI_API_KEY:
    raise RuntimeError("GEMINI_API_KEY not found in environment variables")

# Create client
client = genai.Client(api_key=GEMINI_API_KEY)

MODEL_NAME = "gemini-2.0-flash"


# ==========================================
# 🔹 Streaming Response
# ==========================================
async def generate_gemini_stream(prompt: str) -> AsyncGenerator[str, None]:
    try:
        # In google-genai v1.x, generate_content_stream is an async generator — do NOT await it
        async for chunk in client.aio.models.generate_content_stream(
            model=MODEL_NAME,
            contents=prompt,
        ):
            if chunk.text:
                yield chunk.text

    except Exception as e:
        print("Gemini Stream Error:", e)
        yield f"⚠ Gemini failed: {str(e)}"