import React, { useState } from 'react'
import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Brain, Upload, LayoutDashboard, MessageSquare,
  Search, GitCompare, FileDown, Menu, X, FileText
} from 'lucide-react'

import Home       from './pages/Home.jsx'
import UploadPage from './pages/Upload.jsx'
import Dashboard  from './pages/Dashboard.jsx'
import Chat       from './pages/Chat.jsx'
import SearchPage from './pages/Search.jsx'
import Similarity from './pages/Similarity.jsx'
import Reports    from './pages/Reports.jsx'

import './App.css'

const NAV = [
  { to: '/',          icon: Brain,          label: 'Home'       },
  { to: '/upload',    icon: Upload,         label: 'Upload'     },
  { to: '/dashboard', icon: LayoutDashboard,label: 'Dashboard'  },
  { to: '/chat',      icon: MessageSquare,  label: 'Chat'       },
  { to: '/search',    icon: Search,         label: 'Search'     },
  { to: '/similarity',icon: GitCompare,     label: 'Similarity' },
  { to: '/reports',   icon: FileDown,       label: 'Reports'    },
]

export default function App() {
  const [docData,     setDocData]     = useState(null)
  const [allDocs,     setAllDocs]     = useState([])   // for multi-upload
  const [sidebarOpen, setSidebarOpen] = useState(true)

  const handleDocLoaded = (data) => {
    setDocData(data)
    setAllDocs(prev => {
      const exists = prev.find(d => d.doc_id === data.doc_id)
      return exists ? prev : [...prev, data]
    })
  }

  return (
    <BrowserRouter>
      <div className="app-layout">

        {/* ── Sidebar ─────────────────────────────── */}
        <motion.aside
          className="sidebar"
          animate={{ width: sidebarOpen ? 220 : 64 }}
          transition={{ duration: 0.22, ease: 'easeInOut' }}
        >
          <div className="sidebar-header">
            <AnimatePresence>
              {sidebarOpen && (
                <motion.div className="brand"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.15 }}>
                  <Brain size={20} color="var(--accent)" />
                  <span>DocAI</span>
                </motion.div>
              )}
            </AnimatePresence>
            <button className="toggle-btn" onClick={() => setSidebarOpen(p => !p)}>
              {sidebarOpen ? <X size={17} /> : <Menu size={17} />}
            </button>
          </div>

          <nav className="sidebar-nav">
            {NAV.map(({ to, icon: Icon, label }) => (
              <NavLink key={to} to={to} end={to === '/'}
                className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
                <Icon size={18} />
                <AnimatePresence>
                  {sidebarOpen && (
                    <motion.span
                      initial={{ opacity: 0, x: -6 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -6 }}
                      transition={{ duration: 0.12 }}>
                      {label}
                    </motion.span>
                  )}
                </AnimatePresence>
              </NavLink>
            ))}
          </nav>

          {/* Active doc badge */}
          <AnimatePresence>
            {sidebarOpen && docData && (
              <motion.div className="doc-badge-wrap"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <div className="doc-badge-inner">
                  <FileText size={13} color="var(--accent)" />
                  <span className="doc-badge-name">
                    {docData.filename?.length > 19
                      ? docData.filename.slice(0, 19) + '…'
                      : docData.filename}
                  </span>
                </div>
                <div className="doc-badge-stats">
                  <span>{docData.word_count?.toLocaleString()} w</span>
                  <span className="tag success" style={{ fontSize: 10, padding: '1px 7px' }}>
                    Loaded
                  </span>
                </div>
                {allDocs.length > 1 && (
                  <div style={{ fontSize: 11, color: 'var(--text2)', marginTop: 4 }}>
                    +{allDocs.length - 1} more doc{allDocs.length > 2 ? 's' : ''}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.aside>

        {/* ── Main ────────────────────────────────── */}
        <main className="main-content" style={{
          marginLeft: sidebarOpen ? 220 : 64,
          transition: 'margin-left 0.22s ease',
        }}>
          <Routes>
            <Route path="/"           element={<Home />} />
            <Route path="/upload"     element={<UploadPage onDocLoaded={handleDocLoaded} />} />
            <Route path="/dashboard"  element={<Dashboard docData={docData} allDocs={allDocs} />} />
            <Route path="/chat"       element={<Chat docData={docData} allDocs={allDocs} />} />
            <Route path="/search"     element={<SearchPage docData={docData} />} />
            <Route path="/similarity" element={<Similarity docData={docData} />} />
            <Route path="/reports"    element={<Reports docData={docData} allDocs={allDocs} />} />
          </Routes>
        </main>

      </div>
    </BrowserRouter>
  )
}
