import React from 'react'
import { Hash, Cpu } from 'lucide-react'
import KeywordChart from '../charts/KeywordChart'

export default function KeywordCard({ keywords = [], skillsTech = {} }) {
  const techs      = skillsTech?.technologies || []
  const topKws     = keywords.slice(0, 12)

  return (
    <div className="card">
      <div className="section-title"><Hash size={13} /> Keywords</div>

      {topKws.length > 0 ? (
        <>
          <KeywordChart keywords={topKws} />
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 12 }}>
            {topKws.map(({ keyword, score }) => (
              <span key={keyword} className="tag accent" title={`Score: ${score}`}>
                {keyword}
              </span>
            ))}
          </div>
        </>
      ) : (
        <p style={{ color: 'var(--text2)', fontSize: 13 }}>No keywords extracted.</p>
      )}

      {techs.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <div className="section-title"><Cpu size={13} /> Technologies Detected</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {techs.map(t => (
              <span key={t} className="tag cyan">{t}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
