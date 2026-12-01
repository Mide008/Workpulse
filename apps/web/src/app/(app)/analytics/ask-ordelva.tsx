// apps/web/src/app/(app)/analytics/ask-ordelva.tsx
'use client'

import { useState } from 'react'
import { Sparkles, Send, Loader2, Bot } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { toast } from 'sonner'

export default function AskOrdelva() {
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState('')
  const [loading, setLoading] = useState(false)

  const suggestedQuestions = [
    "What is our task completion rate for the last 6 months?",
    "How many active blockers do we have right now?",
    "How many days of attendance have been logged recently?",
  ]

  async function handleAsk(q: string) {
    if (!q.trim()) return
    setQuestion(q)
    setLoading(true)
    setAnswer('')

    try {
      const res = await fetch('/api/ai/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to get answer')
      setAnswer(data.answer)
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="rounded-2xl border border-indigo-500/20 bg-gradient-to-br from-indigo-500/5 to-transparent p-6">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 rounded-lg bg-indigo-500/20 flex items-center justify-center">
          <Sparkles className="w-4 h-4 text-indigo-400" />
        </div>
        <div>
          <h3 className="font-bold text-[var(--text-primary)]">Ask Ordelva</h3>
          <p className="text-xs text-[var(--text-secondary)]">Natural language reporting assistant</p>
        </div>
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAsk(question)}
          placeholder="Ask a question about your workspace data..."
          className="flex-1 h-11 px-4 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
          style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border)', color: 'var(--text-primary)' }}
        />
        <button
          onClick={() => handleAsk(question)}
          disabled={loading || !question.trim()}
          className="h-11 px-5 rounded-xl text-sm font-bold text-white flex items-center justify-center gap-2 disabled:opacity-50 transition hover:opacity-90"
          style={{ background: 'var(--primary)' }}
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        </button>
      </div>

      {/* Suggested Questions (Only show if no answer yet) */}
      {!answer && !loading && (
        <div className="flex flex-wrap gap-2 mt-4">
          {suggestedQuestions.map(q => (
            <button
              key={q}
              onClick={() => handleAsk(q)}
              className="text-xs px-3 py-1.5 rounded-lg border border-indigo-500/20 bg-indigo-500/5 text-indigo-400 hover:bg-indigo-500/10 transition"
            >
              {q}
            </button>
          ))}
        </div>
      )}

      {/* Answer Output */}
      <AnimatePresence>
        {answer && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-5 p-4 rounded-xl border border-indigo-500/20 bg-[var(--bg-surface)]"
          >
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-md bg-indigo-500/20 flex items-center justify-center shrink-0 mt-0.5">
                <Bot className="w-3.5 h-3.5 text-indigo-400" />
              </div>
              <p className="text-sm leading-relaxed text-[var(--text-primary)] whitespace-pre-wrap">
                {answer}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}