import pytesseract
import easyocr
from ocr.preprocess_image import pil_preprocess

_reader = None
pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\Tesseract-OCR\tesseract.exe'

def _get_reader():
    global _reader
    if _reader is None:
        _reader = easyocr.Reader(['en', 'ur', 'ar'])
    return _reader

def extract_text_tesseract(image_path):
    try:
        img  = pil_preprocess(image_path)
        return pytesseract.image_to_string(img, config='--psm 6').strip()
    except Exception as e:
        return f"Tesseract error: {e}"

def extract_text_easyocr(image_path):
    try:
        results = _get_reader().readtext(image_path, detail=0, paragraph=True)
        return "\n".join(results).strip()
    except Exception as e:
        return f"EasyOCR error: {e}"

def extract_text_from_image(image_path, engine='auto'):
    if engine == 'easyocr':
        return extract_text_easyocr(image_path)
    text = extract_text_tesseract(image_path)
    if len(text) < 20:
        text = extract_text_easyocr(image_path)
    return text
