from flask import Blueprint, request, jsonify
from ai.gemini_translation import translate_text, get_supported_languages
from nlp.language_detector import detect_language, detect_language_probabilities

translation_bp = Blueprint('translation', __name__)

@translation_bp.route('/', methods=['POST'])
def translate():
    data     = request.get_json()
    text     = data.get('text', '')
    language = data.get('language', 'urdu')
    if not text:
        return jsonify({'error': 'text required'}), 400
    result = translate_text(text, language)
    if 'error' in result:
        return jsonify(result), 500
    return jsonify(result)

@translation_bp.route('/languages', methods=['GET'])
def languages():
    return jsonify({'supported_languages': get_supported_languages()})

@translation_bp.route('/detect', methods=['POST'])
def detect():
    data = request.get_json()
    text = data.get('text', '')
    if not text:
        return jsonify({'error': 'text required'}), 400
    return jsonify({
        'primary':       detect_language(text),
        'probabilities': detect_language_probabilities(text),
    })
