import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
  FileDown, CheckCircle, Upload, FileText,
  Languages, Hash, GitCompare, MessageSquare, Globe, Cpu
} from 'lucide-react'
import { translateText, autoGenerateQA, compareDocs, generateReport, getDownloadUrl } from '../services/api'
import DownloadReport from '../components/DownloadReport.jsx'

const SECTIONS = [
  { key: 'ocr',         label: 'OCR Extracted Text',   icon: FileText     },
  { key: 'keywords',    label: 'Keywords',              icon: Hash         },
  { key: 'skills',      label: 'Technologies',          icon: Cpu          },
  { key: 'language',    label: 'Language Info',         icon: Globe        },
  { key: 'translation', label: 'Translation',           icon: Languages    },
  { key: 'qa',          label: 'Q&A / Chat History',    icon: MessageSquare},
  { key: 'similarity',  label: 'Similarity Results',    icon: GitCompare   },
]

const LANGS = ['urdu','arabic','french','german','spanish','chinese','hindi','english']

export default function Reports({ docData, allDocs }) {
  const [selected,   setSelected]   = useState(['ocr','keywords','skills','language'])
  const [transLang,  setTransLang]  = useState('urdu')
  const [simDocIdx,  setSimDocIdx]  = useState(1)
  const [status,     setStatus]     = useState('idle')
  const [progress,   setProgress]   = useState({ step:'', done:0, total:0 })
  const [reportFile, setReportFile] = useState(null)

  const toggle = k => setSelected(p => p.includes(k) ? p.filter(x => x !== k) : [...p, k])

  const build = async () => {
    if (!docData) return
    setStatus('building')
    const selectedList = SECTIONS.filter(s => selected.includes(s.key))
    const total = selectedList.length
    let done = 0

    const data = {
      filename:       docData.filename,
      ocr_text:       selected.includes('ocr')      ? docData.ocr_text  : '',
      language:       selected.includes('language') ? docData.language  : null,
      keywords:       selected.includes('keywords') ? docData.keywords  : [],
      skills_tech:    selected.includes('skills')   ? docData.skills_tech : {},
      word_count:     docData.word_count,
      char_count:     docData.char_count,
      sentence_count: docData.sentence_count,
    }

    try {
      if (selected.includes('translation')) {
        setProgress({ step:'Translating…', done:++done, total })
        const r = await translateText(docData.ocr_text, transLang)
        data.translation = r.data
      }
      if (selected.includes('qa')) {
        setProgress({ step:'Generating Q&A…', done:++done, total })
        const r = await autoGenerateQA(docData.ocr_text, 6)
        data.qa_pairs = r.data.qa_pairs
      }
      if (selected.includes('similarity') && allDocs.length > 1) {
        setProgress({ step:'Checking similarity…', done:++done, total })
        const docB = allDocs[simDocIdx] || allDocs[0]
        const r    = await compareDocs(docData.ocr_text, docB.ocr_text)
        data.similarity = r.data
      }

      setProgress({ step:'Building PDF…', done:total, total })
      const r = await generateReport(data)
      setReportFile(r.data.filename)
      setStatus('done')
    } catch (e) {
      console.error(e)
      setStatus('error')
    }
  }

  if (!docData) return (
    <div className="page">
      <div className="no-doc">
        <Upload size={48} color="var(--border)" />
        <h3>No Document Loaded</h3>
        <p>Upload a document first to generate a report.</p>
        <Link to="/upload" className="btn btn-primary">Go to Upload</Link>
      </div>
    </div>
  )

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Generate Report</h1>
        <p className="page-subtitle">Download a complete PDF with all analysis results</p>
      </div>

      <div className="report-layout">

        {/* ── Config panel ─────────────────── */}
        <motion.div className="card config-panel"
          initial={{ opacity:0 }} animate={{ opacity:1 }}>

          <div className="section-title" style={{ marginBottom:14 }}>Select Sections</div>
          <div className="sec-grid">
            {SECTIONS.map(({ key, label, icon: Icon }) => (
              <div key={key}
                className={`sec-card ${selected.includes(key) ? 'on' : ''}`}
                onClick={() => toggle(key)}>
                <div className="sec-check">
                  {selected.includes(key) && <CheckCircle size={13} color="var(--accent)" />}
                </div>
                <Icon size={19} color={selected.includes(key) ? 'var(--accent)' : 'var(--text2)'} />
                <span>{label}</span>
              </div>
            ))}
          </div>

          {/* Translation lang */}
          {selected.includes('translation') && (
            <div style={{ marginTop:14 }}>
              <div className="section-title" style={{ marginBottom:7 }}>Translate To</div>
              <select value={transLang} onChange={e => setTransLang(e.target.value)} style={{ width:'100%' }}>
                {LANGS.map(l => <option key={l} value={l}>{l.charAt(0).toUpperCase()+l.slice(1)}</option>)}
              </select>
            </div>
          )}

          {/* Similarity doc picker */}
          {selected.includes('similarity') && allDocs.length > 1 && (
            <div style={{ marginTop:14 }}>
              <div className="section-title" style={{ marginBottom:7 }}>Compare With</div>
              <select value={simDocIdx} onChange={e => setSimDocIdx(Number(e.target.value))} style={{ width:'100%' }}>
                {allDocs.filter(d => d.doc_id !== docData.doc_id).map((d, i) => (
                  <option key={d.doc_id} value={i}>{d.filename}</option>
                ))}
              </select>
            </div>
          )}

          {/* Doc info */}
          <div style={{ marginTop:16, padding:12, background:'var(--surface2)', borderRadius:8, border:'1px solid var(--border)' }}>
            <div className="section-title" style={{ marginBottom:8 }}>Current Document</div>
            <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:8 }}>
              <FileText size={14} color="var(--accent)" />
              <span style={{ fontSize:13, wordBreak:'break-all' }}>{docData.filename}</span>
            </div>
            <div style={{ display:'flex', flexWrap:'wrap', gap:5 }}>
              <span className="tag">{docData.word_count?.toLocaleString()} words</span>
              <span className="tag">{docData.language?.language_name}</span>
              <span className="tag">{docData.file_type?.toUpperCase()}</span>
            </div>
          </div>

          <button className="btn btn-primary"
            style={{ width:'100%', justifyContent:'center', marginTop:16, padding:13, fontSize:15 }}
            onClick={build}
            disabled={status === 'building' || selected.length === 0}>
            {status === 'building'
              ? <><div className="spinner" /> Building…</>
              : <><FileDown size={16} /> Generate PDF Report</>}
          </button>
        </motion.div>

        {/* ── Status panel ─────────────────── */}
        <div style={{ flex:1 }}>

          {status === 'idle' && (
            <div className="card status-idle">
              <FileDown size={50} color="var(--border)" />
              <h3>Configure & Generate</h3>
              <p>Select sections on the left then click Generate PDF Report.</p>
              <div className="idle-list">
                {SECTIONS.map(({ key, label, icon: Icon }) => (
                  <div key={key} className={`idle-item ${selected.includes(key) ? 'on' : ''}`}>
                    <Icon size={13} /><span>{label}</span>
                    {selected.includes(key) && <CheckCircle size={12} color="var(--success)" style={{ marginLeft:'auto' }} />}
                  </div>
                ))}
              </div>
            </div>
          )}

          {status === 'building' && (
            <div className="card" style={{ padding:28 }}>
              <div style={{ display:'flex', alignItems:'center', gap:10, fontSize:14, marginBottom:18 }}>
                <div className="spinner" /><span>{progress.step}</span>
              </div>
              <div style={{ height:6, background:'var(--surface2)', borderRadius:3, overflow:'hidden', marginBottom:6 }}>
                <motion.div style={{ height:'100%', background:'var(--accent)', borderRadius:3 }}
                  animate={{ width:`${(progress.done/Math.max(progress.total,1))*100}%` }}
                  transition={{ duration:0.4 }} />
              </div>
              <p style={{ fontSize:12, color:'var(--text2)', marginBottom:18 }}>
                {progress.done}/{progress.total} steps
              </p>
              {SECTIONS.filter(s => selected.includes(s.key)).map(({ key, label, icon: Icon }, i) => (
                <div key={key} style={{ display:'flex', alignItems:'center', gap:9, fontSize:13, padding:'5px 0',
                  color: progress.done > i ? 'var(--success)' : progress.done === i ? 'var(--text)' : 'var(--text2)' }}>
                  {progress.done > i
                    ? <CheckCircle size={13} color="var(--success)" />
                    : progress.done === i
                      ? <div className="spinner" style={{ width:13, height:13 }} />
                      : <div style={{ width:13, height:13, borderRadius:'50%', border:'2px solid var(--border)' }} />}
                  <Icon size={13} />{label}
                </div>
              ))}
            </div>
          )}

          {status === 'done' && (
            <motion.div className="card status-done"
              initial={{ opacity:0, scale:0.96 }} animate={{ opacity:1, scale:1 }}>
              <div className="done-ring">
                <CheckCircle size={40} color="var(--success)" />
              </div>
              <h3>Report Ready!</h3>
              <p>Your PDF report is ready to download.</p>
              <DownloadReport filename={reportFile} />
              <button className="btn btn-secondary" style={{ marginTop:10 }}
                onClick={() => setStatus('idle')}>
                Generate Another
              </button>
            </motion.div>
          )}

          {status === 'error' && (
            <div className="card" style={{ textAlign:'center', padding:40 }}>
              <p style={{ color:'var(--error)', marginBottom:16 }}>
                Report generation failed — check backend connection.
              </p>
              <button className="btn btn-secondary" onClick={() => setStatus('idle')}>Try Again</button>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .report-layout { display:flex; gap:22px; align-items:flex-start; }
        .config-panel  { width:310px; flex-shrink:0; }

        .sec-grid { display:grid; grid-template-columns:1fr 1fr; gap:9px; }
        .sec-card {
          background:var(--surface2); border:1px solid var(--border);
          border-radius:9px; padding:13px 10px;
          display:flex; flex-direction:column; align-items:center; gap:7px;
          cursor:pointer; transition:all 0.2s; font-size:12px;
          color:var(--text2); position:relative; text-align:center;
        }
        .sec-card:hover { border-color:var(--accent); color:var(--text); }
        .sec-card.on    { border-color:var(--accent); background:rgba(108,99,255,.1); color:var(--text); }
        .sec-check      { position:absolute; top:5px; right:5px; }

        .status-idle {
          display:flex; flex-direction:column; align-items:center;
          gap:12px; padding:44px; text-align:center; color:var(--text2); min-height:300px;
        }
        .status-idle h3 { color:var(--text); font-size:18px; }
        .idle-list { display:flex; flex-direction:column; gap:7px; width:100%; max-width:230px; margin-top:6px; }
        .idle-item {
          display:flex; align-items:center; gap:8px; font-size:12px;
          padding:7px 10px; border-radius:7px; background:var(--surface2);
          color:var(--text2); transition:all 0.2s;
        }
        .idle-item.on { color:var(--text); border:1px solid var(--border); }

        .status-done {
          display:flex; flex-direction:column; align-items:center;
          gap:13px; padding:50px; text-align:center;
        }
        .done-ring {
          width:80px; height:80px; border-radius:50%;
          background:rgba(0,230,118,.08); border:2px solid var(--success);
          display:flex; align-items:center; justify-content:center;
        }
        .status-done h3 { font-size:21px; }
        .status-done p  { color:var(--text2); font-size:14px; }

        @media (max-width:760px) {
          .report-layout { flex-direction:column; }
          .config-panel  { width:100%; }
        }
      `}</style>
    </div>
  )
}
