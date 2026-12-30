import { createClient } from '@/lib/supabase/server'
import { getServerLocale } from '@/lib/i18n/server'
import { searchDirectory } from '@/lib/dashboard/course-catalog'

const headers = { 'Cache-Control': 'private, no-store' }

export async function GET(request: Request) {
  const client = await createClient()
  const { data: { user } } = await client.auth.getUser()
  if (!user) return new Response(null, {status: 401, headers})
  const kids = new URL(request.url).searchParams.get('mode') === 'kids'
  try {
    return Response.json(await searchDirectory(client, user.id, await getServerLocale(), kids), {headers})
  } catch {
    return new Response(null, {status: 503, headers})
  }
}
