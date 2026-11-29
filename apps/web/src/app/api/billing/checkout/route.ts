// apps/web/src/app/api/billing/checkout/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient, createAdminClient } from '@/lib/supabase/server'
import { z } from 'zod'

const schema = z.object({
  plan: z.enum(['starter', 'growth', 'professional', 'business']),
  currency: z.enum(['USD', 'NGN', 'GBP', 'EUR']).default('USD'),
})

export async function POST(req: NextRequest) {
  try {
    const sb = await createServerSupabaseClient()
    const { data: { user } } = await sb.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    // Ensure only managers/CEO can upgrade
    const { data: profile } = await sb.from('users').select('workspace_id, role:roles(level)').eq('id', user.id).single()
    if (!profile?.workspace_id || (profile as any).role?.level > 2) {
      return NextResponse.json({ error: 'Only managers can upgrade the workspace' }, { status: 403 })
    }

    const body = await req.json()
    const parsed = schema.safeParse(body)
    if (!parsed.success) return NextResponse.json({ error: 'Invalid plan selected' }, { status: 400 })

    const { plan, currency } = parsed.data

    // ── MOCK CHECKOUT FOR LOCAL TESTING ──
    // In production, this is where you would call Stripe/Paystack to create a session.
    // For now, we will instantly upgrade the workspace in the database so you can test the UI flow.
    
    const adminClient = createAdminClient()
    
    // Calculate seat limits based on plan
    let seatLimit = 5
    if (plan === 'growth') seatLimit = 15
    if (plan === 'professional') seatLimit = 30
    if (plan === 'business') seatLimit = 60

    // Set expiry to 30 days from now (simulating a monthly subscription)
    const expiresAt = new Date()
    expiresAt.setDate(expiresAt.getDate() + 30)

    const { error } = await (adminClient as any)
      .from('workspaces')
      .update({ 
        plan, 
        seat_limit: seatLimit,
        plan_expires_at: expiresAt.toISOString() 
      })
      .eq('id', profile.workspace_id)

    if (error) throw error

    // Log the upgrade
    await (adminClient as any).from('audit_logs').insert({
      workspace_id: profile.workspace_id,
      actor_id: user.id,
      action: 'workspace_upgraded',
      metadata: { plan, currency, seatLimit }
    })

    // Return a success URL where the frontend will redirect
    return NextResponse.json({ success: true, url: '/settings/billing?success=true' })

  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}