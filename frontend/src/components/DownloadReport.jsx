import React from 'react'
import { FileDown } from 'lucide-react'
import { getDownloadUrl } from '../services/api'

export default function DownloadReport({ filename }) {
  if (!filename) return null
  return (
    <a href={getDownloadUrl(filename)} download
      className="btn btn-primary" style={{ fontSize: 14, padding: '10px 20px' }}>
      <FileDown size={16} /> Download PDF Report
    </a>
  )
}
