from keybert import KeyBERT
import spacy

_kw_model = None
_nlp      = None

def _get_kw():
    global _kw_model
    if _kw_model is None:
        _kw_model = KeyBERT()
    return _kw_model

def _get_nlp():
    global _nlp
    if _nlp is None:
        try:
            _nlp = spacy.load('en_core_web_sm')
        except OSError:
            import subprocess
            subprocess.run(['python', '-m', 'spacy', 'download', 'en_core_web_sm'])
            _nlp = spacy.load('en_core_web_sm')
    return _nlp

def extract_keywords(text, top_n=20):
    try:
        kws = _get_kw().extract_keywords(
            text[:3000],
            keyphrase_ngram_range=(1, 2),
            stop_words='english',
            top_n=top_n,
            diversity=0.5,
        )
        return [{'keyword': kw, 'score': round(sc, 3)} for kw, sc in kws]
    except Exception as e:
        return [{'error': str(e)}]

def extract_skills_and_tech(text):
    try:
        nlp         = _get_nlp()
        doc         = nlp(text[:3000])
        noun_phrases= list(set([c.text.lower().strip() for c in doc.noun_chunks if len(c.text) > 2]))

        TECH = [
            'python','java','javascript','react','flask','django','sql','nosql',
            'machine learning','deep learning','neural network','nlp','ai',
            'tensorflow','pytorch','docker','kubernetes','aws','azure','gcp',
            'git','rest api','html','css','node','mongodb','postgresql',
            'mysql','redis','kafka','opencv','tesseract','faiss',
        ]
        found = [t for t in TECH if t in text.lower()]
        return {'noun_phrases': noun_phrases[:20], 'technologies': found}
    except Exception as e:
        return {'error': str(e)}
