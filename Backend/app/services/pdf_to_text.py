import fitz
import re
import csv
import io


# ===============================
# 📂 Extract File Text (In-Memory)
# ===============================
def extract_file_text_from_bytes(file_bytes: bytes, filename: str):
    """Extract text from file bytes without saving to disk."""
    ext = filename.rsplit(".", 1)[-1].lower() if "." in filename else ""

    if ext == "pdf":
        return extract_pdf_from_bytes(file_bytes)

    elif ext == "txt":
        return extract_txt_from_bytes(file_bytes)

    elif ext == "docx":
        return extract_docx_from_bytes(file_bytes)

    elif ext == "csv":
        return extract_csv_from_bytes(file_bytes)

    return []


# ===============================
# 📄 Extract PDF (from bytes)
# ===============================
def extract_pdf_from_bytes(file_bytes: bytes):
    doc = fitz.open(stream=file_bytes, filetype="pdf")
    text = ""

    for page in doc:
        text += page.get_text("text") + " "

    doc.close()
    return process_text(text)


# ===============================
# 📄 Extract TXT (from bytes)
# ===============================
def extract_txt_from_bytes(file_bytes: bytes):
    text = file_bytes.decode("utf-8", errors="ignore")
    return process_text(text)


# ===============================
# 📄 Extract DOCX (from bytes)
# ===============================
def extract_docx_from_bytes(file_bytes: bytes):
    try:
        from docx import Document
        doc = Document(io.BytesIO(file_bytes))
        text = " ".join([p.text for p in doc.paragraphs if p.text.strip()])
        return process_text(text)
    except ImportError:
        print("⚠️ python-docx not installed. Install with: pip install python-docx")
        return []
    except Exception as e:
        print(f"❌ DOCX extraction error: {e}")
        return []


# ===============================
# 📄 Extract CSV (from bytes)
# ===============================
def extract_csv_from_bytes(file_bytes: bytes):
    try:
        text_content = file_bytes.decode("utf-8", errors="ignore")
        reader = csv.reader(io.StringIO(text_content))
        rows = [" | ".join(row) for row in reader if any(row)]
        text = "\n".join(rows)
        return process_text(text)
    except Exception as e:
        print(f"❌ CSV extraction error: {e}")
        return []


# ===============================
# 🧹 Clean + Chunk
# ===============================
def process_text(text: str):
    if not text.strip():
        return []

    text = clean_text(text)
    return chunk_text(text)


def clean_text(text: str):
    text = text.replace("\x0c", " ")
    text = re.sub(r"[\r\n\t]+", " ", text)
    text = re.sub(r"\s{2,}", " ", text)
    return text.strip()


# ===============================
# ✂ Smart Chunking (No NLTK)
# ===============================
def chunk_text(text: str, chunk_size: int = 500):
    """
    Splits text into semantic chunks without NLTK.
    Uses sentence boundary regex.
    """

    # Split by sentence endings
    sentences = re.split(r'(?<=[.!?])\s+', text)

    chunks = []
    current_chunk = ""

    for sentence in sentences:
        if len(current_chunk) + len(sentence) <= chunk_size:
            current_chunk += " " + sentence
        else:
            if current_chunk:
                chunks.append(current_chunk.strip())
            current_chunk = sentence

    if current_chunk:
        chunks.append(current_chunk.strip())

    return chunks