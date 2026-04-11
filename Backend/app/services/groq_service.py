import os
import json
import asyncio
from typing import AsyncGenerator
from groq import Groq
from dotenv import load_dotenv

# ==========================================
# 🔹 Load Environment
# ==========================================
load_dotenv()

# We look for GROQ_API_KEY, but fallback to GEMINI_API_KEY since user pasted Groq key there.
GROQ_API_KEY = os.getenv("GROQ_API_KEY") or os.getenv("GEMINI_API_KEY")
if not GROQ_API_KEY:
    raise RuntimeError("GROQ_API_KEY not found in environment variables")

# Create client
client = Groq(api_key=GROQ_API_KEY)

MODEL_NAME = "llama-3.1-8b-instant"

# ==========================================
# 🔹 Rate Limit Detection Helper
# ==========================================
def is_rate_limit_error(error: Exception) -> bool:
    """Check if the error is a Groq API rate limit / quota exceeded error."""
    error_str = str(error).lower()
    rate_limit_keywords = [
        "429",
        "resource exhausted",
        "quota",
        "rate limit",
        "too many requests",
    ]
    return any(keyword in error_str for keyword in rate_limit_keywords)

# ==========================================
# 🔹 Streaming Response
# ==========================================
async def generate_groq_stream(prompt: str, system_message: str = "You are an intelligent AI.") -> AsyncGenerator[str, None]:
    try:
        from fastapi.concurrency import run_in_threadpool
        
        def _get_stream():
            return client.chat.completions.create(
                model=MODEL_NAME,
                messages=[
                    {"role": "system", "content": system_message},
                    {"role": "user", "content": prompt}
                ],
                stream=True
            )

        stream = await run_in_threadpool(_get_stream)
        
        for chunk in stream:
            if chunk.choices[0].delta.content is not None:
                yield chunk.choices[0].delta.content
                await asyncio.sleep(0.01)

    except Exception as e:
        print("Groq Stream Error:", e)
        if is_rate_limit_error(e):
            yield "⚠ RATE_LIMIT_EXCEEDED"
        else:
            yield f"⚠ Groq failed: {str(e)}"
