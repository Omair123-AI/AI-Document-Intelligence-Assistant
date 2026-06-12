from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import cm
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table,
    TableStyle, HRFlowable
)
from reportlab.lib.enums import TA_CENTER, TA_JUSTIFY, TA_RIGHT, TA_LEFT
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfbase.cidfonts import UnicodeCIDFont
import os
import uuid
from datetime import datetime

OUTPUT_DIR = 'uploads/reports'
FONTS_DIR = os.path.join(os.path.dirname(__file__), 'fonts')

# ── Register Unicode fonts (Urdu/Arabic, Hindi, Chinese) ──────────
_FONTS_REGISTERED = False


def _register_fonts():
    global _FONTS_REGISTERED
    if _FONTS_REGISTERED:
        return
    try:
        pdfmetrics.registerFont(
            TTFont('NotoArabic', os.path.join(FONTS_DIR, 'NotoNaskhArabic-Regular.ttf')))
    except Exception:
        pass
    try:
        pdfmetrics.registerFont(
            TTFont('NotoDevanagari', os.path.join(FONTS_DIR, 'NotoSansDevanagari-Regular.ttf')))
    except Exception:
        pass
    try:
        pdfmetrics.registerFont(UnicodeCIDFont('STSong-Light'))  # Chinese
    except Exception:
        pass
    _FONTS_REGISTERED = True


# Map normalized language name -> (font name, alignment, needs_reshape)
_LANG_FONT_MAP = {
    'urdu':    ('NotoArabic',     TA_RIGHT, True),
    'arabic':  ('NotoArabic',     TA_RIGHT, True),
    'hindi':   ('NotoDevanagari', TA_LEFT,  False),
    'chinese': ('STSong-Light',   TA_LEFT,  False),
    'chinese (simplified)': ('STSong-Light', TA_LEFT, False),
}


def _shape_rtl(text):
    """Reshape + reorder Arabic/Urdu text for correct PDF rendering."""
    try:
        import arabic_reshaper
        from bidi.algorithm import get_display
        reshaped = arabic_reshaper.reshape(text)
        return get_display(reshaped)
    except Exception:
        return text


def _s():
    return {
        'Title': ParagraphStyle('T', fontSize=22, fontName='Helvetica-Bold',
                                textColor=colors.HexColor('#1a1a2e'),
                                leading=28, spaceAfter=10, alignment=TA_CENTER),
        'Sub':   ParagraphStyle('S', fontSize=11, textColor=colors.HexColor('#4a4a8a'),
                                leading=14, spaceBefore=4, spaceAfter=20, alignment=TA_CENTER),
        'Head':  ParagraphStyle('H', fontSize=13, fontName='Helvetica-Bold',
                                textColor=colors.HexColor('#1a1a2e'),
                                spaceBefore=16, spaceAfter=8),
        'Body':  ParagraphStyle('B', fontSize=10, leading=14, spaceAfter=8,
                                textColor=colors.HexColor('#333333'),
                                alignment=TA_JUSTIFY),
    }


def _table(rows, col_widths=None):
    t = Table(rows, colWidths=col_widths or [4*cm, 12*cm])
    t.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (0, -1), colors.HexColor('#eef0fb')),
        ('FONTNAME',   (0, 0), (0, -1), 'Helvetica-Bold'),
        ('FONTSIZE',   (0, 0), (-1, -1), 9),
        ('GRID',       (0, 0), (-1, -1), 0.5, colors.lightgrey),
        ('PADDING',    (0, 0), (-1, -1), 6),
    ]))
    return t


def generate_report(data, filename=None):
    """
    data keys: filename, ocr_text, keywords, skills_tech,
               language, word_count, char_count, sentence_count,
               translation, qa_pairs, similarity
    """
    _register_fonts()

    os.makedirs(OUTPUT_DIR, exist_ok=True)
    if not filename:
        filename = f"report_{uuid.uuid4().hex[:8]}.pdf"
    filepath = os.path.join(OUTPUT_DIR, filename)

    doc = SimpleDocTemplate(filepath, pagesize=A4,
                            leftMargin=2*cm, rightMargin=2*cm,
                            topMargin=2*cm, bottomMargin=2*cm)
    st = _s()
    story = []

    # Header
    story.append(Paragraph("AI Document Intelligence Report", st['Title']))
    story.append(Paragraph(
        f"Generated on {datetime.now().strftime('%B %d, %Y at %H:%M')}", st['Sub']))
    story.append(HRFlowable(width="100%", thickness=2,
                 color=colors.HexColor('#4a4a8a')))
    story.append(Spacer(1, 0.3*cm))

    # Document Info
    story.append(Paragraph("Document Information", st['Head']))
    story.append(_table([
        ['Filename',        data.get('filename', 'N/A')],
        ['Language',        data.get(
            'language', {}).get('language_name', 'N/A')],
        ['Word Count',      str(data.get('word_count', ''))],
        ['Character Count', str(data.get('char_count', ''))],
        ['Sentence Count',  str(data.get('sentence_count', ''))],
    ]))
    story.append(Spacer(1, 0.4*cm))

    # OCR Text
    if data.get('ocr_text'):
        story.append(Paragraph("Extracted Text (OCR)", st['Head']))
        story.append(HRFlowable(
            width="100%", thickness=0.5, color=colors.lightgrey))
        preview = data['ocr_text'][:1500]
        if len(data['ocr_text']) > 1500:
            preview += "\n...[truncated]"
        for line in preview.split('\n'):
            if line.strip():
                story.append(Paragraph(line.strip(), st['Body']))
        story.append(Spacer(1, 0.3*cm))

    # Keywords
    if data.get('keywords'):
        story.append(Paragraph("Extracted Keywords", st['Head']))
        kw_text = ', '.join(k.get('keyword', '')
                            for k in data['keywords'][:20] if isinstance(k, dict))
        story.append(Paragraph(kw_text, st['Body']))
        story.append(Spacer(1, 0.3*cm))

    # Technologies
    techs = data.get('skills_tech', {}).get('technologies', [])
    if techs:
        story.append(Paragraph("Detected Technologies", st['Head']))
        story.append(Paragraph(', '.join(techs), st['Body']))
        story.append(Spacer(1, 0.3*cm))

    # Translation (with proper Unicode font + RTL shaping)
    if data.get('translation'):
        td = data['translation']
        lang_name = str(td.get('target_language', '')).strip()
        text = str(td.get('translation', ''))[:1500]

        story.append(Paragraph(f"Translation — {lang_name}", st['Head']))

        lang_key = lang_name.lower()
        font, align, needs_reshape = _LANG_FONT_MAP.get(
            lang_key, ('Helvetica', TA_LEFT, False))

        # Fall back to Helvetica if the custom font failed to register
        registered_fonts = pdfmetrics.getRegisteredFontNames()
        if font not in registered_fonts:
            font = 'Helvetica'

        if needs_reshape:
            text = _shape_rtl(text)

        trans_style = ParagraphStyle(
            'Trans', fontSize=11, leading=20, fontName=font,
            textColor=colors.HexColor('#333333'), alignment=align,
        )

        for line in text.split('\n'):
            if line.strip():
                story.append(Paragraph(line.strip(), trans_style))
        story.append(Spacer(1, 0.3*cm))

    # Similarity
    if data.get('similarity'):
        sim = data['similarity']
        story.append(Paragraph("Document Similarity Results", st['Head']))
        story.append(_table([
            ['Similarity Score',      str(sim.get('similarity_score', ''))],
            ['Similarity Percentage', sim.get('similarity_percentage', '')],
            ['Verdict',               sim.get('verdict', '')],
        ]))
        story.append(Spacer(1, 0.3*cm))

    # Q&A — skip empty / error pairs
    qa_pairs = [
        p for p in (data.get('qa_pairs') or [])
        if isinstance(p, dict) and p.get('question') and p.get('answer')
        and p.get('question').lower() != 'error'
    ]
    if qa_pairs:
        story.append(Paragraph("Chat History / Q&amp;A", st['Head']))
        for pair in qa_pairs[:6]:
            story.append(
                Paragraph(f"<b>Q:</b> {pair.get('question', '')}", st['Body']))
            story.append(
                Paragraph(f"<b>A:</b> {pair.get('answer', '')}", st['Body']))
            story.append(Spacer(1, 0.1*cm))

    # Footer
    story.append(Spacer(1, 0.5*cm))
    story.append(HRFlowable(width="100%", thickness=1,
                 color=colors.HexColor('#4a4a8a')))
    story.append(
        Paragraph("Generated by AI Document Intelligence Assistant", st['Sub']))

    doc.build(story)
    return filepath
