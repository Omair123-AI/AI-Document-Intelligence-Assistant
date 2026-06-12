import React, { useState } from 'react'
import { Languages, Zap, Copy, CheckCircle } from 'lucide-react'
import { translateText } from '../services/api'

const LANGS = ['urdu','arabic','french','german','spanish','chinese','hindi','english']

export default function TranslationCard({ text = '' }) {
  const [lang,   setLang]   = useState('urdu')
  const [result, setResult] = useState(null)
  const [loading,setLoading]= useState(false)
  const [copied, setCopied] = useState(false)

  const rtl = ['urdu','arabic'].includes(lang)

  const handle = async () => {
    if (!text) return
    setLoading(true)
    try {
      const r = await translateText(text, lang)
      setResult(r.data)
    } catch (e) { console.error(e) }
    setLoading(false)
  }

  const copy = () => {
    navigator.clipboard.writeText(result?.translation || '')
    setCopied(true); setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="card">
      <div className="section-title"><Languages size={13} /> Translation</div>

      <div style={{ display: 'flex', gap: 10, marginBottom: 14, flexWrap: 'wrap' }}>
        <select value={lang} onChange={e => setLang(e.target.value)} style={{ flex: 1, minWidth: 140 }}>
          {LANGS.map(l => (
            <option key={l} value={l}>{l.charAt(0).toUpperCase() + l.slice(1)}</option>
          ))}
        </select>
        <button className="btn btn-primary" onClick={handle} disabled={loading || !text}>
          {loading ? <><div className="spinner" /> Translating…</> : <><Zap size={14} /> Translate</>}
        </button>
      </div>

      {result && (
        <div className="trans-result">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <span className="tag accent">{result.target_language}</span>
            <button className="btn btn-secondary" style={{ padding: '4px 10px', fontSize: 12 }} onClick={copy}>
              {copied ? <CheckCircle size={12} color="var(--success)" /> : <Copy size={12} />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <p style={{
            fontSize: 14, lineHeight: 1.9, whiteSpace: 'pre-wrap',
            direction: rtl ? 'rtl' : 'ltr', textAlign: rtl ? 'right' : 'left',
          }}>
            {result.translation}
          </p>
        </div>
      )}

      <style>{`
        .trans-result {
          background: var(--bg2); border-radius: 8px; padding: 14px;
          border: 1px solid var(--border);
        }
      `}</style>
    </div>
  )
}
