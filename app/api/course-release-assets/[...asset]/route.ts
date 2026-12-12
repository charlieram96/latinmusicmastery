import manifest from '@/lib/release/manifest.json'

/** Only approved public release media can be resolved; private documents are never exposed. */
export async function GET(request: Request, { params }: { params: Promise<{ asset: string[] }> }) {
  const { asset } = await params
  const file = 'public/local-course-assets/' + asset.join('/')
  const files = manifest.files as Record<string, { bucket: string; key: string }>
  const entry = files[file]
  if (!entry || !['course-videos', 'play-sense-audio', 'quiz-media'].includes(entry.bucket)) return new Response('Not found', { status: 404 })
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL
  if (!base) return new Response('Media unavailable', { status: 503 })
  const url = new URL('/storage/v1/object/public/' + entry.bucket + '/' + entry.key.split('/').map(encodeURIComponent).join('/'), base)
  // Serve released singing performances on our origin, including media seeks.
  // Only the public manifest controls the upstream object. Never forward cookies.
  if (entry.bucket === 'play-sense-audio' && /^solfeo\/(?:aurielle|liam|lesson-1-1)\/[^/]+\.mp3$/.test(asset.join('/'))) {
    const range = request.headers.get('range')
    const upstream = await fetch(url, {
      headers: range ? { Range: range } : {},
      cache: 'no-store',
      redirect: 'error',
      signal: request.signal,
    }).catch(() => null)
    if (!upstream || ![200, 206, 416].includes(upstream.status)) {
      return new Response('Audio unavailable', { status: 502, headers: { 'Cache-Control': 'no-store' } })
    }
    const headers = new Headers({
      'Content-Type': 'audio/mpeg',
      'Accept-Ranges': 'bytes',
      // The shared edge cache can return a cached 200 for a later seek.
      // Cache complete files in the listener's browser only.
      'Cache-Control': upstream.status === 200 ? 'private, max-age=3600' : 'no-store',
      'Vary': 'Range',
    })
    for (const name of ['content-length', 'content-range', 'etag', 'last-modified']) {
      const value = upstream.headers.get(name)
      if (value) headers.set(name, value)
    }
    return new Response(upstream.body, { status: upstream.status, headers })
  }
  // Redirects let Storage serve Range requests directly, without buffering videos in a function.
  return new Response(null, { status: 307, headers: { Location: url.href, 'Cache-Control': 'public, max-age=3600' } })
}
