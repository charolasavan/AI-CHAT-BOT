import chromadb
import os
from dotenv import load_dotenv

load_dotenv()

client = None
collection = None

def init_chroma():
    global client, collection

    if client is None:
        try:
            client = chromadb.CloudClient(
                api_key=os.getenv("CHROMA_DB_API_KEY"),
                tenant="669879d1-716c-4f07-9ade-2ac379fb2ffe",
                database="TestDemoDB"
            )

            # Use get_collection first; fall back to create_collection
            # to avoid the _type KeyError in get_or_create_collection
            # when the Cloud server returns an older config JSON format.
            try:
                collection = client.get_collection(name="TestVectoreDB")
                print("✅ Chroma Cloud: existing collection retrieved")
            except Exception:
                collection = client.create_collection(name="TestVectoreDB")
                print("✅ Chroma Cloud: new collection created")

        except Exception as e:
            print(f"❌ ChromaDB initialization failed: {e}")
            raise RuntimeError(f"ChromaDB could not be initialized: {e}") from e

def get_chroma_collection():  # FastAPI dependency
    if collection is None:
        raise RuntimeError("❌ Chroma collection not initialized")
    return collection
