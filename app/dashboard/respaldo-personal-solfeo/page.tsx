import { createHash } from 'node:crypto'
import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { PersonalBackup } from './personal-backup'

export const metadata = { robots: { index: false, follow: false } }

export default async function Page() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const expires = Date.parse('2026-12-31T18:45:00Z')
  if (!user?.email || !user.email_confirmed_at || Date.now() >= expires) notFound()
  const owner = createHash('sha256').update(user.email.toLowerCase().trim()).digest('hex')
  if (owner !== '86882681969b3cf452214039fb820e8bca0861991611ae1b3599dc9ae8bb307a') notFound()
  const { data } = await supabase.from('profiles').select('is_admin').eq('id',user.id).single()
  if (!data?.is_admin) notFound()
  return <PersonalBackup userId={user.id} expires={expires} />
}
