// apps/web/src/app/api/team/members/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient, createServerSupabaseClient } from '@/lib/supabase/server'
import { z } from 'zod'

const updateRoleSchema = z.object({
  roleId: z.string().uuid(),
})

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const sb = await createServerSupabaseClient()
    
    const { data: { user } } = await sb.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { data: profile } = await sb.from('users').select('workspace_id, role:roles(level)').eq('id', user.id).single()
    if (!profile?.workspace_id || (profile as any).role?.level > 2) {
      return NextResponse.json({ error: 'Only managers can remove members' }, { status: 403 })
    }

    if (user.id === id) {
      return NextResponse.json({ error: 'You cannot remove yourself' }, { status: 400 })
    }

    const { error: dbError } = await (sb as any)
      .from('users')
      .update({ is_active: false })
      .eq('id', id)
      .eq('workspace_id', profile.workspace_id)

    if (dbError) throw dbError

    const adminClient = createAdminClient()
    
    // Revoke sessions
    await adminClient.auth.admin.signOut(id, 'global')
    
    // Audit Log
    await (adminClient as any).from('audit_logs').insert({
      workspace_id: profile.workspace_id,
      actor_id: user.id,
      action: 'user_offboarded',
      target_id: id,
      metadata: { message: 'Member removed and sessions revoked' }
    })

    return NextResponse.json({ success: true })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const sb = await createServerSupabaseClient()
    
    const { data: { user } } = await sb.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    // Verify requester is Manager/CEO
    const { data: profile } = await sb.from('users').select('workspace_id, role:roles(level)').eq('id', user.id).single()
    if (!profile?.workspace_id || (profile as any).role?.level > 2) {
      return NextResponse.json({ error: 'Only managers can change roles' }, { status: 403 })
    }

    const body = await req.json()
    const parsed = updateRoleSchema.safeParse(body)
    if (!parsed.success) return NextResponse.json({ error: 'Invalid role ID' }, { status: 400 })

    // The Database Trigger will allow this because the requester is a Manager
    const { error } = await (sb as any)
      .from('users')
      .update({ role_id: parsed.data.roleId })
      .eq('id', id)
      .eq('workspace_id', profile.workspace_id)

    if (error) throw error

    // Audit Log
    const adminClient = createAdminClient()
    await (adminClient as any).from('audit_logs').insert({
      workspace_id: profile.workspace_id,
      actor_id: user.id,
      action: 'role_changed',
      target_id: id,
      metadata: { new_role_id: parsed.data.roleId }
    })

    return NextResponse.json({ success: true })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}