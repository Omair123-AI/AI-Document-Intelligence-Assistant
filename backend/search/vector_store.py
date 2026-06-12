import faiss, numpy as np, json, os

STORE_PATH = 'uploads/vector_store'

class VectorStore:
    def __init__(self, dim=384):
        self.dim       = dim
        self.index     = faiss.IndexFlatL2(dim)
        self.documents = []

    def add(self, doc_id, text, filename, filepath, embedding):
        emb = np.array(embedding, dtype='float32').reshape(1, -1)
        self.index.add(emb)
        self.documents.append({'id': doc_id, 'text': text[:400],
                               'filename': filename, 'filepath': filepath})

    def search(self, query_emb, top_k=5):
        if self.index.ntotal == 0:
            return []
        q   = np.array(query_emb, dtype='float32').reshape(1, -1)
        D, I = self.index.search(q, min(top_k, self.index.ntotal))
        results = []
        for dist, idx in zip(D[0], I[0]):
            if idx < len(self.documents):
                doc = self.documents[idx].copy()
                doc['score'] = round(1 / (1 + float(dist)), 3)
                results.append(doc)
        return results

    def save(self, path=STORE_PATH):
        os.makedirs(path, exist_ok=True)
        faiss.write_index(self.index, os.path.join(path, 'index.faiss'))
        with open(os.path.join(path, 'docs.json'), 'w') as f:
            json.dump(self.documents, f)

    def load(self, path=STORE_PATH):
        ip = os.path.join(path, 'index.faiss')
        dp = os.path.join(path, 'docs.json')
        if os.path.exists(ip) and os.path.exists(dp):
            self.index     = faiss.read_index(ip)
            with open(dp) as f:
                self.documents = json.load(f)
            return True
        return False

_store = None

def get_store():
    global _store
    if _store is None:
        _store = VectorStore()
        _store.load()
    return _store
