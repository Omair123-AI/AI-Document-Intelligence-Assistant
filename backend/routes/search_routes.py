from flask import Blueprint, request, jsonify
from search.semantic_search import search_documents
from nlp.keyword_extractor import extract_keywords, extract_skills_and_tech
from utils.helpers import increment_stat

search_bp = Blueprint('search', __name__)

@search_bp.route('/', methods=['POST'])
def search():
    data  = request.get_json()
    query = data.get('query', '')
    top_k = data.get('top_k', 5)
    if not query:
        return jsonify({'error': 'query required'}), 400
    increment_stat('searches')
    return jsonify(search_documents(query, top_k=top_k))

@search_bp.route('/keywords', methods=['POST'])
def keywords():
    data  = request.get_json()
    text  = data.get('text', '')
    top_n = data.get('top_n', 20)
    if not text:
        return jsonify({'error': 'text required'}), 400
    return jsonify({
        'keywords':    extract_keywords(text, top_n=top_n),
        'skills_tech': extract_skills_and_tech(text),
    })
