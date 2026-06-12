import React from 'react'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'

const TT = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:8, padding:'7px 12px', fontSize:12 }}>
      <p style={{ color:'var(--text2)', marginBottom:3 }}>{label}</p>
      <p style={{ color:'var(--accent)' }}>{payload[0].value} upload{payload[0].value !== 1 ? 's' : ''}</p>
    </div>
  )
}

export default function UploadTimelineChart({ data = [] }) {
  if (!data.length) return (
    <div style={{ height:160, display:'flex', alignItems:'center', justifyContent:'center', color:'var(--text2)', fontSize:13 }}>
      No upload history yet
    </div>
  )
  return (
    <ResponsiveContainer width="100%" height={160}>
      <AreaChart data={data} margin={{ left:-10, right:8, top:8, bottom:0 }}>
        <defs>
          <linearGradient id="aGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%"  stopColor="#6c63ff" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#6c63ff" stopOpacity={0}   />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
        <XAxis dataKey="date" tick={{ fontSize:10, fill:'var(--text2)' }} />
        <YAxis tick={{ fontSize:10, fill:'var(--text2)' }} allowDecimals={false} />
        <Tooltip content={<TT />} />
        <Area type="monotone" dataKey="count" stroke="#6c63ff" strokeWidth={2}
          fill="url(#aGrad)" dot={{ fill:'#6c63ff', r:3 }} />
      </AreaChart>
    </ResponsiveContainer>
  )
}
