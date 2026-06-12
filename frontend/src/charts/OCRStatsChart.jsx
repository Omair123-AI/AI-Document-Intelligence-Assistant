import React from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'

const TT = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:8, padding:'7px 12px', fontSize:12 }}>
      <p style={{ color:'var(--text2)', marginBottom:3 }}>{label}</p>
      <p style={{ color:'var(--accent)' }}>{payload[0].value?.toLocaleString()}</p>
    </div>
  )
}

export default function OCRStatsChart({ pages = 0, words = 0, chars = 0 }) {
  const data = [
    { name: 'Pages',      value: pages, color: '#6c63ff' },
    { name: 'Words (÷10)',value: Math.round(words / 10), color: '#00d4ff' },
    { name: 'Chars (÷100)',value: Math.round(chars / 100), color: '#ff6b9d' },
  ]
  return (
    <ResponsiveContainer width="100%" height={160}>
      <BarChart data={data} margin={{ left:-10, right:8, top:8, bottom:0 }}>
        <XAxis dataKey="name" tick={{ fontSize:11, fill:'var(--text2)' }} />
        <YAxis tick={{ fontSize:10, fill:'var(--text2)' }} allowDecimals={false} />
        <Tooltip content={<TT />} />
        <Bar dataKey="value" radius={[5,5,0,0]}>
          {data.map((d, i) => <Cell key={i} fill={d.color} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
