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
# 🔹 Rate Limit Detection Helper
# ==========================================
def is_rate_limit_error(error: Exception) -> bool:
    """Check if the error is a Gemini API rate limit / quota exceeded error."""
    error_str = str(error).lower()
    rate_limit_keywords = [
        "429",
        "resource exhausted",
        "resourceexhausted",
        "quota",
        "rate limit",
        "too many requests",
    ]
    return any(keyword in error_str for keyword in rate_limit_keywords)


# ==========================================
# 🔹 Streaming Response
# ==========================================
async def generate_gemini_stream(prompt: str) -> AsyncGenerator[str, None]:
    try:
        from fastapi.concurrency import run_in_threadpool
        # Using synchronous generation to bypass SDK's async streaming bug
        response = await run_in_threadpool(
            client.models.generate_content,
            model=MODEL_NAME,
            contents=prompt,
        )
        if response.text:
            text = response.text
            # Artificially yield chunks for streaming UX
            chunk_size = 30
            for i in range(0, len(text), chunk_size):
                yield text[i:i+chunk_size]
                import asyncio
                await asyncio.sleep(0.02)

    except Exception as e:
        print("Gemini Stream Error:", e)
        if is_rate_limit_error(e):
            yield "⚠ RATE_LIMIT_EXCEEDED"
        else:
            yield f"⚠ Gemini failed: {str(e)}"