// apps/web/src/app/api/attendance/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getLocalToday } from '@/lib/date-utils'

export async function GET() {
  const sb = await createClient()
  const { data: { user } } = await sb.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  // 1. Get the user's workspace timezone
  const { data: profile } = await sb.from('users').select('workspace_id, workspace:workspaces(timezone)').eq('id', user.id).single()
  const timezone = (profile as any)?.workspace?.timezone || 'UTC'
  
  // 2. Calculate today's date IN THEIR TIMEZONE
  const today = getLocalToday(timezone)
  
  const { data } = await (sb as any).from('attendance_logs')
    .select('*')
    .eq('user_id', user.id)
    .eq('log_date', today)
    .maybeSingle()

  return NextResponse.json({ log: data ?? null })
}

export async function POST(req: NextRequest) {
  const sb = await createClient()
  const { data: { user } } = await sb.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: profile } = await sb.from('users').select('workspace_id, workspace:workspaces(timezone)').eq('id', user.id).single()
  if (!profile?.workspace_id) return NextResponse.json({ error: 'No workspace' }, { status: 400 })

  const timezone = (profile as any)?.workspace?.timezone || 'UTC'
  const today = getLocalToday(timezone) // Use local date

  const { action, latitude, longitude } = await req.json()

  if (action === 'clock_in') {
    const { data, error } = await (sb as any).from('attendance_logs').insert({
      workspace_id: profile.workspace_id,
      user_id: user.id,
      log_date: today,
      latitude: latitude || null,
      longitude: longitude || null,
    }).select().single()

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ log: data })
  }

  if (action === 'clock_out') {
    const { data, error } = await (sb as any).from('attendance_logs')
      .update({ clock_out: new Date().toISOString() })
      .eq('user_id', user.id)
      .eq('log_date', today)
      .select()
      .single()

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ log: data })
  }

  return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
}