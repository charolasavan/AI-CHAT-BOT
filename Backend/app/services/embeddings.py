from sentence_transformers import SentenceTransformer
import torch

MODEL_NAME = "all-MiniLM-L6-v2"

device = "cuda" if torch.cuda.is_available() else "cpu"

model = SentenceTransformer(MODEL_NAME, device=device)

def get_embedding(text):
    if isinstance(text, list):
        return model.encode(
            text,
            batch_size=32,
            normalize_embeddings=True
        ).tolist()

    return model.encode(
        text,
        normalize_embeddings=True
    ).tolist()