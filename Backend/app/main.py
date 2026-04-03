from fastapi import FastAPI
from contextlib import asynccontextmanager
from fastapi.middleware.cors import CORSMiddleware

from app.api import user
from app.db.chroma import init_chroma


@asynccontextmanager
async def lifespan(app: FastAPI):
    print("🚀 App starting... Initializing ChromaDB")

    # ✅ IMPORTANT: wait for initialization (NO background)
    init_chroma()

    print("✅ ChromaDB Ready")
    yield

    print("🛑 App shutdown")


app = FastAPI(
    title="User Vector Storage",
    lifespan=lifespan
)


@app.get("/healthz")
def health_check():
    return {"status": "ok"}


@app.get("/")
def home():
    return {"message": "API is running"}


# ✅ Include router
app.include_router(user.router)


# ✅ CORS
origins = [
    "http://localhost:5173",
    "http://localhost:3000",
    "*"  # you can restrict later
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

print("🔥 app.main loaded")