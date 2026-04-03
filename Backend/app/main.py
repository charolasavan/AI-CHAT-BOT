from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from contextlib import asynccontextmanager
from fastapi.middleware.cors import CORSMiddleware
import traceback

from app.api import user
from app.db.chroma import init_chroma

# ✅ Allowed origins list (keep in sync with CORSMiddleware below)
ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "https://aura-talk-ai.vercel.app",
]


@asynccontextmanager
async def lifespan(app: FastAPI):
    print("🚀 App starting... Initializing ChromaDB")
    init_chroma()
    print("✅ ChromaDB Ready")
    yield
    print("🛑 App shutdown")


app = FastAPI(
    title="User Vector Storage",
    lifespan=lifespan
)

# ✅ CORS middleware — must be registered BEFORE routes
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ✅ Global exception handler — injects CORS headers even on 500 crashes
# This prevents the browser from seeing "No Access-Control-Allow-Origin"
# when the server throws an unhandled exception.
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    origin = request.headers.get("origin", "")
    headers = {}
    if origin in ALLOWED_ORIGINS:
        headers["Access-Control-Allow-Origin"] = origin
        headers["Access-Control-Allow-Credentials"] = "true"

    print(f"❌ Unhandled exception on {request.url}:\n{traceback.format_exc()}")
    return JSONResponse(
        status_code=500,
        content={"detail": f"Internal server error: {str(exc)}"},
        headers=headers,
    )


# ✅ Routes
@app.get("/healthz")
def health_check():
    return {"status": "ok"}


@app.get("/")
def home():
    return {"message": "API is running"}


# ✅ Include user router
app.include_router(user.router)

print("🔥 app.main loaded")