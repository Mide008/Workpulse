// apps/web/src/app/api/team/invite/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { randomBytes } from 'crypto'

function resolveBaseUrl(): string {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://workpulse-eta.vercel.app'
  return baseUrl.replace(/\/$/, '')
}

export async function GET() {
  try {
    const sb = await createServerSupabaseClient()
    const { data: { user } } = await sb.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { data: profile } = await sb.from('users').select('workspace_id').eq('id', user.id).single()
    const workspaceId = profile?.workspace_id
    if (!workspaceId) return NextResponse.json({ error: 'No workspace attached' }, { status: 400 })

    const { data: invites, error } = await (sb as any)
      .from('invitations')
      .select('id, email, full_name, job_title, token, status, expires_at, created_at, role:roles(name)')
      .eq('workspace_id', workspaceId)
      .eq('status', 'pending')
      .order('created_at', { ascending: false })

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })

    const baseUrl = resolveBaseUrl()
    const withLinks = (invites ?? []).map((inv: any) => ({
      ...inv,
      inviteLink: `${baseUrl}/invite?token=${inv.token}`,
    }))

    return NextResponse.json({ invites: withLinks })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const sb = await createServerSupabaseClient()
    const { data: { user } } = await sb.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { data: profile } = await sb.from('users').select('workspace_id').eq('id', user.id).single()
    const workspaceId = profile?.workspace_id
    if (!workspaceId) return NextResponse.json({ error: 'No workspace attached' }, { status: 400 })

    const { email, fullName, roleId, jobTitle } = await req.json()
    const cleanEmail = String(email ?? '').toLowerCase().trim()
    if (!cleanEmail) return NextResponse.json({ error: 'Missing email' }, { status: 400 })

    // ── 1. DUPLICATE CHECK ──
    const { data: existing } = await (sb as any)
      .from('invitations')
      .select('id, token, email, role:roles(name)')
      .eq('workspace_id', workspaceId)
      .eq('email', cleanEmail)
      .eq('status', 'pending')
      .maybeSingle()

    if (existing) {
      return NextResponse.json({
        success: true,
        duplicate: true,
        alreadyInvited: true,
        invite: existing,
        inviteLink: `${resolveBaseUrl()}/invite?token=${existing.token}`,
        message: `An invitation for ${cleanEmail} is already pending. Copy its link from the list.`,
      }, { status: 200 })
    }

    // ── 2. TRIAL EXPIRY CHECK ──
    const { data: isExpired } = await (sb as any).rpc('is_workspace_expired', { ws_id: workspaceId })
    if (isExpired) {
      return NextResponse.json(
        { error: 'Your trial has expired. Please upgrade your plan to invite more members.' }, 
        { status: 403 }
      )
    }

    // ── 3. SEAT LIMIT ENFORCEMENT (Casting sb to any to fix TS error) ──
    const { data: ws } = await (sb as any)
      .from('workspaces')
      .select('seat_limit')
      .eq('id', workspaceId)
      .single()
      
    const { count: activeUsers } = await sb.from('users').select('*', { count: 'exact', head: true }).eq('workspace_id', workspaceId).eq('is_active', true)
    const { count: pendingInvites } = await sb.from('invitations').select('*', { count: 'exact', head: true }).eq('workspace_id', workspaceId).eq('status', 'pending')

    const totalUsedSeats = (activeUsers || 0) + (pendingInvites || 0)
    const maxSeats = (ws as any)?.seat_limit || 5

    if (totalUsedSeats >= maxSeats) {
      return NextResponse.json(
        { error: `Seat limit reached (${maxSeats}). Please upgrade your plan to add more members.` }, 
        { status: 403 }
      )
    }

    // ── 4. CREATE THE INVITE ──
    let finalRoleId = roleId
    if (roleId && roleId.length < 10) {
      const { data: roleData } = await sb.from('roles').select('id').eq('workspace_id', workspaceId).ilike('name', roleId).single()
      if (roleData) finalRoleId = roleData.id
    }

    const token = randomBytes(16).toString('hex')
    const expiresAt = new Date()
    expiresAt.setDate(expiresAt.getDate() + 7)

    const { data: invite, error } = await (sb as any).from('invitations').insert({
      workspace_id: workspaceId,
      invited_by: user.id,
      email: cleanEmail,
      full_name: fullName,
      job_title: jobTitle,
      role_id: finalRoleId,
      token,
      expires_at: expiresAt.toISOString(),
      status: 'pending',
    }).select('*, role:roles(name)').single()

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })

    return NextResponse.json(
      { success: true, invite, inviteLink: `${resolveBaseUrl()}/invite?token=${token}` },
      { status: 201 }
    )
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}