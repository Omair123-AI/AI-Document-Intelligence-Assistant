from search.embeddings import generate_embedding
from search.vector_store import get_store

def index_document(doc_id, text, filename, filepath):
    try:
        emb   = generate_embedding(text[:2000])
        store = get_store()
        store.add(doc_id, text, filename, filepath, emb)
        store.save()
        return {'status': 'indexed', 'doc_id': doc_id}
    except Exception as e:
        return {'error': str(e)}

def search_documents(query, top_k=5):
    try:
        emb     = generate_embedding(query)
        results = get_store().search(emb, top_k=top_k)
        return {'query': query, 'results': results, 'total': len(results)}
    except Exception as e:
        return {'error': str(e)}
