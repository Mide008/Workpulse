// apps/web/src/lib/commercial-guard.ts
import { createServerSupabaseClient } from '@/lib/supabase/server'

export async function enforceTrial(workspaceId: string) {
  const sb = await createServerSupabaseClient()
  
  const { data: isExpired, error } = await (sb as any).rpc('is_workspace_expired', { ws_id: workspaceId })
  
  if (error) {
    console.error('Trial check error:', error)
    return { expired: false } // Fail open to not break the app
  }

  if (isExpired) {
    return { 
      expired: true, 
      error: 'Your 14-day trial has expired. Please upgrade to a paid plan to continue creating new data.' 
    }
  }

  return { expired: false }
}