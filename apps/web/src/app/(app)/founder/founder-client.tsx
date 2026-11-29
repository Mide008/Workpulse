// apps/web/src/app/(app)/founder/founder-client.tsx
'use client'

import { useEffect, useState } from 'react'
import { Shield, Users, Building2, Activity, Loader2 } from 'lucide-react'
import { format } from 'date-fns'

export default function FounderClient() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/founder')
      .then(res => {
        if (!res.ok) throw new Error('Unauthorized')
        return res.json()
      })
      .then(d => { setData(d); setLoading(false) })
      .catch(e => { setError(e.message); setLoading(false) })
  }, [])

  if (loading) return <div className="p-8 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-indigo-500" /></div>
  if (error) return <div className="p-8 text-center text-red-500 font-bold">{error}</div>

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in pb-12">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-12 h-12 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
          <Shield className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">Founder Console</h1>
          <p className="text-sm text-[var(--text-secondary)]">Global platform oversight and security alerts.</p>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl border bg-[var(--bg-surface)] border-[var(--border)]">
          <div className="flex items-center gap-2 text-[var(--text-secondary)] mb-2">
            <Building2 className="w-4 h-4" /> <span className="text-sm font-semibold">Total Workspaces</span>
          </div>
          <p className="text-3xl font-black text-[var(--text-primary)]">{data.metrics.totalWorkspaces}</p>
        </div>
        <div className="p-5 rounded-2xl border bg-[var(--bg-surface)] border-[var(--border)]">
          <div className="flex items-center gap-2 text-[var(--text-secondary)] mb-2">
            <Users className="w-4 h-4" /> <span className="text-sm font-semibold">Total Users</span>
          </div>
          <p className="text-3xl font-black text-[var(--text-primary)]">{data.metrics.totalUsers}</p>
        </div>
      </div>

      {/* Security Alerts (Audit Logs) */}
      <div className="rounded-2xl border bg-[var(--bg-surface)] border-[var(--border)] overflow-hidden">
        <div className="p-5 border-b border-[var(--border)] flex items-center gap-2">
          <Activity className="w-5 h-5 text-amber-500" />
          <h2 className="font-bold text-[var(--text-primary)]">Recent Security & Activity Alerts</h2>
        </div>
        <div className="divide-y divide-[var(--border)]">
          {data.recentLogs.length === 0 ? (
            <p className="p-6 text-center text-sm text-[var(--text-secondary)]">No security events logged yet.</p>
          ) : (
            data.recentLogs.map((log: any) => (
              <div key={log.id} className="p-4 flex items-start gap-4 hover:bg-[var(--bg-elevated)] transition-colors">
                <div className={`mt-1 w-2 h-2 rounded-full shrink-0 ${log.action.includes('deleted') || log.action.includes('offboarded') ? 'bg-red-500' : 'bg-emerald-500'}`} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-[var(--text-primary)] capitalize">
                    {log.action.replace(/_/g, ' ')}
                  </p>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                    Actor: <strong className="text-[var(--text-primary)]">{log.actor?.full_name || 'System'}</strong> ({log.actor?.email})
                  </p>
                  {log.metadata && Object.keys(log.metadata).length > 0 && (
                    <pre className="mt-2 p-2 rounded-lg bg-black/20 text-[10px] text-[var(--text-muted)] overflow-x-auto">
                      {JSON.stringify(log.metadata, null, 2)}
                    </pre>
                  )}
                </div>
                <span className="text-xs text-[var(--text-muted)] shrink-0">
                  {format(new Date(log.created_at), 'MMM d, h:mm a')}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}