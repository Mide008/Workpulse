// apps/web/src/app/api/ai/ask/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import Groq from 'groq-sdk'

// Ensure you have GROQ_API_KEY in your .env.local
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })

export async function POST(req: NextRequest) {
  try {
    const sb = await createServerSupabaseClient()
    const { data: { user } } = await sb.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { data: profile } = await sb.from('users').select('workspace_id, role:roles(level)').eq('id', user.id).single()
    if (!profile?.workspace_id || (profile as any).role?.level > 2) {
      return NextResponse.json({ error: 'Manager access required' }, { status: 403 })
    }

    const { question } = await req.json()
    if (!question) return NextResponse.json({ error: 'Question is required' }, { status: 400 })

    // 1. Securely fetch high-level metrics for the AI to use as context
    const { data: tasks } = await (sb as any).from('tasks')
      .select('status, priority, created_at')
      .eq('workspace_id', profile.workspace_id)
      .gte('created_at', new Date(new Date().setMonth(new Date().getMonth() - 6)).toISOString())

    const { data: attendance } = await (sb as any).from('attendance_logs')
      .select('clock_in, log_date')
      .eq('workspace_id', profile.workspace_id)
      .gte('log_date', new Date(new Date().setMonth(new Date().getMonth() - 6)).toISOString().split('T')[0])

    const { data: blockers } = await (sb as any).from('standup_logs')
      .select('blockers, log_date')
      .eq('workspace_id', profile.workspace_id)
      .not('blockers', 'is', null)
      .gte('log_date', new Date(new Date().setMonth(new Date().getMonth() - 6)).toISOString().split('T')[0])

    const contextData = {
      totalTasksLast6Months: tasks?.length || 0,
      completedTasks: tasks?.filter((t: any) => t.status === 'done').length || 0,
      activeBlockers: blockers?.length || 0,
      attendanceDaysLogged: attendance?.length || 0,
    }

    // 2. Send the context and the question to the AI
    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: `You are Ask Ordelva, an AI executive assistant. You must answer the user's question based ONLY on the provided JSON context. Do not invent data. Be concise, professional, and direct. Format numbers clearly. Here is the current workspace context for the last 6 months: ${JSON.stringify(contextData)}`
        },
        {
          role: 'user',
          content: question
        }
      ],
      model: 'llama-3.3-70b-versatile',
      temperature: 0.2, // Keep it factual
      max_tokens: 500,
    })

    const answer = completion.choices[0]?.message?.content || 'I could not generate an answer based on the current data.'
    return NextResponse.json({ answer })

  } catch (err: any) {
    console.error('Ask Ordelva Error:', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}