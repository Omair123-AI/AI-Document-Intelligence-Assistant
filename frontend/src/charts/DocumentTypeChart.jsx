import React from 'react'
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts'

const COLORS = { pdf: '#6c63ff', image: '#00d4ff' }

const TT = ({ active, payload }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:8, padding:'7px 12px', fontSize:12 }}>
      <p style={{ color:'var(--text)' }}>{payload[0].name?.toUpperCase()}</p>
      <p style={{ color: COLORS[payload[0].name] || '#6c63ff' }}>{payload[0].value} file{payload[0].value !== 1 ? 's' : ''}</p>
    </div>
  )
}

export default function DocumentTypeChart({ data = [] }) {
  // data: [{type:'pdf', count:3}, {type:'image', count:2}]
  const normalized = data.map(d => ({
    name:  d.type,
    value: d.count,
  })).filter(d => d.value > 0)

  if (!normalized.length) return (
    <div style={{ height:160, display:'flex', alignItems:'center', justifyContent:'center', color:'var(--text2)', fontSize:13 }}>
      No documents yet
    </div>
  )

  return (
    <ResponsiveContainer width="100%" height={160}>
      <PieChart>
        <Pie data={normalized} cx="50%" cy="50%"
          outerRadius={60} dataKey="value" paddingAngle={4}>
          {normalized.map((d, i) => (
            <Cell key={i} fill={COLORS[d.name] || '#6c63ff'} />
          ))}
        </Pie>
        <Tooltip content={<TT />} />
        <Legend iconType="circle" formatter={v => v.toUpperCase()}
          wrapperStyle={{ fontSize:12, color:'var(--text2)' }} />
      </PieChart>
    </ResponsiveContainer>
  )
}
