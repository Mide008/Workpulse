// apps/web/src/app/api/analytics/historical/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { getDateRange } from '@/lib/date-utils'

export async function GET(req: NextRequest) {
  try {
    const sb = await createServerSupabaseClient()
    const { data: { user } } = await sb.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    // Verify manager
    const { data: profile } = await sb.from('users').select('workspace_id, role:roles(level)').eq('id', user.id).single()
    if (!profile?.workspace_id || (profile as any).role?.level > 2) {
      return NextResponse.json({ error: 'Manager access required' }, { status: 403 })
    }

    const { searchParams } = new URL(req.url)
    const range = searchParams.get('range') || '30d'
    const { startDate, endDate } = getDateRange(range)

    // 1. Task Delivery Metrics (How many completed vs created in this period?)
    const { data: tasks } = await (sb as any).from('tasks')
      .select('status, created_at, completed_at')
      .eq('workspace_id', profile.workspace_id)
      .gte('created_at', startDate)
      .lte('created_at', endDate)

    const totalTasks = tasks?.length || 0
    const completedTasks = tasks?.filter((t: any) => t.status === 'done').length || 0
    const deliveryRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0

    // 2. Attendance Metrics (Late arrivals in this period)
    const { data: attendance } = await (sb as any).from('attendance_logs')
      .select('clock_in')
      .eq('workspace_id', profile.workspace_id)
      .gte('log_date', startDate.split('T')[0])
      .lte('log_date', endDate.split('T')[0])

    // Note: You can expand this to check if clock_in is after 9:00 AM
    const totalAttendanceDays = attendance?.length || 0

    // 3. Blocker Metrics
    const { data: blockers } = await (sb as any).from('standup_logs')
      .select('blockers')
      .eq('workspace_id', profile.workspace_id)
      .gte('log_date', startDate.split('T')[0])
      .lte('log_date', endDate.split('T')[0])
      .not('blockers', 'is', null)

    return NextResponse.json({
      range,
      tasks: { total: totalTasks, completed: completedTasks, deliveryRate },
      attendance: { daysLogged: totalAttendanceDays },
      blockers: { total: blockers?.length || 0 }
    })

  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}