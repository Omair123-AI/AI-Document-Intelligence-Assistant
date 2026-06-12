import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Upload, FileText, Sparkles } from 'lucide-react'
import ChatBox from '../components/ChatBox.jsx'
import { autoGenerateQA } from '../services/api'

export default function Chat({ docData, allDocs }) {
  const [activeDoc, setActiveDoc]   = useState(null)
  const [autoQA,    setAutoQA]      = useState(null)
  const [loadingQA, setLoadingQA]   = useState(false)

  const doc = activeDoc || docData

  const handleAutoQA = async () => {
    if (!doc?.ocr_text) return
    setLoadingQA(true)
    try {
      const r = await autoGenerateQA(doc.ocr_text, 5)
      setAutoQA(r.data.qa_pairs)
    } catch (e) { console.error(e) }
    setLoadingQA(false)
  }

  if (!docData) return (
    <div className="page">
      <div className="no-doc">
        <Upload size={48} color="var(--border)" />
        <h3>No Document Loaded</h3>
        <p>Upload a document to start chatting.</p>
        <Link to="/upload" className="btn btn-primary">Go to Upload</Link>
      </div>
    </div>
  )

  return (
    <div className="page" style={{ maxWidth: 1100 }}>
      <div className="page-header" style={{ display:'flex', justifyContent:'space-between', flexWrap:'wrap', gap:12 }}>
        <div>
          <h1 className="page-title">Chat with Document</h1>
          <p className="page-subtitle">{doc?.filename} · {doc?.word_count?.toLocaleString()} words</p>
        </div>
        <button className="btn btn-secondary" onClick={handleAutoQA} disabled={loadingQA}>
          {loadingQA ? <><div className="spinner" /> Generating…</> : <><Sparkles size={14} /> Auto Q&A</>}
        </button>
      </div>

      {/* Doc selector if multiple docs loaded */}
      {allDocs.length > 1 && (
        <div style={{ display:'flex', gap:8, flexWrap:'wrap', marginBottom:16 }}>
          <span style={{ fontSize:13, color:'var(--text2)', alignSelf:'center' }}>Chat with:</span>
          {allDocs.map(d => (
            <button key={d.doc_id}
              className={`btn ${(activeDoc?.doc_id || docData?.doc_id) === d.doc_id ? 'btn-primary' : 'btn-secondary'}`}
              style={{ fontSize:12, padding:'5px 12px' }}
              onClick={() => { setActiveDoc(d); setAutoQA(null) }}>
              <FileText size={12} /> {d.filename?.slice(0,22)}{d.filename?.length > 22 ? '…' : ''}
            </button>
          ))}
        </div>
      )}

      <div className="chat-layout">
        <div style={{ flex:1, minWidth:0 }}>
          <ChatBox docText={doc?.ocr_text || ''} docName={doc?.filename || ''} />
        </div>

        {/* Auto Q&A panel */}
        {autoQA && (
          <motion.div className="card qa-panel"
            initial={{ opacity:0, x:18 }} animate={{ opacity:1, x:0 }}>
            <div className="section-title" style={{ marginBottom:14 }}>
              <Sparkles size={13} /> Auto-Generated Q&A
            </div>
            {autoQA.map((pair, i) => (
              <div key={i} className="qa-item">
                <p className="qa-q">Q: {pair.question}</p>
                <p className="qa-a">A: {pair.answer}</p>
              </div>
            ))}
          </motion.div>
        )}
      </div>

      <style>{`
        .chat-layout { display:flex; gap:20px; align-items:flex-start; }
        .qa-panel { width:300px; flex-shrink:0; max-height:560px; overflow-y:auto; }
        .qa-item { padding:11px 0; border-bottom:1px solid var(--border); }
        .qa-item:last-child { border-bottom:none; }
        .qa-q { font-size:13px; font-weight:600; color:var(--accent); margin-bottom:5px; }
        .qa-a { font-size:13px; color:var(--text2); line-height:1.6; }
        @media (max-width:860px) { .chat-layout { flex-direction:column; } .qa-panel { width:100%; } }
      `}</style>
    </div>
  )
}
