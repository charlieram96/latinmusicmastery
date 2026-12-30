'use server'

import { cookies } from 'next/headers'
import { RETURN_COOKIE, courseReturnPath } from '@/lib/payments/return-path'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

async function finishSignIn() {
  const store = await cookies()
  const path = courseReturnPath(store.get(RETURN_COOKIE)?.value)
  if (store.has(RETURN_COOKIE)) store.delete(RETURN_COOKIE)
  revalidatePath('/', 'layout')
  redirect(path)
}

export async function login(formData: FormData) {
  const supabase = await createClient()

  const data = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
  }

  const { error } = await supabase.auth.signInWithPassword(data)

  if (error) {
    return { error: error.message }
  }

  return finishSignIn()
}

export async function signup(formData: FormData) {
  const supabase = await createClient()

  const data = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
    options: {
      data: {
        full_name: formData.get('full_name') as string,
      },
    },
  }

  const { error } = await supabase.auth.signUp(data)

  if (error) {
    return { error: error.message }
  }

  return finishSignIn()
}

export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  revalidatePath('/', 'layout')
  redirect('/')
}
