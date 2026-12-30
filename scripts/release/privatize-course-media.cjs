// Dry run by default. Run after migration 046, before switching release traffic.
// Supabase Storage moves the object, preserving its key and original bytes.
const { createClient } = require('@supabase/supabase-js')
const { privateBucket, protectedMedia } = require('../../lib/release/course-media.js')
const files = require('../../lib/release/manifest.json').files
const jobs = Object.entries(files).filter(([file, entry]) => protectedMedia(file) && entry.bucket !== privateBucket)
async function main() {
  console.log(jobs.length, 'release assets in the public-bucket manifest')
  if (!process.argv.includes('--apply')) return
  require('@next/env').loadEnvConfig(process.cwd())
  const { storage } = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false },
  })
  const { data, error } = await storage.getBucket(privateBucket)
  if (error || !data || data.public) throw error || Error('Private destination bucket required')
  let cursor = 0
  async function worker() {
    while (cursor < jobs.length) {
      const [file, { bucket, key, bytes }] = jobs[cursor++]
      if (!['course-videos', 'play-sense-audio', 'quiz-media'].includes(bucket) ||
          !key.startsWith('releases/') || !key.endsWith('/' + file.slice(7))) throw Error('Unexpected source: ' + file)
      const { error } = await storage.from(bucket).move(key, key, { destinationBucket: privateBucket })
      const saved = await storage.from(privateBucket).info(key)
      if (saved.error || Number(saved.data?.size ?? saved.data?.metadata?.size) !== bytes) {
        throw error || saved.error || Error('Size mismatch: ' + file)
      }
      if (error) {
        // A resumed run may already have moved this object.
        const source = await storage.from(bucket).exists(key)
        if (source.data !== false) throw error
      }
    }
  }
  await Promise.all(Array.from({ length: 4 }, worker))
  console.log('Verified', jobs.length, 'private assets')
}
main().catch(error => { console.error(error.message); process.exitCode = 1 })
