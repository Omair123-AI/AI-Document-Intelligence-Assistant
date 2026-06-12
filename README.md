# 🤖 AI Document Intelligence Assistant

A full-stack AI-powered document platform — upload PDFs & images, extract text via OCR, chat with documents, search semantically, compare similarity, translate to 8 languages, and generate downloadable PDF reports.

## ✨ Features

| Feature | Tech |
|---|---|
| OCR (PDFs & Images) | Tesseract, EasyOCR, PyMuPDF, pdfplumber |
| Single + Multiple Upload | Flask, React Dropzone |
| Chat with Document | Gemini 2.0 Flash |
| Multi-Language Translation | Gemini 2.0 Flash |
| Keyword Extraction | KeyBERT, spaCy |
| Language Detection | langdetect |
| Semantic Search | Sentence Transformers + FAISS |
| Document Similarity | Cosine Similarity + ST |
| PDF Report Generation | ReportLab |
| Dashboard Analytics | Recharts (5 charts) |

## 🏗 Tech Stack

**Frontend:** React 18, Vite, React Router, Framer Motion, Recharts, React Dropzone  
**Backend:** Python, Flask, Flask-CORS  
**OCR:** Tesseract OCR, EasyOCR, PyMuPDF, pdfplumber, OpenCV  
**AI:** Google Gemini 2.0 Flash  
**NLP:** spaCy, KeyBERT, langdetect  
**Search:** Sentence Transformers (all-MiniLM-L6-v2), FAISS  
**Reports:** ReportLab, Matplotlib  

## 📁 Project Structure

```
AI-Document-Intelligence-Assistant/
├── backend/
│   ├── app.py
│   ├── ocr/          # image_ocr.py, pdf_ocr.py, preprocess_image.py
│   ├── ai/           # gemini_chat.py, gemini_translation.py, gemini_qa.py
│   ├── nlp/          # keyword_extractor.py, language_detector.py
│   ├── search/       # semantic_search.py, embeddings.py, vector_store.py
│   ├── similarity/   # similarity_checker.py
│   ├── reports/      # report_generator.py
│   ├── routes/       # upload, chat, translation, search, similarity, report
│   └── utils/        # helpers.py (stats tracking)
├── frontend/
│   └── src/
│       ├── pages/      # Home, Upload, Dashboard, Chat, Search, Similarity, Reports
│       ├── components/ # UploadArea, OCRViewer, ChatBox, TranslationCard,
│       │               # KeywordCard, SimilarityCard, DownloadReport
│       ├── charts/     # KeywordChart, LanguageChart, UploadTimelineChart,
│       │               # OCRStatsChart, DocumentTypeChart
│       └── services/   # api.js
```

## 🚀 Setup

### Virtual Environment

```bash
python -m venv .venv
.venv\Scripts\activate        # Windows
# source .venv/bin/activate   # Mac/Linux
 
```

### 🔑 .env

#### Copy .env.example as .env and add your key
```
GEMINI_API_KEY=your_gemini_api_key_here
FLASK_DEBUG=True
FLASK_PORT=5000
MAX_CONTENT_LENGTH = 16777216
UPLOAD_FOLDER = uploads
```
Get key: https://aistudio.google.com/

### Backend
```bash
cd backend
pip install -r requirements.txt
python -m spacy download en_core_web_sm
# Set GEMINI_API_KEY in .env
python app.py
```

> **Windows Tesseract:** Download from https://github.com/UB-Mannheim/tesseract/wiki  
> Then add to image_ocr.py: `pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\Tesseract-OCR\tesseract.exe'`

### Frontend
```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:3000**


## 📊 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/upload/` | Upload single file |
| POST | `/api/upload/multiple` | Upload multiple files |
| POST | `/api/chat/` | Chat with document |
| POST | `/api/chat/auto-qa` | Auto-generate Q&A |
| POST | `/api/translate/` | Translate text |
| POST | `/api/search/` | Semantic search |
| POST | `/api/similarity/compare` | Compare two documents |
| POST | `/api/report/generate` | Generate PDF report |
| GET  | `/api/report/download/<file>` | Download report |
| GET  | `/api/stats` | Dashboard analytics |
