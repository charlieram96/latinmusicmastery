// Publish only vocal performances already validated against the archive.
// Run without --upload for localhost, then with --upload before building a release.
const fs=require('node:fs'), crypto=require('node:crypto')
const {createClient}=require('@supabase/supabase-js')
const root='local-artifacts/solfeo-course/Aurielle'
const singer=process.argv.includes('--liam')?'Liam':'Aurielle'
const dir='public/local-course-assets/solfeo/'+singer.toLowerCase()
const release=singer==='Liam'?'2026-12-12-liam-grave':'2026-12-11-aurielle'
const pilot='M01-L1.1-Clase-P04-Ej01-Escala-de-Do-mayor-'+singer+'-100bpm.mp3'
const manifestFile='lib/release/manifest.json'
const read=file=>JSON.parse(fs.readFileSync(file,'utf8'))
const manifest=read(manifestFile)
const bucket='course-release-media'
const upload=process.argv.includes('--upload')
const catalog=read(root+'/catalog.json')
const tracks=new Set(catalog.map(x=>x.key))
const cache=new Map()
const hash=data=>crypto.createHash('sha256').update(data).digest('hex')
for(const row of fs.readdirSync('local-artifacts/solfeo-course/Respaldos',{recursive:true})){
 if(!row.endsWith('.json'))continue
 const record=read('local-artifacts/solfeo-course/Respaldos/'+row)
 if(record.Voz!==singer)continue
 if(singer==='Liam' && record.Clave && record.Semitonos!==-12)throw Error('Check male octave: '+row)
 const [name,sha]=Object.entries(record.SHA256).find(([name])=>name.endsWith('.mp3'))
 if(record.Clave||name===pilot)cache.set(record.Clave||pilot,sha)
}
// Bookmarks into the released performances for interactive notes that have
// no solo passage in their own example (e.g. a chord or a keyboard diagram).
function auditionCues(rows){
 const choices=new Map()
 for(const row of rows){
  const neutral=!!row.src
  for(const e of row.events){
   if(e.endFrequency || !e.gain || e.duration<.2 || (neutral && e.lyric!=='la'))continue
   const end=e.start+e.duration
   if(row.events.some(other=>other!==e && other.start<end-.001 && other.start+other.duration>e.start+.001))continue
   const name=neutral?'la/'+e.midi:e.pitch.replace('n','')
   // Prefer an isolated attack and a sustained vowel from a short example.
   const gap=row.events.every(other=>other===e || other.start>e.start || other.start+other.duration<=e.start-.12)
   const rank=Math.min(2,e.duration)+(gap?1:0)-Math.min(1,row.duration/60)
   if(choices.has(name)&&choices.get(name).rank>=rank)continue
   choices.set(name,{rank,cue:[row.key,row.duration,e.start,Math.min(row.duration,end)]})
  }
 }
 return Object.fromEntries([...choices.keys()].sort().map(k=>[k,choices.get(k).cue]))
}
async function main(){
 let store
 if(upload){
   require('@next/env').loadEnvConfig(process.cwd())
   store=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false}}).storage.from(bucket)
 }
 const entries={}, files=fs.readdirSync(dir).filter(f=>/^[0-9a-f]{16}\.mp3$/.test(f)&&tracks.has(f.slice(0,16))).sort()
 const queue=[...files,pilot]
 let next=0, changed=0
 async function worker(){
  while(next<queue.length){
   const name=queue[next++],id=name===pilot?name:name.slice(0,16)
   const file=(name===pilot?'public/local-course-assets/solfeo/lesson-1-1':dir)+'/'+name
   const data=fs.readFileSync(file),sha=hash(data)
   if(cache.get(id)!==sha)throw Error('Missing matching backup: '+file)
   if(singer==='Liam' && name!==pilot && manifest.files['public/local-course-assets/solfeo/aurielle/'+name]?.sha===sha)throw Error('Duplicate singer audio '+name)
   if(!upload||manifest.files[file]?.sha===sha)continue
   // A new staircase take must not overwrite the previous immutable upload.
   const key='releases/'+release+'/'+(name===pilot?sha+'/':'')+file.slice(7)
   for(let attempt=0;attempt<4;attempt++){
    try{
     const {error}=await store.upload(key,data,{contentType:'audio/mpeg',upsert:false,cacheControl:'31536000'})
     if(error&&!/already exists|duplicate/i.test(error.message))throw Error(error.message)
     const response=await fetch((await store.createSignedUrl(key,120)).data.signedUrl,{signal:AbortSignal.timeout(60000)})
     if(!response.ok||hash(Buffer.from(await response.arrayBuffer()))!==sha)throw Error('Remote checksum failed '+name)
     entries[file]={sha,bucket,key,bytes:data.length}
     if(++changed%50===0)console.log(changed,'new files verified')
     break
    }catch(err){
     if(attempt===3)throw err
     await new Promise(resolve=>setTimeout(resolve,1000*2**attempt))
    }
   }
  }
 }
 await Promise.all(Array.from({length:5},worker))
 if(upload&&changed){
   for(const file of Object.keys(entries).sort())manifest.files[file]=entries[file]
   manifest.release=release
   fs.writeFileSync(manifestFile,JSON.stringify(manifest,null,2)+'\n')
 }
 const keys=files.map(f=>f.slice(0,16)),set=new Set(keys)
 if(singer==='Liam'){
   // Both voices use exactly the same musical keys, lesson map and beat grid.
   const primary=read('lib/solfeo/aurielle-recordings.json')
   const missing=primary.keys.filter(k=>!set.has(k))
   console.log({singer,upload,changed,files:keys.length,missing:missing.length})
   if(!process.argv.includes('--partial')&&(missing.length||primary.keys.length!==keys.length))throw Error('Incomplete alternate voice')
   return
 }
 const ready=catalog.filter(x=>set.has(x.key))
 const quiz=Object.fromEntries(ready.filter(x=>x.src).map(x=>[x.src,x.key]))
 const images=Object.fromEntries(ready.filter(x=>x.src?.endsWith('.svg')).map(x=>[
   x.src,[x.bpm,x.meter??4,x.duration,x.events.map(e=>[e.pitch,e.start,e.duration,e.gain])]
 ]))
 const lessons=[...new Set(ready.map(x=>x.id))]
 const cues=auditionCues(ready)
 fs.writeFileSync('lib/solfeo/aurielle-recordings.json',JSON.stringify({keys,quiz,lessons,images,cues},null,2)+'\n')
 console.log({upload,changed,files:keys.length,places:ready.length,lessons:lessons.length,missing:tracks.size-keys.length})
}
main().catch(e=>{console.error(e.message);process.exitCode=1})
