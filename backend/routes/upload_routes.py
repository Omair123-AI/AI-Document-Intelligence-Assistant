from flask import Blueprint, request, jsonify
import uuid
from utils.helpers import allowed_file, save_uploaded_file, get_file_type, record_document
from ocr.image_ocr import extract_text_from_image
from ocr.pdf_ocr import extract_text_from_pdf, get_pdf_metadata
from nlp.language_detector import detect_language, detect_language_probabilities
from nlp.keyword_extractor import extract_keywords, extract_skills_and_tech
from search.semantic_search import index_document

upload_bp = Blueprint('upload', __name__)

def _process_single(file):
    if not allowed_file(file.filename):
        return {'error': f'{file.filename}: unsupported file type'}
    try:
        filepath, ext = save_uploaded_file(file)
        file_type     = get_file_type(filepath)
        doc_id        = uuid.uuid4().hex

        text     = extract_text_from_pdf(filepath) if file_type == 'pdf' \
                   else extract_text_from_image(filepath)
        pdf_meta = get_pdf_metadata(filepath) if file_type == 'pdf' else {}

        if not text or len(text.strip()) < 10:
            text = "No text could be extracted from this document."

        language     = detect_language(text)
        lang_probs   = detect_language_probabilities(text)
        keywords     = extract_keywords(text, top_n=20)
        skills_tech  = extract_skills_and_tech(text)
        word_count   = len(text.split())
        char_count   = len(text)
        sent_count   = len([s for s in text.split('.') if s.strip()])
        avg_word_len = round(sum(len(w) for w in text.split()) / max(word_count, 1), 1)
        page_count   = pdf_meta.get('page_count', 1)

        index_document(doc_id, text, file.filename, filepath)
        record_document(doc_id, file.filename, file_type, word_count,
                        char_count, page_count, language.get('language_code',''),
                        [k['keyword'] for k in keywords])

        return {
            'success':        True,
            'doc_id':         doc_id,
            'filename':       file.filename,
            'filepath':       filepath,
            'file_type':      file_type,
            'ocr_text':       text,
            'word_count':     word_count,
            'char_count':     char_count,
            'sentence_count': sent_count,
            'avg_word_len':   avg_word_len,
            'language':       language,
            'lang_probs':     lang_probs,
            'keywords':       keywords,
            'skills_tech':    skills_tech,
            'pdf_metadata':   pdf_meta,
        }
    except Exception as e:
        return {'error': str(e)}


@upload_bp.route('/', methods=['POST'])
def upload_single():
    if 'file' not in request.files:
        return jsonify({'error': 'No file provided'}), 400
    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'No file selected'}), 400
    result = _process_single(file)
    if 'error' in result:
        return jsonify(result), 400
    return jsonify(result)


@upload_bp.route('/multiple', methods=['POST'])
def upload_multiple():
    files = request.files.getlist('files')
    if not files:
        return jsonify({'error': 'No files provided'}), 400
    results = [_process_single(f) for f in files]
    return jsonify({'results': results, 'total': len(results)})
