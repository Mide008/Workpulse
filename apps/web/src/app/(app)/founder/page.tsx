// apps/web/src/app/(app)/founder/page.tsx
export const dynamic = 'force-dynamic'
import { getCurrentUser } from '@/lib/actions/auth'
import { redirect } from 'next/navigation'
import FounderClient from './founder-client'

export const metadata = { title: 'Founder Console' }
const FOUNDER_EMAIL = 'olumidesajowa@gmail.com'

export default async function FounderPage() {
  const user = await getCurrentUser()
  
  // SECURITY: Kick out anyone who is not the founder
  if (!user || user.email !== FOUNDER_EMAIL) {
    redirect('/dashboard')
  }

  return <FounderClient />
}