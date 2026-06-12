import React, { useState } from 'react'
import { FileText, Copy, CheckCircle, ChevronDown, ChevronUp } from 'lucide-react'

export default function OCRViewer({ text = '', wordCount, charCount }) {
  const [expanded, setExpanded] = useState(false)
  const [copied,   setCopied]   = useState(false)

  const copy = () => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const preview = expanded ? text : text.slice(0, 500)

  return (
    <div className="ocr-viewer card">
      <div className="ocr-header">
        <div className="section-title" style={{ margin: 0 }}>
          <FileText size={13} /> Extracted Text (OCR)
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {wordCount && <span className="tag" style={{ fontSize: 11 }}>{wordCount.toLocaleString()} words</span>}
          <button className="btn btn-secondary" style={{ padding: '5px 10px', fontSize: 12 }} onClick={copy}>
            {copied ? <CheckCircle size={13} color="var(--success)" /> : <Copy size={13} />}
            {copied ? 'Copied' : 'Copy'}
          </button>
          <button className="btn btn-secondary" style={{ padding: '5px 10px', fontSize: 12 }}
            onClick={() => setExpanded(p => !p)}>
            {expanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
            {expanded ? 'Collapse' : 'Expand'}
          </button>
        </div>
      </div>

      <pre className="ocr-text">
        {preview}{!expanded && text.length > 500 ? '\n…[click Expand to see full text]' : ''}
      </pre>

      {charCount && (
        <p style={{ fontSize: 11, color: 'var(--text2)', marginTop: 8 }}>
          {charCount.toLocaleString()} characters
        </p>
      )}

      <style>{`
        .ocr-viewer { }
        .ocr-header {
          display: flex; align-items: center; justify-content: space-between;
          margin-bottom: 12px; flex-wrap: wrap; gap: 8px;
        }
        .ocr-text {
          font-family: var(--mono); font-size: 12px; color: var(--text2);
          white-space: pre-wrap; word-break: break-word; line-height: 1.8;
          background: var(--bg2); border-radius: 8px; padding: 14px;
          max-height: ${`500px`}; overflow-y: auto;
        }
      `}</style>
    </div>
  )
}
