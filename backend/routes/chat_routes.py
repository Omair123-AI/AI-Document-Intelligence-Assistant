from flask import Blueprint, request, jsonify
from ai.gemini_chat import chat_with_document
from ai.gemini_qa import answer_question, auto_generate_qa
from utils.helpers import increment_stat

chat_bp = Blueprint('chat', __name__)

@chat_bp.route('/', methods=['POST'])
def chat():
    data     = request.get_json()
    text     = data.get('text', '')
    question = data.get('question', '')
    history  = data.get('history', [])
    if not text or not question:
        return jsonify({'error': 'text and question required'}), 400
    increment_stat('chat_queries')
    result = chat_with_document(text, question, history)
    if 'error' in result:
        return jsonify(result), 500
    return jsonify(result)

@chat_bp.route('/qa', methods=['POST'])
def qa():
    data     = request.get_json()
    text     = data.get('text', '')
    question = data.get('question', '')
    if not text or not question:
        return jsonify({'error': 'text and question required'}), 400
    return jsonify(answer_question(text, question))

@chat_bp.route('/auto-qa', methods=['POST'])
def auto_qa():
    data = request.get_json()
    text = data.get('text', '')
    num  = data.get('num_questions', 5)
    if not text:
        return jsonify({'error': 'text required'}), 400
    return jsonify({'qa_pairs': auto_generate_qa(text, num)})
