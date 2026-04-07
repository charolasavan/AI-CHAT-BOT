import fitz
import re
import os
import csv


# ===============================
# 📂 Extract File Text
# ===============================
def extract_file_text(file_path: str):
    ext = os.path.splitext(file_path)[1].lower()

    if ext == ".pdf":
        return extract_pdf_text(file_path)

    elif ext == ".txt":
        return extract_txt_text(file_path)

    elif ext == ".docx":
        return extract_docx_text(file_path)

    elif ext == ".csv":
        return extract_csv_text(file_path)

    return []


# ===============================
# 📄 Extract PDF
# ===============================
def extract_pdf_text(file_path: str):
    doc = fitz.open(file_path)
    text = ""

    for page in doc:
        text += page.get_text("text") + " "

    doc.close()

    return process_text(text)


# ===============================
# 📄 Extract TXT
# ===============================
def extract_txt_text(file_path: str):
    with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
        text = f.read()

    return process_text(text)


# ===============================
# 📄 Extract DOCX
# ===============================
def extract_docx_text(file_path: str):
    try:
        from docx import Document
        doc = Document(file_path)
        text = " ".join([p.text for p in doc.paragraphs if p.text.strip()])
        return process_text(text)
    except ImportError:
        print("⚠️ python-docx not installed. Install with: pip install python-docx")
        return []
    except Exception as e:
        print(f"❌ DOCX extraction error: {e}")
        return []


# ===============================
# 📄 Extract CSV
# ===============================
def extract_csv_text(file_path: str):
    try:
        with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
            reader = csv.reader(f)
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