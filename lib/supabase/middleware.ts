import { RETURN_COOKIE, courseReturnPath } from '@/lib/payments/return-path'
import { hasPaidAccess, SOLFEO_PLAN } from '@/lib/payments/solfeo'
import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // Refresh session if expired
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // A few exam WAVs also exist on disk locally. Static files take priority
  // over fallback rewrites, so apply the same gate before serving them.
  if (/^\/local-course-assets\/(course-quiz\/|module-\w+-exam-)/.test(request.nextUrl.pathname)) {
    if (!user) return new NextResponse(null, { status: 403 })
    const { data: profile } = await supabase.from('profiles').select('is_admin').eq('id', user.id).single()
    if (!profile?.is_admin) {
      const { data } = await supabase.from('instrument_subscriptions')
        .select('instrument,billing_interval,status,stripe_base_subscription_id,base_current_period_end,cancel_at_period_end')
        .eq('user_id', user.id).eq('instrument', SOLFEO_PLAN).maybeSingle()
      if (!hasPaidAccess(data)) return new NextResponse(null, { status: 403 })
    }
  }

  // Protect admin routes
  if (request.nextUrl.pathname.startsWith('/admin') && user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('is_admin')
      .eq('id', user.id)
      .single()

    if (!profile?.is_admin) {
      return NextResponse.redirect(new URL('/dashboard', request.url))
    }
  }

  // Protect teacher routes - check if user has a linked teacher profile
  if (request.nextUrl.pathname.startsWith('/teacher') && user) {
    const { data: teacherProfile } = await supabase
      .from('teachers')
      .select('id')
      .eq('user_id', user.id)
      .single()

    if (!teacherProfile) {
      return NextResponse.redirect(new URL('/dashboard', request.url))
    }
  }

  // Redirect to dashboard if authenticated user tries to access auth pages
  if (
    request.nextUrl.pathname.startsWith('/login') ||
    request.nextUrl.pathname.startsWith('/signup')
  ) {
    if (user) {
      return NextResponse.redirect(new URL('/dashboard', request.url))
    }
  }

  // Redirect to login if unauthenticated user tries to access protected routes
  if (
    (request.nextUrl.pathname.startsWith('/dashboard') ||
      request.nextUrl.pathname.startsWith('/admin') ||
      request.nextUrl.pathname.startsWith('/teacher')) &&
    !user
  ) {
    const response = NextResponse.redirect(new URL('/login', request.url))
    const destination = courseReturnPath(request.nextUrl.pathname)
    if (destination !== '/dashboard' && !request.headers.has('next-router-prefetch')) {
      response.cookies.set(RETURN_COOKIE, destination, { maxAge: 900, httpOnly: true, sameSite: 'lax', path: '/' })
    }
    return response
  }

  return supabaseResponse
}
