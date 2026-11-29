import { NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'

export async function GET() {
  const sb = await createServerSupabaseClient()
  const { data: { user } } = await sb.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: profile } = await sb.from('users').select('workspace_id').eq('id', user.id).single()
  const { data: ws } = await sb.from('workspaces').select('plan, trial_ends_at, seat_limit').eq('id', profile?.workspace_id).single()

  return NextResponse.json(ws || {})
}