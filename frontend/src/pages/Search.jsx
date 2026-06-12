import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search as SearchIcon, FileText, AlertCircle } from 'lucide-react'
import { searchDocs } from '../services/api'

export default function SearchPage({ docData }) {
  const [query,   setQuery]   = useState('')
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')

  const handleSearch = async () => {
    if (!query.trim()) return
    setLoading(true); setError('')
    try {
      const r = await searchDocs(query, 5)
      setResults(r.data)
    } catch (e) {
      setError(e.response?.data?.error || 'Search failed — make sure documents are uploaded.')
    }
    setLoading(false)
  }

  return (
    <div className="page" style={{ maxWidth:900 }}>
      <div className="page-header">
        <h1 className="page-title">Semantic Search</h1>
        <p className="page-subtitle">Search across all uploaded documents using natural language</p>
      </div>

      {/* Search bar */}
      <div className="card" style={{ marginBottom:20 }}>
        <div className="section-title" style={{ marginBottom:10 }}>
          Natural Language Search
        </div>
        <div style={{ display:'flex', gap:10 }}>
          <input
            placeholder="e.g. machine learning project, financial analysis, employment agreement…"
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSearch()}
            style={{ flex:1 }}
          />
          <button className="btn btn-primary" onClick={handleSearch}
            disabled={loading || !query.trim()} style={{ whiteSpace:'nowrap' }}>
            {loading ? <div className="spinner" /> : <SearchIcon size={15} />}
            Search
          </button>
        </div>

        {/* Example queries */}
        <div style={{ display:'flex', gap:6, marginTop:12, flexWrap:'wrap' }}>
          <span style={{ fontSize:12, color:'var(--text2)', alignSelf:'center' }}>Try:</span>
          {['machine learning report','financial analysis','project proposal','research methodology'].map(q => (
            <button key={q} className="tag" style={{ cursor:'pointer', transition:'all 0.2s' }}
              onClick={() => { setQuery(q); }}>
              {q}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={14} /> {error}
        </div>
      )}

      {/* Results */}
      <AnimatePresence>
        {results && (
          <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}>
            <div className="section-title" style={{ marginBottom:12 }}>
              {results.total} result{results.total !== 1 ? 's' : ''} for "{results.query}"
            </div>

            {results.results.length === 0 ? (
              <div className="card" style={{ textAlign:'center', padding:40, color:'var(--text2)' }}>
                No documents found. Upload and index documents first.
              </div>
            ) : (
              results.results.map((r, i) => (
                <motion.div key={i} className="result-card card"
                  initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }}
                  transition={{ delay: i * 0.06 }}>
                  <div className="result-top">
                    <div style={{ display:'flex', alignItems:'center', gap:9 }}>
                      <FileText size={16} color="var(--accent)" />
                      <span style={{ fontWeight:600, fontSize:14 }}>{r.filename}</span>
                    </div>
                    <span className="tag accent" style={{ fontFamily:'var(--mono)' }}>
                      {Math.round(r.score * 100)}% match
                    </span>
                  </div>
                  <p style={{ fontSize:13, color:'var(--text2)', marginTop:9, lineHeight:1.7 }}>
                    {r.text?.slice(0, 260)}…
                  </p>
                  <div className="result-score-bar">
                    <div className="result-score-fill" style={{ width:`${Math.round(r.score*100)}%` }} />
                  </div>
                </motion.div>
              ))
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        .result-card { margin-bottom:12px; transition:border-color 0.2s; }
        .result-card:hover { border-color:var(--accent); }
        .result-top { display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px; }
        .result-score-bar {
          height:3px; background:var(--surface2); border-radius:2px;
          overflow:hidden; margin-top:10px;
        }
        .result-score-fill { height:100%; background:var(--accent); border-radius:2px; }
      `}</style>
    </div>
  )
}
