import React from 'react'
import { GitCompare } from 'lucide-react'

export default function SimilarityCard({ result }) {
  if (!result) return null

  const { similarity_score, similarity_percentage, verdict, matching_sections = [] } = result
  const score  = similarity_score || 0
  const color  = score > 0.75 ? 'var(--success)' : score > 0.45 ? 'var(--warning)' : 'var(--error)'
  const tagCls = score > 0.75 ? 'success' : score > 0.45 ? 'warning' : 'error'

  return (
    <div className="card">
      <div className="section-title"><GitCompare size={13} /> Similarity Result</div>

      <div className="sim-row">
        <div className="sim-ring" style={{ borderColor: color }}>
          <span className="sim-pct" style={{ color }}>{similarity_percentage}</span>
        </div>
        <div>
          <p style={{ fontWeight: 700, fontSize: 16, marginBottom: 6 }}>Document Similarity</p>
          <p style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 8 }}>
            Cosine score: <span className="mono">{similarity_score}</span>
          </p>
          <span className={`tag ${tagCls}`}>{verdict}</span>
        </div>
      </div>

      {matching_sections.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <div className="section-title" style={{ marginBottom: 10 }}>Matching Sections</div>
          {matching_sections.map((m, i) => (
            <div key={i} className="match-block">
              <p className="match-line"><b>A:</b> {m.sentence_a}</p>
              <p className="match-line"><b>B:</b> {m.sentence_b}</p>
              <span className="tag success" style={{ fontSize: 11, marginTop: 5, display: 'inline-block' }}>
                {Math.round(m.similarity * 100)}% similar
              </span>
            </div>
          ))}
        </div>
      )}

      <style>{`
        .sim-row { display: flex; align-items: center; gap: 22px; }
        .sim-ring {
          width: 90px; height: 90px; border-radius: 50%; flex-shrink: 0;
          border: 3px solid var(--accent);
          background: rgba(108,99,255,.08);
          display: flex; align-items: center; justify-content: center;
        }
        .sim-pct { font-size: 19px; font-weight: 700; font-family: var(--mono); }
        .match-block {
          background: var(--surface2); border-radius: 8px;
          padding: 10px 13px; margin-bottom: 8px;
          border: 1px solid var(--border);
        }
        .match-line { font-size: 12px; color: var(--text2); line-height: 1.6; }
      `}</style>
    </div>
  )
}
