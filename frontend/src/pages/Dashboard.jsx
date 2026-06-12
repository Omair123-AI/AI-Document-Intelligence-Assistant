import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
  FileText, Search, MessageSquare, GitCompare,
  Globe, AlignLeft, BookOpen, BarChart2, Upload, Clock
} from 'lucide-react'
import { getStats } from '../services/api'
import LanguageChart      from '../charts/LanguageChart.jsx'
import KeywordChart       from '../charts/KeywordChart.jsx'
import UploadTimelineChart from '../charts/UploadTimelineChart.jsx'
import OCRStatsChart      from '../charts/OCRStatsChart.jsx'
import DocumentTypeChart  from '../charts/DocumentTypeChart.jsx'

export default function Dashboard({ docData, allDocs }) {
  const [stats,  setStats]  = useState(null)
  const [loading,setLoading]= useState(true)

  useEffect(() => {
    getStats()
      .then(r => setStats(r.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [allDocs.length])  // refresh when new doc uploaded

  if (loading) return (
    <div className="page">
      <div style={{ display:'flex', alignItems:'center', gap:10, color:'var(--text2)', paddingTop:60 }}>
        <div className="spinner" /> Loading dashboard…
      </div>
    </div>
  )

  const s = stats || {}
  const statCards = [
    { icon: FileText,      label: 'Total Documents',  value: s.total_documents  || 0, color: '#6c63ff' },
    { icon: BookOpen,      label: 'Total Pages',       value: s.total_pages      || 0, color: '#00d4ff' },
    { icon: AlignLeft,     label: 'Words Extracted',   value: (s.total_words||0).toLocaleString(),  color: '#ff6b9d' },
    { icon: Globe,         label: 'Languages Found',   value: s.language_distribution?.length || 0, color: '#00e676' },
    { icon: Search,        label: 'Total Searches',    value: s.total_searches   || 0, color: '#ffab40' },
    { icon: MessageSquare, label: 'Chat Queries',      value: s.total_chats      || 0, color: '#7c73ff' },
  ]

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">Real-time analytics across all uploaded documents</p>
      </div>

      {s.total_documents === 0 && (
        <div className="no-doc" style={{ marginBottom:24 }}>
          <Upload size={44} color="var(--border)" />
          <h3>No documents yet</h3>
          <p>Upload documents to see analytics here.</p>
          <Link to="/upload" className="btn btn-primary">Upload Now</Link>
        </div>
      )}

      {/* ── Stat Cards ─────────────────────────── */}
      <motion.div className="stats-grid"
        initial={{ opacity:0, y:14 }} animate={{ opacity:1, y:0 }}>
        {statCards.map(({ icon: Icon, label, value, color }) => (
          <div key={label} className="stat-card">
            <div className="stat-icon" style={{ background:`${color}1a`, color }}>
              <Icon size={17} />
            </div>
            <span className="stat-value">{value}</span>
            <span className="stat-label">{label}</span>
          </div>
        ))}
      </motion.div>

      {/* ── Charts Row 1 ───────────────────────── */}
      <div className="dash-grid" style={{ marginBottom:20 }}>

        {/* Document Type Distribution */}
        <motion.div className="card" initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:0.1 }}>
          <div className="section-title"><FileText size={13} /> Document Type Distribution</div>
          <DocumentTypeChart data={s.type_distribution || []} />
          <div style={{ display:'flex', gap:12, justifyContent:'center', marginTop:8 }}>
            {(s.type_distribution||[]).map(d => (
              <div key={d.type} style={{ textAlign:'center' }}>
                <p style={{ fontFamily:'var(--mono)', fontSize:18, fontWeight:700,
                  color: d.type==='pdf' ? '#6c63ff' : '#00d4ff' }}>{d.count}</p>
                <p style={{ fontSize:11, color:'var(--text2)', textTransform:'uppercase' }}>{d.type}</p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Language Distribution */}
        <motion.div className="card" initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:0.15 }}>
          <div className="section-title"><Globe size={13} /> Language Distribution</div>
          <LanguageChart data={s.language_distribution || []} />
        </motion.div>

      </div>

      {/* ── Charts Row 2 ───────────────────────── */}
      <div className="dash-grid" style={{ marginBottom:20 }}>

        {/* Upload Timeline */}
        <motion.div className="card" initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:0.2 }}>
          <div className="section-title"><Clock size={13} /> Upload Activity Timeline</div>
          <UploadTimelineChart data={s.upload_timeline || []} />
        </motion.div>

        {/* OCR Stats */}
        <motion.div className="card" initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:0.25 }}>
          <div className="section-title"><BarChart2 size={13} /> OCR Statistics</div>
          <OCRStatsChart
            pages={s.total_pages || 0}
            words={s.total_words || 0}
            chars={s.total_chars || 0}
          />
          <div style={{ display:'flex', gap:16, marginTop:10 }}>
            {[
              ['Pages',      s.total_pages || 0,                         '#6c63ff'],
              ['Words',      (s.total_words||0).toLocaleString(),         '#00d4ff'],
              ['Characters', (s.total_chars||0).toLocaleString(),         '#ff6b9d'],
            ].map(([l,v,c]) => (
              <div key={l}>
                <p style={{ fontFamily:'var(--mono)', fontSize:15, fontWeight:700, color:c }}>{v}</p>
                <p style={{ fontSize:11, color:'var(--text2)' }}>{l}</p>
              </div>
            ))}
          </div>
        </motion.div>

      </div>

      {/* ── Top Keywords ───────────────────────── */}
      {(s.top_keywords||[]).length > 0 && (
        <motion.div className="card" style={{ marginBottom:20 }}
          initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:0.3 }}>
          <div className="section-title"><AlignLeft size={13} /> Most Frequently Extracted Keywords</div>
          <KeywordChart keywords={(s.top_keywords||[]).map(k => ({ keyword: k.keyword, score: Math.min(k.count / 10, 1) }))} />
          <div style={{ display:'flex', flexWrap:'wrap', gap:6, marginTop:10 }}>
            {(s.top_keywords||[]).map(({ keyword, count }) => (
              <span key={keyword} className="tag accent" title={`${count} documents`}>{keyword}</span>
            ))}
          </div>
        </motion.div>
      )}

      {/* ── Recent Documents ───────────────────── */}
      {(s.recent_documents||[]).length > 0 && (
        <motion.div className="card"
          initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:0.35 }}>
          <div className="section-title"><FileText size={13} /> Recent Documents</div>
          <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
            {(s.recent_documents||[]).map((doc, i) => (
              <div key={i} className="recent-row">
                <div style={{ display:'flex', alignItems:'center', gap:9 }}>
                  <FileText size={14} color="var(--accent)" />
                  <span style={{ fontSize:13, fontWeight:500 }}>{doc.filename}</span>
                </div>
                <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
                  <span className="tag" style={{ fontSize:11 }}>{doc.word_count?.toLocaleString()} w</span>
                  <span className="tag" style={{ fontSize:11 }}>{doc.language || '—'}</span>
                  <span className="tag" style={{ fontSize:11 }}>{doc.uploaded_at}</span>
                  <span className={`tag ${doc.file_type==='pdf'?'accent':'cyan'}`} style={{ fontSize:11 }}>
                    {doc.file_type?.toUpperCase()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      <style>{`
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(6,1fr);
          gap: 12px; margin-bottom: 20px;
        }
        @media (max-width:1100px) { .stats-grid { grid-template-columns: repeat(3,1fr); } }
        @media (max-width:650px)  { .stats-grid { grid-template-columns: repeat(2,1fr); } }

        .dash-grid { display:grid; grid-template-columns:1fr 1fr; gap:20px; }
        @media (max-width:860px) { .dash-grid { grid-template-columns:1fr; } }

        .recent-row {
          display:flex; align-items:center; justify-content:space-between;
          padding:9px 12px; background:var(--surface2); border-radius:8px;
          border:1px solid var(--border); flex-wrap:wrap; gap:8px;
        }
      `}</style>
    </div>
  )
}
