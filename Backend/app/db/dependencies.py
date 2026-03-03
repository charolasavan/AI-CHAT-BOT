from app.db.chroma import get_chroma_collection as _get_chroma_collection

def get_chroma_collection():
    """Dependency for FastAPI."""
    return _get_chroma_collection()
