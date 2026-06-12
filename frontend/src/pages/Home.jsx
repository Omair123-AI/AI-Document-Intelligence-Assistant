import React from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  FileText, MessageSquare, Search, GitCompare,
  Languages, Hash, Globe, FileDown, Upload,
  Zap, ArrowRight, Brain
} from 'lucide-react'

const FEATURES = [
  { icon: FileText,     color: '#6c63ff', title: 'OCR Extraction',     desc: 'Extract text from PDFs, scanned images, forms & screenshots via Tesseract + EasyOCR' },
  { icon: MessageSquare,color: '#00d4ff', title: 'Chat with Document', desc: 'Ask anything about your document — Gemini 2.0 Flash answers in full context' },
  { icon: Search,       color: '#ff6b9d', title: 'Semantic Search',    desc: 'Search across all uploaded docs using natural language, powered by FAISS + Sentence Transformers' },
  { icon: GitCompare,   color: '#00e676', title: 'Similarity Checker', desc: 'Compare two documents and get similarity score, percentage, verdict & matching sections' },
  { icon: Languages,    color: '#ffab40', title: 'Translation',        desc: 'Translate document content into 8 languages including Urdu, Arabic, Chinese & more' },
  { icon: Hash,         color: '#7c73ff', title: 'Keyword Extraction', desc: 'Auto-detect top keywords, topics, technologies and important terms using KeyBERT + spaCy' },
  { icon: Globe,        color: '#00d4ff', title: 'Language Detection', desc: 'Automatically identify document language with confidence probabilities via langdetect' },
  { icon: FileDown,     color: '#ff6b9d', title: 'PDF Reports',        desc: 'Generate and download complete analysis reports — OCR, keywords, translation, Q&A & similarity' },
]

const STACK = [
  'React 18', 'Vite', 'Flask', 'Gemini 2.0 Flash',
  'Tesseract OCR', 'EasyOCR', 'PyMuPDF', 'spaCy',
  'KeyBERT', 'FAISS', 'Sentence Transformers',
  'ReportLab', 'langdetect', 'OpenCV',
]

export default function Home() {
  return (
    <div className="page" style={{ maxWidth: 1100 }}>

      {/* Hero */}
      <motion.section className="hero"
        initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55 }}>

        <div className="hero-pill">
          <Zap size={13} />
          <span>Gemini 2.0 Flash · FAISS · Sentence Transformers · ReportLab</span>
        </div>

        <h1 className="hero-title">
          AI Document<br />
          <span className="grad">Intelligence Assistant</span>
        </h1>

        <p className="hero-sub">
          Upload any PDF or image. Extract text with OCR, chat with your document,
          search semantically, compare similarity, translate, extract keywords and
          download professional PDF reports — all in one platform.
        </p>

        <div className="hero-btns">
          <Link to="/upload" className="btn btn-primary" style={{ fontSize: 15, padding: '12px 26px' }}>
            <Upload size={17} /> Upload Document <ArrowRight size={15} />
          </Link>
          <Link to="/dashboard" className="btn btn-secondary" style={{ fontSize: 15, padding: '12px 26px' }}>
            <Brain size={17} /> View Dashboard
          </Link>
        </div>

        <div className="hero-stats-row">
          {[
            ['OCR',     'Tesseract + EasyOCR'],
            ['AI',      'Gemini 2.0 Flash'],
            ['Search',  'FAISS + ST'],
            ['Reports', 'ReportLab'],
          ].map(([k, v]) => (
            <div key={k} className="hero-stat">
              <span className="hero-stat-k">{k}</span>
              <span className="hero-stat-v">{v}</span>
            </div>
          ))}
        </div>
      </motion.section>

      {/* Features */}
      <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }}>
        <p className="section-title">Core Features</p>
        <div className="feat-grid">
          {FEATURES.map(({ icon: Icon, color, title, desc }, i) => (
            <motion.div key={title} className="feat-card card"
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.06 * i }}
              whileHover={{ borderColor: color, y: -3 }}>
              <div className="feat-icon" style={{ background: `${color}1a`, color }}>
                <Icon size={19} />
              </div>
              <h3 className="feat-title">{title}</h3>
              <p className="feat-desc">{desc}</p>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* Stack */}
      <motion.div className="card stack-card"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.45 }}>
        <p className="section-title">Tech Stack</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {STACK.map(t => <span key={t} className="tag accent">{t}</span>)}
        </div>
      </motion.div>

      <style>{`
        .hero { padding: 52px 0 44px; }
        .hero-pill {
          display: inline-flex; align-items: center; gap: 7px;
          background: rgba(108,99,255,.12); border: 1px solid rgba(108,99,255,.3);
          color: var(--accent); padding: 5px 14px; border-radius: 20px;
          font-size: 12px; margin-bottom: 22px;
        }
        .hero-title {
          font-size: 50px; font-weight: 700; line-height: 1.1; margin-bottom: 18px;
        }
        .grad {
          background: linear-gradient(130deg, var(--accent), var(--accent2));
          -webkit-background-clip: text; -webkit-text-fill-color: transparent;
        }
        .hero-sub {
          color: var(--text2); font-size: 16px; max-width: 570px;
          line-height: 1.7; margin-bottom: 30px;
        }
        .hero-btns { display: flex; gap: 12px; margin-bottom: 38px; flex-wrap: wrap; }
        .hero-stats-row {
          display: flex; background: var(--surface);
          border: 1px solid var(--border); border-radius: 10px;
          overflow: hidden; width: fit-content;
        }
        .hero-stat {
          padding: 11px 22px; display: flex; flex-direction: column; gap: 2px;
          border-right: 1px solid var(--border);
        }
        .hero-stat:last-child { border-right: none; }
        .hero-stat-k { font-size: 10px; font-weight: 700; text-transform: uppercase; color: var(--accent); }
        .hero-stat-v { font-size: 12px; color: var(--text2); }

        .feat-grid {
          display: grid; grid-template-columns: repeat(4,1fr);
          gap: 14px; margin-bottom: 28px;
        }
        @media (max-width:1000px) { .feat-grid { grid-template-columns: repeat(2,1fr); } }
        @media (max-width:600px)  { .feat-grid { grid-template-columns: 1fr; } .hero-title { font-size: 34px; } }

        .feat-card { transition: all 0.2s; }
        .feat-icon {
          width: 38px; height: 38px; border-radius: 9px;
          display: flex; align-items: center; justify-content: center; margin-bottom: 11px;
        }
        .feat-title { font-size: 13px; font-weight: 700; margin-bottom: 5px; }
        .feat-desc  { font-size: 12px; color: var(--text2); line-height: 1.55; }
        .stack-card { margin-bottom: 40px; }
      `}</style>
    </div>
  )
}
