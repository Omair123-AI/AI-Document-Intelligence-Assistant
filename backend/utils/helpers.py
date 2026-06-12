import os
import json
import uuid
from werkzeug.utils import secure_filename
from datetime import datetime

ALLOWED_EXTENSIONS = {'pdf', 'png', 'jpg', 'jpeg'}

# In-memory store for dashboard stats (persisted to JSON)
STATS_FILE = 'uploads/stats.json'

def _load_stats():
    if os.path.exists(STATS_FILE):
        with open(STATS_FILE) as f:
            return json.load(f)
    return {
        'documents': [],       # list of doc metadata dicts
        'searches':  0,
        'chat_queries': 0,
        'similarity_checks': 0,
    }

def _save_stats(stats):
    os.makedirs('uploads', exist_ok=True)
    with open(STATS_FILE, 'w') as f:
        json.dump(stats, f)

def record_document(doc_id, filename, file_type, word_count,
                    char_count, page_count, language_code, keywords):
    stats = _load_stats()
    stats['documents'].append({
        'doc_id':    doc_id,
        'filename':  filename,
        'file_type': file_type,          # 'pdf' | 'image'
        'word_count':  word_count,
        'char_count':  char_count,
        'page_count':  page_count or 1,
        'language':    language_code,
        'keywords':    keywords[:5] if keywords else [],
        'uploaded_at': datetime.now().strftime('%Y-%m-%d'),
    })
    _save_stats(stats)

def increment_stat(key):
    stats = _load_stats()
    stats[key] = stats.get(key, 0) + 1
    _save_stats(stats)

def get_aggregate_stats():
    stats = _load_stats()
    docs  = stats.get('documents', [])

    total_docs     = len(docs)
    total_pages    = sum(d.get('page_count', 1) for d in docs)
    total_words    = sum(d.get('word_count', 0) for d in docs)
    total_chars    = sum(d.get('char_count', 0) for d in docs)
    total_searches = stats.get('searches', 0)
    total_chats    = stats.get('chat_queries', 0)

    # Language distribution
    lang_counts = {}
    for d in docs:
        lang = d.get('language', 'unknown')
        lang_counts[lang] = lang_counts.get(lang, 0) + 1

    # Doc type distribution
    type_counts = {'pdf': 0, 'image': 0}
    for d in docs:
        ft = d.get('file_type', 'image')
        type_counts[ft] = type_counts.get(ft, 0) + 1

    # Keyword frequency
    kw_freq = {}
    for d in docs:
        for kw in d.get('keywords', []):
            kw_freq[kw] = kw_freq.get(kw, 0) + 1
    top_keywords = sorted(kw_freq.items(), key=lambda x: x[1], reverse=True)[:10]

    # Upload timeline (last 14 days)
    date_counts = {}
    for d in docs:
        date = d.get('uploaded_at', '')
        date_counts[date] = date_counts.get(date, 0) + 1
    timeline = [{'date': k, 'count': v}
                for k, v in sorted(date_counts.items())[-14:]]

    return {
        'total_documents':  total_docs,
        'total_pages':      total_pages,
        'total_words':      total_words,
        'total_chars':      total_chars,
        'total_searches':   total_searches,
        'total_chats':      total_chats,
        'language_distribution': [{'language': k, 'count': v} for k, v in lang_counts.items()],
        'type_distribution': [{'type': k, 'count': v} for k, v in type_counts.items()],
        'top_keywords':  [{'keyword': k, 'count': v} for k, v in top_keywords],
        'upload_timeline': timeline,
        'recent_documents': docs[-5:][::-1],
    }

def allowed_file(filename):
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def save_uploaded_file(file, base_folder='uploads'):
    filename    = secure_filename(file.filename)
    ext         = filename.rsplit('.', 1)[1].lower()
    unique_name = f"{uuid.uuid4().hex}_{filename}"
    folder      = os.path.join(base_folder, 'pdfs' if ext == 'pdf' else 'images')
    os.makedirs(folder, exist_ok=True)
    filepath    = os.path.join(folder, unique_name)
    file.save(filepath)
    return filepath, ext

def get_file_type(filepath):
    ext = filepath.rsplit('.', 1)[-1].lower()
    return 'pdf' if ext == 'pdf' else 'image'

def clean_text(text):
    if not text:
        return ""
    lines = [l.strip() for l in text.splitlines() if l.strip()]
    return "\n".join(lines)
