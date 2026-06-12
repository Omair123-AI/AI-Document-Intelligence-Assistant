import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { GitCompare, AlertCircle } from 'lucide-react'
import { compareDocs } from '../services/api'
import SimilarityCard from '../components/SimilarityCard.jsx'

export default function Similarity({ docData }) {
  const [textA,   setTextA]   = useState('')
  const [textB,   setTextB]   = useState('')
  const [result,  setResult]  = useState(null)
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')

  const handle = async () => {
    if (!textA.trim() || !textB.trim()) return
    setLoading(true); setError(''); setResult(null)
    try {
      const r = await compareDocs(textA, textB)
      setResult(r.data)
    } catch (e) {
      setError(e.response?.data?.error || 'Comparison failed.')
    }
    setLoading(false)
  }

  return (
    <div className="page" style={{ maxWidth:1000 }}>
      <div className="page-header">
        <h1 className="page-title">Document Similarity</h1>
        <p className="page-subtitle">Compare two documents — get similarity score, percentage & matching sections</p>
      </div>

      <div className="g2" style={{ marginBottom:16 }}>
        {/* Doc A */}
        <div className="card">
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:10 }}>
            <div className="section-title" style={{ margin:0 }}>Document A</div>
            {docData && (
              <button className="btn btn-secondary" style={{ fontSize:12, padding:'5px 11px' }}
                onClick={() => setTextA(docData.ocr_text)}>
                Use Current Doc
              </button>
            )}
          </div>
          <textarea
            placeholder="Paste document A text here…"
            value={textA}
            onChange={e => setTextA(e.target.value)}
            style={{ width:'100%', minHeight:200, resize:'vertical' }}
          />
          <p style={{ fontSize:11, color:'var(--text2)', marginTop:6 }}>
            {textA ? `${textA.split(' ').length.toLocaleString()} words` : 'No text yet'}
          </p>
        </div>

        {/* Doc B */}
        <div className="card">
          <div className="section-title" style={{ marginBottom:10 }}>Document B</div>
          <textarea
            placeholder="Paste document B text here…"
            value={textB}
            onChange={e => setTextB(e.target.value)}
            style={{ width:'100%', minHeight:200, resize:'vertical' }}
          />
          <p style={{ fontSize:11, color:'var(--text2)', marginTop:6 }}>
            {textB ? `${textB.split(' ').length.toLocaleString()} words` : 'No text yet'}
          </p>
        </div>
      </div>

      {error && (
        <div className="alert alert-error" style={{ marginBottom:14 }}>
          <AlertCircle size={14} /> {error}
        </div>
      )}

      <button className="btn btn-primary"
        style={{ fontSize:15, padding:'12px 28px', marginBottom:24 }}
        onClick={handle}
        disabled={loading || !textA.trim() || !textB.trim()}>
        {loading
          ? <><div className="spinner" /> Comparing…</>
          : <><GitCompare size={16} /> Compare Documents</>}
      </button>

      {result && (
        <motion.div initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }}>
          <SimilarityCard result={result} />
        </motion.div>
      )}
    </div>
  )
}
