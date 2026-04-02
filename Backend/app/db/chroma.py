import chromadb
import os
from dotenv import load_dotenv

# --- HOTFIX FOR CHROMADB 0.5.20 BUG ON CLOUD SERVERS ---
# The newer chromadb clients expect a '_type' field in the
# CollectionConfigurationInternal JSON from the Cloud API,
# but older cloud instances don't return it causing crashes.
try:
    from chromadb.api.configuration import CollectionConfigurationInternal
    _orig_from_json = CollectionConfigurationInternal.from_json

    @classmethod
    def _patched_from_json(cls, json_map):
        if isinstance(json_map, dict) and "_type" not in json_map:
            json_map["_type"] = cls.__name__
        return _orig_from_json(json_map)

    CollectionConfigurationInternal.from_json = _patched_from_json
except Exception as e:
    print(f"⚠️ Could not apply ChromaDB _type patch: {e}")
# --------------------------------------------------------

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

            # Try to get existing, or create a new one.
            try:
                collection = client.get_collection(name="TestVectoreDB")
                print("✅ Chroma Cloud: existing collection retrieved")
            except Exception as get_err:
                collection = client.create_collection(name="TestVectoreDB")
                print("✅ Chroma Cloud: new collection created")

        except Exception as e:
            print(f"❌ ChromaDB initialization failed: {e}")
            raise RuntimeError(f"ChromaDB could not be initialized: {e}") from e

def get_chroma_collection():  # FastAPI dependency
    if collection is None:
        raise RuntimeError("❌ Chroma collection not initialized")
    return collection
