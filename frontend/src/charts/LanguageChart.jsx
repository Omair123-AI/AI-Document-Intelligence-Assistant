import React from 'react'
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts'

const COLORS = ['#6c63ff','#00d4ff','#ff6b9d','#00e676','#ffab40','#7c73ff']

const TT = ({ active, payload }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:8, padding:'7px 12px', fontSize:12 }}>
      <p style={{ color:'var(--text)' }}>{payload[0].name}</p>
      <p style={{ color: COLORS[0] }}>{payload[0].value}%</p>
    </div>
  )
}

export default function LanguageChart({ data = [] }) {
  // data: [{language:'English', count:3}, ...]  OR  [{language_name:'English', probability:0.9}]
  const normalized = data.map(d => ({
    name:  d.language || d.language_name || d.name,
    value: d.count != null
      ? d.count
      : Math.round((d.probability || 0) * 100),
  })).filter(d => d.value > 0)

  if (!normalized.length) return null

  return (
    <ResponsiveContainer width="100%" height={200}>
      <PieChart>
        <Pie data={normalized} cx="50%" cy="50%"
          innerRadius={48} outerRadius={76}
          dataKey="value" paddingAngle={3}>
          {normalized.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
        </Pie>
        <Tooltip content={<TT />} />
        <Legend iconType="circle" wrapperStyle={{ fontSize:12, color:'var(--text2)' }} />
      </PieChart>
    </ResponsiveContainer>
  )
}
