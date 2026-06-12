import google.generativeai as genai
import os, json, re

def _model():
    genai.configure(api_key=os.getenv('GEMINI_API_KEY'))
    return genai.GenerativeModel('gemini-2.5-flash')

def answer_question(text, question):
    try:
        prompt = f"""Answer this question based on the document below. If not found, say so.

Document:
{text[:6000]}

Question: {question}
Answer:"""
        resp = _model().generate_content(prompt)
        return {'question': question, 'answer': resp.text.strip()}
    except Exception as e:
        return {'error': str(e)}


def _extract_json_array(raw):
    """Extract a JSON array from a possibly messy LLM response."""
    raw = raw.strip()
    raw = re.sub(r'^```(?:json)?', '', raw).strip()
    raw = re.sub(r'```$', '', raw).strip()

    try:
        data = json.loads(raw)
        if isinstance(data, list):
            return data
        if isinstance(data, dict):
            return [data]
    except json.JSONDecodeError:
        pass

    match = re.search(r'\[.*\]', raw, re.DOTALL)
    if match:
        try:
            data = json.loads(match.group(0))
            if isinstance(data, list):
                return data
        except json.JSONDecodeError:
            pass

    return None


def auto_generate_qa(text, num=5):
    if not text or len(text.strip()) < 20:
        return []

    prompt = f"""You are a document analysis assistant. Read the document and generate {num} important question-and-answer pairs that cover its key points.

Respond with ONLY a valid JSON array, no markdown, no explanations, no code fences. Format:
[{{"question": "...", "answer": "..."}}, ...]

Document:
{text[:5000]}
"""
    try:
        resp = _model().generate_content(prompt)
        raw  = resp.text or ''
    except Exception as e:
        return [{'question': 'Error', 'answer': f'Could not reach Gemini: {e}'}]

    parsed = _extract_json_array(raw)
    if not parsed:
        return [{'question': 'Error', 'answer': 'Could not parse AI response. Please try again.'}]

    pairs = []
    for item in parsed:
        if not isinstance(item, dict):
            continue
        q = str(item.get('question', '')).strip()
        a = str(item.get('answer', '')).strip()
        if q and a:
            pairs.append({'question': q, 'answer': a})

    if not pairs:
        return [{'question': 'Error', 'answer': 'AI returned no valid Q&A pairs. Please try again.'}]

    return pairs
