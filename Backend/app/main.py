from fastapi import FastAPI
from contextlib import asynccontextmanager
from fastapi.middleware.cors import CORSMiddleware

from app.api import user
from app.db.chroma import init_chroma

@asynccontextmanager
async def lifespan(app: FastAPI):
    print("🚀 Initializing ChromaDB...")
    init_chroma()
    yield
    print("🛑 App shutdown")

app = FastAPI(
    title="User Vector Storage",
    lifespan=lifespan
)

# ✅ Include router
app.include_router(user.router)

# ✅ CORS for Vite + React
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

print("🔥 app.main loaded")
