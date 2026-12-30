const { protectedMedia, privateBucket } = require('../../lib/release/course-media.js')
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),JSZip=require('jszip');
require('@next/env').loadEnvConfig(process.cwd());
const {createClient}=require('@supabase/supabase-js');
const client=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false}});
const manifest=require('../../lib/release/manifest.json');
(async()=>{
 const documents=['local-artifacts/solfeo-infantil-course/structure.json','local-artifacts/solfeo-infantil-course/books/local-solfeo-kids-m02-c01.json','local-artifacts/studio-preview/published-studio.json'];
 for(const file of documents){const e=manifest.files[file];const {data,error}=await client.storage.from(e.bucket).download(e.key);if(error)throw error;const zip=await JSZip.loadAsync(await data.arrayBuffer());const bytes=await zip.file('document.json').async('nodebuffer');if(crypto.createHash('sha256').update(bytes).digest('hex')!==e.sha)throw Error('Checksum mismatch: '+file);console.log('Verified private document:',file);}
 const media=['public/local-course-assets/codex-variaciones/preview.mp4','public/local-course-assets/codex-variaciones/dub-en-original-percussion.flac','public/local-course-assets/solfeo/complete-scores/estudio-completo-01.musicxml'];
 for (const file of media) {
  const entry = manifest.files[file]
  const bucket = protectedMedia(file) ? privateBucket : entry.bucket
  const storage = client.storage.from(bucket)
  const { data, error } = await storage.createSignedUrl(entry.key, 120)
  if (error || !data) throw error || Error('Unable to sign ' + file)
  const response = await fetch(data.signedUrl, { headers: { Range: 'bytes=0-31' } })
  if (response.status !== 206 || response.headers.get('content-range') !== 'bytes 0-31/' + entry.bytes) {
   throw Error('Invalid media range: ' + file)
  }
  const prefix = Buffer.from(await response.arrayBuffer())
  // Git and the serverless build omit many original media files.
  const backup = process.env.LMM_RELEASE_BACKUP_DIR
  const candidates = [file, ...(backup ? [path.join(backup, entry.bucket, entry.key)] : [])]
  const original = candidates.find(candidate => fs.existsSync(candidate))
  let bytes
  if (original) {
   bytes = fs.readFileSync(original)
  } else {
   const full = await fetch(data.signedUrl)
   if (!full.ok) throw Error('Media inaccessible: ' + file)
   bytes = Buffer.from(await full.arrayBuffer())
  }
  if (crypto.createHash('sha256').update(bytes).digest('hex') !== entry.sha ||
      !bytes.subarray(0, 32).equals(prefix)) throw Error('Media mismatch: ' + file)
  console.log('Verified media and range:', file, response.status)
 }
 const {error}=await client.from('courses').select('id').limit(1);if(error)throw error;console.log('Database access verified.');
})().catch(e=>{console.error(e.message);process.exitCode=1;});
