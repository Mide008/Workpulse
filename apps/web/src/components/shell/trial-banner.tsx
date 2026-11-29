'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { AlertTriangle, X } from 'lucide-react'
import { differenceInDays } from 'date-fns'

export default function TrialBanner() {
  const [daysLeft, setDaysLeft] = useState<number | null>(null)
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    // In a real app, you would pass this down from the server layout, 
    // but we will fetch it quickly here for the UI.
    fetch('/api/workspace/status')
      .then(res => res.json())
      .then(data => {
        if (data.plan === 'trial' && data.trial_ends_at) {
          const days = differenceInDays(new Date(data.trial_ends_at), new Date())
          setDaysLeft(days > 0 ? days : 0)
        }
      })
  }, [])

  if (daysLeft === null || dismissed) return null

  return (
    <div className="bg-amber-500/10 border-b border-amber-500/20 px-4 py-3 flex items-center justify-between text-sm text-amber-500">
      <div className="flex items-center gap-2">
        <AlertTriangle className="w-4 h-4" />
        <span>
          {daysLeft === 0 
            ? 'Your trial has expired. Your workspace is now read-only.' 
            : `You have ${daysLeft} days left in your trial.`}
        </span>
      </div>
      <div className="flex items-center gap-4">
        <Link href="/settings/billing" className="font-bold underline">
          Upgrade Plan
        </Link>
        <button onClick={() => setDismissed(true)} className="p-1 hover:bg-amber-500/20 rounded">
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}