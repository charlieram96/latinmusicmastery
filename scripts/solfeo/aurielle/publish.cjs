// Publish only vocal performances already validated against the archive.
// Run without --upload for localhost, then with --upload before building a release.
const fs=require('node:fs'), crypto=require('node:crypto')
const {createClient}=require('@supabase/supabase-js')
const root='local-artifacts/solfeo-course/Aurielle'
const dir='public/local-course-assets/solfeo/aurielle'
const release='2026-12-11-aurielle'
const manifestFile='lib/release/manifest.json'
const read=file=>JSON.parse(fs.readFileSync(file,'utf8'))
const manifest=read(manifestFile)
const bucket='play-sense-audio'
const upload=process.argv.includes('--upload')
const catalog=read(root+'/catalog.json')
const tracks=new Set(catalog.map(x=>x.key))
const cache=new Map()
const hash=data=>crypto.createHash('sha256').update(data).digest('hex')
for(const row of fs.readdirSync('local-artifacts/solfeo-course/Respaldos',{recursive:true})){
 if(!row.endsWith('.json'))continue
 const record=read('local-artifacts/solfeo-course/Respaldos/'+row)
 if(record.Clave)cache.set(record.Clave,Object.entries(record.SHA256).find(([name])=>name.endsWith('.mp3'))[1])
}
async function main(){
 let store
 if(upload){
   require('@next/env').loadEnvConfig(process.cwd())
   store=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false}}).storage.from(bucket)
 }
 const entries={}, files=fs.readdirSync(dir).filter(f=>/^[0-9a-f]{16}\.mp3$/.test(f)&&tracks.has(f.slice(0,16))).sort()
 let next=0, changed=0
 async function worker(){
  while(next<files.length){
   const name=files[next++],id=name.slice(0,16)
   const file=dir+'/'+name, data=fs.readFileSync(file),sha=hash(data)
   if(cache.get(id)!==sha)throw Error('Missing matching backup: '+file)
   if(!upload||manifest.files[file]?.sha===sha)continue
   const key='releases/'+release+'/'+file.slice(7)
   for(let attempt=0;attempt<4;attempt++){
    try{
     const {error}=await store.upload(key,data,{contentType:'audio/mpeg',upsert:false,cacheControl:'31536000'})
     if(error&&!/already exists|duplicate/i.test(error.message))throw Error(error.message)
     const response=await fetch(store.getPublicUrl(key).data.publicUrl,{signal:AbortSignal.timeout(60000)})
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
 const ready=catalog.filter(x=>set.has(x.key))
 const quiz=Object.fromEntries(ready.filter(x=>x.src).map(x=>[x.src,x.key]))
 const images=Object.fromEntries(ready.filter(x=>x.src?.endsWith('.svg')).map(x=>[
   x.src,[x.bpm,x.meter??4,x.duration,x.events.map(e=>[e.pitch,e.start,e.duration,e.gain])]
 ]))
 const lessons=[...new Set(ready.map(x=>x.id))]
 fs.writeFileSync('lib/solfeo/aurielle-recordings.json',JSON.stringify({keys,quiz,lessons,images},null,2)+'\n')
 console.log({upload,changed,files:keys.length,places:ready.length,lessons:lessons.length,missing:tracks.size-keys.length})
}
main().catch(e=>{console.error(e.message);process.exitCode=1})
