// apps/web/src/app/(app)/settings/billing/billing-client.tsx
'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Check, Users, FolderKanban, CheckSquare, Crown, ArrowRight, Receipt, AlertTriangle, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { staggerContainer, staggerItem } from '@/lib/motion'
import { format } from 'date-fns'
import { toast } from 'sonner'

interface Props {
  workspace: {
    id: string
    name: string
    plan: string
    seat_limit: number | null
    trial_ends_at: string | null
    plan_expires_at: string | null
    billing_email: string | null
  }
  usage: { members: number; tasks: number; projects: number }
  payments: any[]
}

const PLANS = [
  {
    id: 'starter',
    name: 'Starter',
    price: { USD: 19, NGN: 20000, GBP: 15, EUR: 19 },
    seats: 5,
    features: ['Up to 5 active members', 'Projects & Tasks', 'Work Logs & Attendance', 'Basic Analytics', '500 MB Storage'],
    color: '#818CF8'
  },
  {
    id: 'growth',
    name: 'Growth',
    price: { USD: 39, NGN: 45000, GBP: 35, EUR: 39 },
    seats: 15,
    features: ['Up to 15 active members', 'CRM & Deals Pipeline', 'HR & Approvals', 'Exports & Reports', '2 GB Storage'],
    color: '#34D399',
    popular: true
  },
  {
    id: 'professional',
    name: 'Professional',
    price: { USD: 79, NGN: 85000, GBP: 69, EUR: 79 },
    seats: 30,
    features: ['Up to 30 active members', 'Advanced Analytics', 'Custom KPIs', 'AI Summaries', '5 GB Storage'],
    color: '#A78BFA'
  },
  {
    id: 'business',
    name: 'Business',
    price: { USD: 149, NGN: 150000, GBP: 129, EUR: 149 },
    seats: 60,
    features: ['Up to 60 active members', 'Multi-location Support', 'Expanded AI Allowance', 'Priority Support', '15 GB Storage'],
    color: '#FBBF24'
  }
]

export default function BillingClient({ workspace, usage, payments }: Props) {
  const [currency, setCurrency] = useState<'USD' | 'NGN' | 'GBP' | 'EUR'>('USD')
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null)

  const currentPlan = workspace?.plan || 'trial'
  const trialEndsAt = workspace?.trial_ends_at ? new Date(workspace.trial_ends_at) : null
  const isTrialExpired = currentPlan === 'trial' && trialEndsAt && trialEndsAt < new Date()

  const usageItems = [
    { label: 'Team members', used: usage.members, limit: workspace.seat_limit || 5, icon: Users },
    { label: 'Active projects', used: usage.projects, limit: null, icon: FolderKanban },
    { label: 'Tasks created', used: usage.tasks, limit: null, icon: CheckSquare },
  ]

  async function handleUpgrade(planId: string) {
    setLoadingPlan(planId)
    try {
      const res = await fetch('/api/billing/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan: planId, currency })
      })
      const data = await res.json()
      
      if (!res.ok) throw new Error(data.error || 'Failed to start checkout')
      
      toast.success(`Workspace upgraded to ${planId}!`)
      window.location.href = data.url // Redirect to success page
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setLoadingPlan(null)
    }
  }

  return (
    <motion.div
      variants={staggerContainer}
      initial="initial"
      animate="animate"
      className="max-w-5xl mx-auto space-y-6 pb-20"
    >
      <motion.div variants={staggerItem} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>Billing & Plan</h1>
          <p className="text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>Manage your subscription and view usage</p>
        </div>
        
        {/* Currency Selector */}
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-[var(--text-secondary)]">Currency:</span>
          <select 
            value={currency} 
            onChange={e => setCurrency(e.target.value as any)}
            className="h-10 px-3 rounded-xl border text-sm font-semibold bg-[var(--bg-elevated)] border-[var(--border)] text-[var(--text-primary)] focus:outline-none"
          >
            <option value="USD">USD ($)</option>
            <option value="NGN">NGN (₦)</option>
            <option value="GBP">GBP (£)</option>
            <option value="EUR">EUR (€)</option>
          </select>
        </div>
      </motion.div>

      {/* Trial / Expiry Banner */}
      {(currentPlan === 'trial' || isTrialExpired) && (
        <motion.div variants={staggerItem} role="alert" className={cn(
          "rounded-2xl p-4 flex gap-3 border",
          isTrialExpired ? "bg-red-500/10 border-red-500/20" : "bg-amber-500/10 border-amber-500/20"
        )}>
          <AlertTriangle className={cn("w-5 h-5 shrink-0 mt-0.5", isTrialExpired ? "text-red-500" : "text-amber-500")} />
          <div>
            <p className="font-semibold" style={{ color: 'var(--text-primary)' }}>
              {isTrialExpired ? 'Your trial has expired' : '14-Day Trial Active'}
            </p>
            <p className="text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              {isTrialExpired 
                ? 'Your workspace is now read-only. Please select a plan below to restore full access.' 
                : `Your trial ends on ${format(trialEndsAt!, 'MMMM d, yyyy')}. Upgrade to a paid plan to keep your workspace active.`}
            </p>
          </div>
        </motion.div>
      )}

      {/* Current plan card */}
      <motion.div variants={staggerItem}
        className="rounded-2xl border p-6"
        style={{ background: 'var(--bg-surface)', borderColor: 'var(--border)' }}>
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Crown className="w-4 h-4" style={{ color: 'var(--primary)' }} />
              <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Current plan</p>
            </div>
            <h2 className="text-2xl font-bold capitalize" style={{ color: 'var(--text-primary)' }}>
              {currentPlan} Plan
            </h2>
            {currentPlan !== 'trial' && workspace.plan_expires_at && (
              <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
                Renews {format(new Date(workspace.plan_expires_at), 'd MMMM yyyy')}
              </p>
            )}
          </div>
          <div className="text-right">
            <p className="text-3xl font-black" style={{ color: 'var(--text-primary)' }}>
              {currentPlan === 'trial' ? 'Free' : 
               currentPlan === 'starter' ? `$${PLANS[0].price.USD}` :
               currentPlan === 'growth' ? `$${PLANS[1].price.USD}` :
               currentPlan === 'professional' ? `$${PLANS[2].price.USD}` :
               currentPlan === 'business' ? `$${PLANS[3].price.USD}` : 'Custom'}
              {currentPlan !== 'trial' && <span className="text-base font-normal ml-1" style={{ color: 'var(--text-muted)' }}>/mo</span>}
            </p>
          </div>
        </div>

        {/* Usage meters */}
        <div className="grid sm:grid-cols-3 gap-4 mt-6 pt-6 border-t" style={{ borderColor: 'var(--border)' }}>
          {usageItems.map(item => {
            const pct = item.limit ? (item.used / item.limit) * 100 : null
            const nearLimit = pct !== null && pct >= 80
            return (
              <div key={item.label}>
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-1.5">
                    <item.icon className="w-3.5 h-3.5" style={{ color: 'var(--text-muted)' }} />
                    <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>{item.label}</span>
                  </div>
                  <span className={cn('text-xs font-bold', nearLimit && 'text-amber-500')}
                    style={!nearLimit ? { color: 'var(--text-primary)' } : undefined}>
                    {item.used}{item.limit ? ` / ${item.limit}` : ''}
                  </span>
                </div>
                {item.limit && (
                  <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--bg-elevated)' }}>
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${Math.min(pct!, 100)}%`,
                        background: nearLimit ? '#F59E0B' : 'var(--primary)',
                      }}
                    />
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </motion.div>

      {/* Plan cards */}
      <motion.div variants={staggerItem}>
        <h3 className="text-base font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>
          Available Plans
        </h3>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {PLANS.map(plan => {
            const isCurrent = currentPlan === plan.id
            
            return (
              <div
                key={plan.id}
                className={cn(
                  'relative rounded-2xl border p-5 flex flex-col',
                  plan.popular && 'ring-2'
                )}
                style={{
                  background: 'var(--bg-surface)',
                  borderColor: plan.popular ? 'var(--primary)' : 'var(--border)',
                  ...(plan.popular ? { '--tw-ring-color': 'var(--primary)' } as any : {}),
                }}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest text-white"
                    style={{ background: 'var(--primary)' }}>
                    Most Popular
                  </div>
                )}
                <div className="mb-4">
                  <p className="text-sm font-bold mb-1" style={{ color: 'var(--text-primary)' }}>
                    {plan.name}
                  </p>
                  <p className="text-3xl font-black" style={{ color: 'var(--text-primary)' }}>
                    {currency === 'NGN' ? '₦' : currency === 'GBP' ? '£' : currency === 'EUR' ? '€' : '$'}
                    {plan.price[currency].toLocaleString()}
                    <span className="text-sm font-normal ml-1" style={{ color: 'var(--text-muted)' }}>/mo</span>
                  </p>
                </div>

                <div className="flex-1 space-y-2 mb-5">
                  {plan.features.map(feat => (
                    <div key={feat} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 mt-0.5 shrink-0 text-emerald-500" />
                      <span className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{feat}</span>
                    </div>
                  ))}
                </div>

                {isCurrent ? (
                  <div className="w-full py-2.5 rounded-xl text-center text-sm font-semibold border"
                    style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}>
                    Current Plan
                  </div>
                ) : (
                  <button
                    onClick={() => handleUpgrade(plan.id)}
                    disabled={loadingPlan !== null}
                    className="w-full py-2.5 rounded-xl text-sm font-bold text-white transition hover:opacity-90 flex items-center justify-center gap-1.5 disabled:opacity-50"
                    style={{ background: 'var(--primary)' }}
                  >
                    {loadingPlan === plan.id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <>Upgrade <ArrowRight className="w-4 h-4" /></>
                    )}
                  </button>
                )}
              </div>
            )
          })}
        </div>
      </motion.div>

      {/* Payment history */}
      <motion.div variants={staggerItem} className="rounded-2xl border overflow-hidden" style={{ background: 'var(--bg-surface)', borderColor: 'var(--border)' }}>
        <div className="px-5 py-4 border-b flex items-center gap-2" style={{ borderColor: 'var(--border)' }}>
          <Receipt className="w-4 h-4" style={{ color: 'var(--primary)' }} />
          <h2 className="font-bold" style={{ color: 'var(--text-primary)' }}>Payment history</h2>
        </div>
        {payments.length === 0 ? (
          <p className="p-8 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>No payments yet.</p>
        ) : (
          <ul>
            {payments.map((p: any) => (
              <li key={p.id} className="px-5 py-3.5 flex items-center gap-3 border-b last:border-0 flex-wrap" style={{ borderColor: 'var(--border)' }}>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold capitalize" style={{ color: 'var(--text-primary)' }}>
                    {p.plan || 'Pro'} · {p.seats} seat{p.seats !== 1 ? 's' : ''} · {p.interval}
                  </p>
                  <p className="text-xs break-all" style={{ color: 'var(--text-muted)' }}>
                    {p.paid_at ? format(new Date(p.paid_at), 'd MMM yyyy') : ''} · {p.reference}
                  </p>
                </div>
                <p className="text-sm font-black tabular-nums" style={{ color: 'var(--text-primary)' }}>
                  {Number(p.amount).toLocaleString()} {p.currency}
                </p>
              </li>
            ))}
          </ul>
        )}
      </motion.div>
    </motion.div>
  )
}