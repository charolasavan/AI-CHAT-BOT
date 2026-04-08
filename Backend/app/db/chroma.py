import chromadb
import os
from dotenv import load_dotenv

load_dotenv()

client = None
collection = None

CHROMA_API_KEY = os.getenv("CHROMA_DB_API_KEY")
CHROMA_TENANT = os.getenv("CHROMA_TENANT")
CHROMA_DB_NAME = os.getenv("CHROMA_DATABASE", "TestDemoDB")
CHROMA_COLLECTION = os.getenv("CHROMA_COLLECTION", "GeminiVectorDB")


def init_chroma():
    global client, collection

    if client is not None:
        return  # already initialized

    print("🔍 Initializing ChromaDB...")

    # Debug logs
    print("API KEY:", "✅ Found" if CHROMA_API_KEY else "❌ Missing")
    print("TENANT:", CHROMA_TENANT if CHROMA_TENANT else "❌ Missing")

    # 👉 Try Cloud
    if CHROMA_API_KEY and CHROMA_TENANT:
        try:
            print(f"🔄 Connecting to Cloud | tenant={CHROMA_TENANT}")

            client = chromadb.CloudClient(
                api_key=CHROMA_API_KEY,
                tenant=CHROMA_TENANT,
                database=CHROMA_DB_NAME,
            )

            collection = client.get_or_create_collection(
                name=CHROMA_COLLECTION,
                metadata={"hnsw:space": "cosine"}
            )

            print("✅ Chroma Cloud connected")
            return

        except Exception as e:
            print(f"❌ Cloud failed: {e}")
            print("⚠️ Switching to LOCAL DB...")

    # 👉 Local fallback
    try:
        client = chromadb.Client()
        collection = client.get_or_create_collection(
            name=CHROMA_COLLECTION,
            metadata={"hnsw:space": "cosine"}
        )

        print("✅ Local ChromaDB ready")

    except Exception as e:
        raise RuntimeError(f"❌ ChromaDB failed completely: {e}") from e


def get_chroma_collection():
    global collection

    if collection is None:
        raise RuntimeError(
            "❌ Chroma not initialized. Call init_chroma() at startup."
        )

    return collection