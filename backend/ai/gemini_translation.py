import google.generativeai as genai
import os

LANGUAGES = {
    'english': 'English', 'urdu': 'Urdu', 'arabic': 'Arabic',
    'french': 'French',   'german': 'German', 'spanish': 'Spanish',
    'chinese': 'Chinese (Simplified)', 'hindi': 'Hindi',
}

def _model():
    genai.configure(api_key=os.getenv('GEMINI_API_KEY'))
    return genai.GenerativeModel('gemini-2.5-flash')

def translate_text(text, target_language='urdu'):
    try:
        lang = LANGUAGES.get(target_language.lower(), target_language.title())
        prompt = f"""Translate the following text to {lang}. Return only the translation, no explanations.

Text:
{text[:5000]}

{lang} Translation:"""
        resp = _model().generate_content(prompt)
        return {'target_language': lang, 'translation': resp.text.strip()}
    except Exception as e:
        return {'error': str(e)}

def get_supported_languages():
    return list(LANGUAGES.keys())
