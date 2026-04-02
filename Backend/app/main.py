from fastapi import FastAPI
from contextlib import asynccontextmanager
from fastapi.middleware.cors import CORSMiddleware

from app.api import user
from app.db.chroma import init_chroma

import asyncio

@asynccontextmanager
async def lifespan(app: FastAPI):
    print("🚀 App starting... Scheduling ChromaDB init in background.")
    # Run ChromaDB initialization in the background so it doesn't block the port binding!
    loop = asyncio.get_event_loop()
    loop.run_in_executor(None, init_chroma)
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

import os

# ✅ CORS for Vite + React (Local and Production Vercel)
origins = [
    "http://localhost:5173",
    "http://localhost:3000",
    "*"  # Allow all for easy Vercel deployment (or replace with your specific vercel domain)
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=False, # Changed to False to allow wildcard origins
    allow_methods=["*"],
    allow_headers=["*"],
)

print("🔥 app.main loaded")
