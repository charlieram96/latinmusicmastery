import { cookies } from 'next/headers'
import { RETURN_COOKIE, courseReturnPath } from '@/lib/payments/return-path'
import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const store = await cookies()
  const next = searchParams.get('next') ?? courseReturnPath(store.get(RETURN_COOKIE)?.value)

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      const response = NextResponse.redirect(new URL(next.startsWith('/') && !next.startsWith('//') && !next.includes('\\') ? next : '/dashboard', origin))
      response.cookies.delete(RETURN_COOKIE)
      return response
    }
  }

  // Return the user to an error page with instructions
  return NextResponse.redirect(`${origin}/auth/auth-code-error`)
}
