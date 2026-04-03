from fastapi import FastAPI
from contextlib import asynccontextmanager
from fastapi.middleware.cors import CORSMiddleware

from app.api import user
from app.db.chroma import init_chroma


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

# ✅ CORS MUST be added FIRST — before routes — so it applies to ALL responses including 500 errors
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",               # local dev
        "https://aura-talk-ai.vercel.app",     # your frontend ✅
    ],
    allow_credentials=True,   # IMPORTANT for POST/file upload
    allow_methods=["*"],
    allow_headers=["*"],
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