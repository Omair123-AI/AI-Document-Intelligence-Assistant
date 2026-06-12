from flask import Blueprint, request, jsonify
from similarity.similarity_checker import compare_documents
from utils.helpers import increment_stat

similarity_bp = Blueprint('similarity', __name__)

@similarity_bp.route('/compare', methods=['POST'])
def compare():
    data   = request.get_json()
    text_a = data.get('text_a', '')
    text_b = data.get('text_b', '')
    if not text_a or not text_b:
        return jsonify({'error': 'text_a and text_b required'}), 400
    increment_stat('similarity_checks')
    result = compare_documents(text_a, text_b)
    if 'error' in result:
        return jsonify(result), 500
    return jsonify(result)
