import React, { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, User, Brain, Trash2 } from 'lucide-react'
import { chatWithDoc } from '../services/api'

const SUGGESTIONS = [
  'What is this document about?',
  'Summarize the main points.',
  'What are the key conclusions?',
  'Find information related to AI.',
]

export default function ChatBox({ docText = '', docName = '' }) {
  const [messages, setMessages] = useState([])
  const [input,    setInput]    = useState('')
  const [loading,  setLoading]  = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  const send = async (q = input) => {
    const question = q.trim()
    if (!question || !docText) return
    setMessages(p => [...p, { role: 'user', content: question }])
    setInput(''); setLoading(true)

    const history = messages.map(m => ({
      user:      m.role === 'user'      ? m.content : '',
      assistant: m.role === 'assistant' ? m.content : '',
    })).filter(h => h.user || h.assistant)

    try {
      const r = await chatWithDoc(docText, question, history)
      setMessages(p => [...p, { role: 'assistant', content: r.data.answer }])
    } catch {
      setMessages(p => [...p, { role: 'assistant', content: '⚠️ Error — check backend connection.', error: true }])
    }
    setLoading(false)
  }

  return (
    <div className="chatbox">
      <div className="chat-header">
        <div className="section-title" style={{ margin: 0 }}>
          <Brain size={13} /> Chat with Document
          {docName && <span style={{ fontWeight: 400, color: 'var(--text2)', fontSize: 11 }}> — {docName}</span>}
        </div>
        {messages.length > 0 && (
          <button className="btn btn-secondary" style={{ padding: '4px 10px', fontSize: 12 }}
            onClick={() => setMessages([])}>
            <Trash2 size={12} /> Clear
          </button>
        )}
      </div>

      <div className="chat-msgs">
        {messages.length === 0 && (
          <div className="chat-empty">
            <Brain size={36} color="var(--accent)" />
            <p>Ask anything about the document</p>
            <div className="sugg-wrap">
              {SUGGESTIONS.map(s => (
                <button key={s} className="sugg-chip" onClick={() => send(s)}>{s}</button>
              ))}
            </div>
          </div>
        )}

        <AnimatePresence>
          {messages.map((m, i) => (
            <motion.div key={i} className={`msg ${m.role}`}
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <div className="msg-av">
                {m.role === 'user' ? <User size={13} /> : <Brain size={13} />}
              </div>
              <div className={`msg-bubble ${m.error ? 'err' : ''}`}>{m.content}</div>
            </motion.div>
          ))}
        </AnimatePresence>

        {loading && (
          <div className="msg assistant">
            <div className="msg-av"><Brain size={13} /></div>
            <div className="msg-bubble typing">
              <span /><span /><span />
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="chat-input-row">
        <textarea className="chat-input" rows={2}
          placeholder="Ask a question… (Enter to send)"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }}
        />
        <button className="send-btn" onClick={() => send()} disabled={!input.trim() || loading}>
          <Send size={15} />
        </button>
      </div>

      <style>{`
        .chatbox {
          display: flex; flex-direction: column;
          background: var(--surface); border: 1px solid var(--border);
          border-radius: var(--radius); overflow: hidden;
          min-height: 480px;
        }
        .chat-header {
          display: flex; align-items: center; justify-content: space-between;
          padding: 14px 16px; border-bottom: 1px solid var(--border);
          background: var(--bg2); flex-shrink: 0;
        }
        .chat-msgs {
          flex: 1; overflow-y: auto; padding: 16px;
          display: flex; flex-direction: column; gap: 14px; min-height: 360px;
        }
        .chat-empty {
          display: flex; flex-direction: column; align-items: center;
          justify-content: center; gap: 12px; height: 100%;
          text-align: center; color: var(--text2); padding: 32px; flex: 1;
        }
        .sugg-wrap { display: flex; flex-wrap: wrap; gap: 7px; justify-content: center; margin-top: 6px; }
        .sugg-chip {
          background: var(--surface2); border: 1px solid var(--border);
          color: var(--text2); padding: 6px 12px; border-radius: 18px;
          font-size: 12px; transition: all 0.2s; font-family: var(--font);
        }
        .sugg-chip:hover { border-color: var(--accent); color: var(--accent); }

        .msg { display: flex; gap: 9px; align-items: flex-start; }
        .msg.user { flex-direction: row-reverse; }
        .msg-av {
          width: 28px; height: 28px; border-radius: 50%; flex-shrink: 0;
          display: flex; align-items: center; justify-content: center;
        }
        .msg.user .msg-av { background: var(--accent); color: #fff; }
        .msg.assistant .msg-av { background: var(--surface2); color: var(--text2); border: 1px solid var(--border); }

        .msg-bubble {
          max-width: 74%; padding: 10px 14px; border-radius: 10px;
          font-size: 14px; line-height: 1.7; white-space: pre-wrap;
        }
        .msg.user .msg-bubble { background: var(--accent); color: #fff; border-radius: 10px 2px 10px 10px; }
        .msg.assistant .msg-bubble { background: var(--surface2); border: 1px solid var(--border); border-radius: 2px 10px 10px 10px; }
        .msg-bubble.err { border-color: var(--error); color: var(--error); }

        .typing { display: flex; gap: 4px; align-items: center; padding: 14px 16px !important; }
        .typing span {
          width: 6px; height: 6px; background: var(--text2);
          border-radius: 50%; animation: blink 1.2s infinite;
        }
        .typing span:nth-child(2) { animation-delay: 0.2s; }
        .typing span:nth-child(3) { animation-delay: 0.4s; }
        @keyframes blink { 0%,60%,100% { transform:translateY(0) } 30% { transform:translateY(-5px) } }

        .chat-input-row {
          display: flex; gap: 8px; padding: 12px 14px;
          border-top: 1px solid var(--border); background: var(--bg2); flex-shrink: 0;
        }
        .chat-input { flex: 1; resize: none; font-size: 14px; line-height: 1.5; }
        .send-btn {
          width: 42px; height: 42px; border-radius: 9px; flex-shrink: 0;
          background: var(--accent); color: #fff;
          display: flex; align-items: center; justify-content: center;
          transition: all 0.2s;
        }
        .send-btn:disabled { opacity: 0.4; cursor: not-allowed; }
        .send-btn:not(:disabled):hover { background: #7c73ff; }
      `}</style>
    </div>
  )
}
