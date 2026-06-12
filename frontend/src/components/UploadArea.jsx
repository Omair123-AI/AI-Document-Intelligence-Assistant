import React, { useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, FileText, Image, X } from 'lucide-react'

export default function UploadArea({ files, setFiles, multiple = false }) {
  const onDrop = useCallback((accepted) => {
    if (multiple) setFiles(prev => [...prev, ...accepted])
    else          setFiles(accepted.slice(0, 1))
  }, [multiple, setFiles])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'image/png':  ['.png'],
      'image/jpeg': ['.jpg', '.jpeg'],
    },
    maxFiles: multiple ? 20 : 1,
    maxSize:  16 * 1024 * 1024,
  })

  const remove = (idx) => setFiles(prev => prev.filter((_, i) => i !== idx))

  return (
    <div>
      <div {...getRootProps()}
        className={`drop-area ${isDragActive ? 'active' : ''} ${files.length ? 'has-files' : ''}`}>
        <input {...getInputProps()} />
        <AnimatePresence mode="wait">
          {files.length === 0 ? (
            <motion.div key="empty" className="drop-inner"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div className="drop-icon-wrap">
                <Upload size={30} color="var(--accent)" />
              </div>
              <h3 className="drop-title">
                {isDragActive ? 'Release to upload' : 'Drop files here'}
              </h3>
              <p className="drop-hint">or click to browse</p>
              <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
                {['PDF', 'PNG', 'JPG', 'JPEG'].map(f => (
                  <span key={f} className="tag">{f}</span>
                ))}
              </div>
              <p style={{ fontSize: 11, color: 'var(--text2)', marginTop: 6 }}>
                Max 16 MB{multiple ? ' · Multiple files supported' : ''}
              </p>
            </motion.div>
          ) : (
            <motion.div key="has" className="drop-inner"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              style={{ gap: 6 }}>
              <Upload size={22} color="var(--accent)" />
              <p style={{ fontSize: 13, color: 'var(--text2)' }}>
                {multiple ? `${files.length} file${files.length > 1 ? 's' : ''} selected · click to add more` : 'Click or drop to replace'}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {files.length > 0 && (
        <div className="file-list">
          {files.map((f, i) => (
            <motion.div key={i} className="file-item"
              initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {f.type === 'application/pdf'
                  ? <FileText size={15} color="var(--accent)" />
                  : <Image    size={15} color="var(--accent2)" />}
                <span className="file-name">{f.name}</span>
                <span className="tag" style={{ fontSize: 10 }}>
                  {(f.size / 1024).toFixed(0)} KB
                </span>
              </div>
              <button className="file-remove" onClick={e => { e.stopPropagation(); remove(i) }}>
                <X size={13} />
              </button>
            </motion.div>
          ))}
        </div>
      )}

      <style>{`
        .drop-area {
          border: 2px dashed var(--border);
          border-radius: var(--radius);
          padding: 40px 24px;
          text-align: center;
          cursor: pointer;
          transition: all 0.2s;
          background: var(--surface);
          display: flex; align-items: center; justify-content: center;
          min-height: 200px;
        }
        .drop-area:hover, .drop-area.active {
          border-color: var(--accent);
          background: rgba(108,99,255,.05);
        }
        .drop-area.has-files { border-color: var(--accent); border-style: solid; min-height: 80px; }

        .drop-inner {
          display: flex; flex-direction: column;
          align-items: center; gap: 8px;
        }
        .drop-icon-wrap {
          width: 64px; height: 64px; border-radius: 16px;
          background: rgba(108,99,255,.12);
          display: flex; align-items: center; justify-content: center;
          margin-bottom: 4px;
        }
        .drop-title { font-size: 17px; font-weight: 600; }
        .drop-hint  { font-size: 13px; color: var(--text2); }

        .file-list { display: flex; flex-direction: column; gap: 6px; margin-top: 10px; }
        .file-item {
          display: flex; align-items: center; justify-content: space-between;
          background: var(--surface2); border: 1px solid var(--border);
          border-radius: 8px; padding: 9px 12px;
        }
        .file-name {
          font-size: 13px; max-width: 260px;
          overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
        }
        .file-remove {
          background: transparent; color: var(--text2); padding: 3px;
          border-radius: 4px; transition: color 0.2s;
        }
        .file-remove:hover { color: var(--error); }
      `}</style>
    </div>
  )
}
