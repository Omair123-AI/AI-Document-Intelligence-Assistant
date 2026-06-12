from langdetect import detect, detect_langs
from langdetect.lang_detect_exception import LangDetectException

LANG_NAMES = {
    'en':'English','ur':'Urdu','ar':'Arabic','fr':'French',
    'de':'German','es':'Spanish','zh-cn':'Chinese','hi':'Hindi',
    'fa':'Persian','tr':'Turkish','ru':'Russian','pt':'Portuguese',
    'it':'Italian','ja':'Japanese','ko':'Korean',
}

def detect_language(text):
    try:
        code = detect(text[:2000])
        return {'language_code': code, 'language_name': LANG_NAMES.get(code, code.upper())}
    except LangDetectException:
        return {'language_code': 'unknown', 'language_name': 'Unknown'}
    except Exception as e:
        return {'error': str(e)}

def detect_language_probabilities(text):
    try:
        langs = detect_langs(text[:2000])
        return [
            {'language_code': str(l.lang),
             'language_name': LANG_NAMES.get(str(l.lang), str(l.lang).upper()),
             'probability': round(l.prob, 3)}
            for l in langs
        ]
    except Exception as e:
        return [{'error': str(e)}]
