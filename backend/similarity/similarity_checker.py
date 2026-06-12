from search.embeddings import generate_embedding, cosine_similarity

def compare_documents(text_a, text_b):
    """Compare two documents, return similarity score + matching sections."""
    try:
        emb_a = generate_embedding(text_a[:2000])
        emb_b = generate_embedding(text_b[:2000])
        score = cosine_similarity(emb_a, emb_b)

        # Find matching sentences
        sents_a = [s.strip() for s in text_a.split('.') if len(s.strip()) > 25][:25]
        sents_b = [s.strip() for s in text_b.split('.') if len(s.strip()) > 25][:25]

        matching = []
        for sa in sents_a:
            ea = generate_embedding(sa)
            for sb in sents_b:
                eb  = generate_embedding(sb)
                sim = cosine_similarity(ea, eb)
                if sim > 0.82:
                    matching.append({
                        'sentence_a':  sa,
                        'sentence_b':  sb,
                        'similarity':  round(sim, 3),
                    })

        # Sort by similarity desc, deduplicate
        matching = sorted(matching, key=lambda x: x['similarity'], reverse=True)[:6]

        return {
            'similarity_score':      round(score, 3),
            'similarity_percentage': f"{round(score * 100, 1)}%",
            'verdict': (
                'High Similarity'     if score > 0.75 else
                'Moderate Similarity' if score > 0.45 else
                'Low Similarity'
            ),
            'matching_sections': matching,
        }
    except Exception as e:
        return {'error': str(e)}
