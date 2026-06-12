import google.generativeai as genai
import os

def _model():
    genai.configure(api_key=os.getenv('GEMINI_API_KEY'))
    return genai.GenerativeModel('gemini-2.5-flash')

def chat_with_document(document_text, question, history=None):
    try:
        hist_text = ""
        if history:
            for t in history[-5:]:
                hist_text += f"User: {t.get('user','')}\nAssistant: {t.get('assistant','')}\n\n"

        prompt = f"""You are an intelligent document assistant. Answer based strictly on the document.

Document:
{document_text[:6000]}

{f'Conversation History:{chr(10)}{hist_text}' if hist_text else ''}
Question: {question}

Answer:"""
        resp = _model().generate_content(prompt)
        return {'question': question, 'answer': resp.text.strip()}
    except Exception as e:
        return {'error': str(e)}
