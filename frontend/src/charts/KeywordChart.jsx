import React from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'

const COLORS = ['#6c63ff','#00d4ff','#ff6b9d','#00e676','#ffab40','#7c73ff','#00b8d9','#ff4081','#69f0ae','#ffd740']

const TT = ({ active, payload }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:8, padding:'8px 12px', fontSize:12 }}>
      <p style={{ color:'var(--text)' }}>{payload[0].payload.fullKw}</p>
      <p style={{ color:'var(--accent)' }}>Score: {payload[0].value}</p>
    </div>
  )
}

export default function KeywordChart({ keywords = [] }) {
  const data = keywords.map(k => ({
    name:   k.keyword?.length > 13 ? k.keyword.slice(0,13)+'…' : k.keyword,
    fullKw: k.keyword,
    score:  k.score,
  }))
  if (!data.length) return null
  return (
    <ResponsiveContainer width="100%" height={190}>
      <BarChart data={data} layout="vertical" margin={{ left:0, right:16, top:4, bottom:4 }}>
        <XAxis type="number" domain={[0,1]} tick={{ fontSize:10, fill:'var(--text2)' }} />
        <YAxis dataKey="name" type="category" width={96} tick={{ fontSize:11, fill:'var(--text2)' }} />
        <Tooltip content={<TT />} />
        <Bar dataKey="score" radius={[0,4,4,0]}>
          {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
