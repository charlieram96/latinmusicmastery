'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export async function saveProfileName(_: 'idle' | 'saved' | 'error', data:FormData):Promise<'saved'|'error'> {
  const name=data.get('full_name')
  if (typeof name !== 'string' || !name.trim() || name.length > 120) return 'error'
  try {
    const client=await createClient()
    const {data:{user}}=await client.auth.getUser()
    if (!user) return 'error'
    const result=await client.from('profiles').update({full_name:name.trim()}).eq('id',user.id).select('id').single()
    if (result.error || !result.data) return 'error'
  } catch { return 'error' }
  revalidatePath('/dashboard','layout')
  return 'saved'
}
