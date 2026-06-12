import fitz
import pdfplumber
import os
import tempfile
from ocr.image_ocr import extract_text_from_image

def extract_text_pymupdf(pdf_path):
    try:
        doc  = fitz.open(pdf_path)
        text = "\n\n".join(page.get_text("text") for page in doc)
        doc.close()
        return text.strip()
    except Exception as e:
        return f"PyMuPDF error: {e}"

def extract_text_pdfplumber(pdf_path):
    try:
        with pdfplumber.open(pdf_path) as pdf:
            pages = [page.extract_text() for page in pdf.pages if page.extract_text()]
        return "\n\n".join(pages).strip()
    except Exception as e:
        return f"pdfplumber error: {e}"

def extract_text_scanned_pdf(pdf_path):
    try:
        doc      = fitz.open(pdf_path)
        all_text = []
        with tempfile.TemporaryDirectory() as tmp:
            for i, page in enumerate(doc):
                pix      = page.get_pixmap(matrix=fitz.Matrix(2, 2))
                img_path = os.path.join(tmp, f"p{i}.png")
                pix.save(img_path)
                all_text.append(extract_text_from_image(img_path))
        doc.close()
        return "\n\n".join(all_text).strip()
    except Exception as e:
        return f"Scanned PDF OCR error: {e}"

def extract_text_from_pdf(pdf_path):
    text = extract_text_pymupdf(pdf_path)
    if len(text.strip()) > 100:
        return text
    text = extract_text_pdfplumber(pdf_path)
    if len(text.strip()) > 100:
        return text
    return extract_text_scanned_pdf(pdf_path)

def get_pdf_metadata(pdf_path):
    try:
        doc  = fitz.open(pdf_path)
        meta = doc.metadata
        pages = doc.page_count
        doc.close()
        return {
            'title':      meta.get('title', ''),
            'author':     meta.get('author', ''),
            'subject':    meta.get('subject', ''),
            'page_count': pages,
        }
    except Exception as e:
        return {'page_count': 1, 'error': str(e)}
