// apps/web/src/app/api/approvals/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/server'

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const sb = await createServerSupabaseClient()
    
    const { data: { user } } = await sb.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    // 1. Fetch the approval to check ownership
    const { data: approval, error: fetchError } = await (sb as any)
      .from('approvals')
      .select('requester_id, workspace_id')
      .eq('id', id)
      .single()

    if (fetchError || !approval) {
      return NextResponse.json({ error: 'Approval not found' }, { status: 404 })
    }

    // 2. SECURITY: Prevent Self-Approval
    if (approval.requester_id === user.id) {
      return NextResponse.json(
        { error: 'Security Violation: You cannot approve or decline your own request.' },
        { status: 403 }
      )
    }

    const body = await req.json()
    const { status, note } = body

    if (!['approved', 'rejected'].includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 })
    }

    // 3. Update the approval (The DB trigger will also verify this)
    const { data, error } = await (sb as any)
      .from('approvals')
      .update({
        status,
        reviewer_id: user.id,
        reviewed_at: new Date().toISOString(),
        review_note: note || null
      })
      .eq('id', id)
      .select()
      .single()

    if (error) {
      // If the DB trigger fires, it will return an error message
      if (error.message.includes('Security Violation')) {
        return NextResponse.json({ error: error.message }, { status: 403 })
      }
      throw error
    }

    // 4. Audit Log
    const adminClient = createAdminClient()
    await (adminClient as any).from('audit_logs').insert({
      workspace_id: approval.workspace_id,
      actor_id: user.id,
      action: `approval_${status}`,
      target_id: id,
      metadata: { status, note }
    })

    return NextResponse.json({ success: true, approval: data })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const sb = await createServerSupabaseClient()
    
    const { data: { user } } = await sb.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    // Only the requester can delete/cancel their own pending request
    const { data: approval } = await (sb as any)
      .from('approvals')
      .select('requester_id, workspace_id, status')
      .eq('id', id)
      .single()

    if (!approval) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    if (approval.requester_id !== user.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    if (approval.status !== 'pending') return NextResponse.json({ error: 'Cannot cancel a reviewed request' }, { status: 400 })

    const { error } = await (sb as any).from('approvals').delete().eq('id', id)
    if (error) throw error

    return NextResponse.json({ success: true })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}