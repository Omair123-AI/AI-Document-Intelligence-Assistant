import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { CheckCircle, AlertCircle, ArrowRight, Upload as UploadIcon, Files } from 'lucide-react'
import UploadArea from '../components/UploadArea.jsx'
import { uploadFile, uploadMultiple } from '../services/api'

export default function UploadPage({ onDocLoaded }) {
  const [mode,    setMode]    = useState('single')  // single | multiple
  const [files,   setFiles]   = useState([])
  const [status,  setStatus]  = useState('idle')
  const [progress,setProgress]= useState(0)
  const [results, setResults] = useState([])
  const [error,   setError]   = useState('')
  const navigate = useNavigate()

  const reset = () => { setFiles([]); setStatus('idle'); setProgress(0); setResults([]); setError('') }

  const handleUpload = async () => {
    if (!files.length) return
    setStatus('uploading'); setProgress(0); setError('')
    try {
      if (mode === 'single') {
        const r = await uploadFile(files[0], setProgress)
        onDocLoaded(r.data)
        setResults([r.data])
      } else {
        const r = await uploadMultiple(files, setProgress)
        r.data.results.forEach(d => { if (d.success) onDocLoaded(d) })
        setResults(r.data.results)
      }
      setStatus('success')
    } catch (e) {
      setError(e.response?.data?.error || 'Upload failed — is the backend running?')
      setStatus('error')
    }
  }

  const successDocs = results.filter(r => r.success)
  const lastDoc     = successDocs[successDocs.length - 1]

  return (
    <div className="page" style={{ maxWidth: 820 }}>
      <div className="page-header">
        <h1 className="page-title">Upload Document</h1>
        <p className="page-subtitle">PDF or image — OCR extraction runs automatically</p>
      </div>

      {/* Mode toggle */}
      <div className="tabs" style={{ marginBottom: 20 }}>
        <button className={`tab ${mode === 'single' ? 'active' : ''}`}
          onClick={() => { setMode('single'); reset() }}>
          <UploadIcon size={13} style={{ display:'inline', marginRight:5 }} />Single File
        </button>
        <button className={`tab ${mode === 'multiple' ? 'active' : ''}`}
          onClick={() => { setMode('multiple'); reset() }}>
          <Files size={13} style={{ display:'inline', marginRight:5 }} />Multiple Files
        </button>
      </div>

      <UploadArea files={files} setFiles={setFiles} multiple={mode === 'multiple'} />

      {/* Progress */}
      {status === 'uploading' && (
        <motion.div className="prog-wrap" initial={{ opacity:0 }} animate={{ opacity:1 }} style={{ marginTop:14 }}>
          <div className="prog-bar"><div className="prog-fill" style={{ width:`${progress}%` }} /></div>
          <span className="mono" style={{ fontSize:12, color:'var(--text2)', minWidth:36 }}>{progress}%</span>
        </motion.div>
      )}

      {/* Error */}
      {error && (
        <div className="alert alert-error" style={{ marginTop:12 }}>
          <AlertCircle size={15} /> {error}
        </div>
      )}

      {/* Upload button */}
      {files.length > 0 && status !== 'success' && (
        <motion.button className="btn btn-primary"
          style={{ width:'100%', justifyContent:'center', padding:14, fontSize:15, marginTop:14 }}
          onClick={handleUpload} disabled={status === 'uploading'}
          initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }}>
          {status === 'uploading'
            ? <><div className="spinner" /> Processing {files.length > 1 ? `${files.length} files` : 'file'}…</>
            : <><UploadIcon size={16} /> Upload & Extract Text</>}
        </motion.button>
      )}

      {/* Results */}
      <AnimatePresence>
        {status === 'success' && (
          <motion.div initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }} style={{ marginTop:20 }}>

            <div className="alert alert-success">
              <CheckCircle size={16} />
              {successDocs.length} document{successDocs.length > 1 ? 's' : ''} processed successfully!
            </div>

            {/* Stats for each doc */}
            {successDocs.map((doc, i) => (
              <div key={i} className="card" style={{ marginBottom:12 }}>
                <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:10, flexWrap:'wrap', gap:8 }}>
                  <span style={{ fontWeight:600, fontSize:14 }}>{doc.filename}</span>
                  <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
                    <span className="tag">{doc.word_count?.toLocaleString()} words</span>
                    <span className="tag">{doc.language?.language_name}</span>
                    <span className="tag accent">{doc.file_type?.toUpperCase()}</span>
                  </div>
                </div>

                {/* Top keywords preview */}
                {doc.keywords?.length > 0 && (
                  <div style={{ display:'flex', flexWrap:'wrap', gap:5 }}>
                    {doc.keywords.slice(0,8).map(({ keyword }) => (
                      <span key={keyword} className="tag accent" style={{ fontSize:11 }}>{keyword}</span>
                    ))}
                  </div>
                )}

                {/* OCR preview */}
                <pre style={{
                  fontFamily:'var(--mono)', fontSize:11, color:'var(--text2)',
                  background:'var(--bg2)', borderRadius:7, padding:'10px 12px',
                  marginTop:10, maxHeight:100, overflow:'hidden',
                  whiteSpace:'pre-wrap', wordBreak:'break-word', lineHeight:1.7,
                }}>
                  {doc.ocr_text?.slice(0,250)}…
                </pre>
              </div>
            ))}

            <div style={{ display:'flex', gap:10, flexWrap:'wrap', marginTop:4 }}>
              <button className="btn btn-primary" onClick={() => navigate('/dashboard')}>
                View Dashboard <ArrowRight size={14} />
              </button>
              {lastDoc && (
                <button className="btn btn-secondary" onClick={() => navigate('/chat')}>
                  Chat with Doc
                </button>
              )}
              <button className="btn btn-outline" onClick={reset}>Upload More</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        .prog-wrap { display:flex; align-items:center; gap:12px; }
        .prog-bar  { flex:1; height:6px; background:var(--surface2); border-radius:3px; overflow:hidden; }
        .prog-fill { height:100%; background:var(--accent); border-radius:3px; transition:width 0.3s; }
      `}</style>
    </div>
  )
}
