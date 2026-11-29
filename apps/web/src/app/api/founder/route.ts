// apps/web/src/app/api/founder/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient, createServerSupabaseClient } from '@/lib/supabase/server'

const FOUNDER_EMAIL = 'olumidesajowa@gmail.com'

export async function GET(req: NextRequest) {
  try {
    const sb = await createServerSupabaseClient()
    const { data: { user } } = await sb.auth.getUser()
    
    // 1. SECURITY: Only the Founder can access this
    if (!user || user.email !== FOUNDER_EMAIL) {
      return NextResponse.json({ error: 'Unauthorized: Founder access only' }, { status: 403 })
    }

    // 2. Use Admin Client to bypass RLS and see ALL tenants
    const adminClient = createAdminClient()

    const [{ count: totalWorkspaces }, { count: totalUsers }, { data: recentLogs }] = await Promise.all([
      adminClient.from('workspaces').select('*', { count: 'exact', head: true }),
      adminClient.from('users').select('*', { count: 'exact', head: true }),
      // Cast to any because 'audit_logs' was created via SQL and isn't in generated types yet
      (adminClient as any)
        .from('audit_logs')
        .select('*, actor:users(full_name, email)')
        .order('created_at', { ascending: false })
        .limit(20)
    ])

    return NextResponse.json({
      metrics: {
        totalWorkspaces: totalWorkspaces || 0,
        totalUsers: totalUsers || 0,
      },
      recentLogs: recentLogs || []
    })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}