const { protectedMedia, privateBucket } = require('../../lib/release/course-media.js')
// Explicit student-content release. Changed objects receive a new immutable prefix.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const previous=require('../../lib/release/manifest.json');
const release=process.env.LMM_RELEASE_ID || '2026-11-26-solfeo';
const walk=d=>fs.existsSync(d)?fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)]):[];
const docs=[...Object.keys(previous.files).filter(p=>!p.startsWith('public/')&&fs.existsSync(p)),
 'local-artifacts/solfeo-course/activities.json',
 ...walk('local-artifacts/solfeo-course/book-audit').filter(p=>/\/local-solfeo-m\d+-c\d+\.json$/.test(p)),
 ...walk('local-artifacts/solfeo-infantil-course/books').filter(p=>p.endsWith('.json'))].filter(p=>fs.existsSync(p));
const assets=new Set(Object.keys(previous.files).filter(p=>p.startsWith('public/')&&fs.existsSync(p)));
// Include literal references from runtime code and the authored documents, not scratch media.
const sources=[...docs,...['app','components','lib'].flatMap(walk).filter(p=>/\.(tsx?|json|css)$/.test(p)&&!p.includes('__tests__')&&!p.endsWith('manifest.json'))];
for(const file of sources){const text=fs.readFileSync(file,'utf8');for(const m of text.matchAll(/\/local-course-assets\/[^\s"'`<>\\)]+/g)){const p='public'+m[0].split(/[?#]/)[0];if(fs.existsSync(p)&&fs.statSync(p).isFile())assets.add(p);}}
// These generated families also contain media addressed by stable, computed lesson IDs.
for(const p of walk('public/local-course-assets/solfeo'))if(/\.(svg|mp3|wav|musicxml|mxl|png|jpg|webp)$/.test(p)&&!p.includes('/voice-'))assets.add(p);
const jobs=[...new Set([...docs,...assets])];const changes=[];const files={...previous.files};
for(const p of Object.keys(files))if(!p.startsWith('public/')&&!fs.existsSync(p))delete files[p];
for(const file of jobs){const bytes=fs.readFileSync(file),sha=crypto.createHash('sha256').update(bytes).digest('hex');if(files[file]?.sha!==sha)changes.push({file,sha,bytes:bytes.length});}
console.log(JSON.stringify({release,total:jobs.length,changed:changes.length,megabytes:Math.round(changes.reduce((n,e)=>n+e.bytes,0)/1e6)}));
fs.writeFileSync('/tmp/lmm-release-plan.json',JSON.stringify({release,jobs,changes},null,2));
if(!process.argv.includes('--upload'))process.exit(0);
require('@next/env').loadEnvConfig(process.cwd());
const {createClient}=require('@supabase/supabase-js');const JSZip=require('jszip');
const client=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false}});
const types={'.mp4':'video/mp4','.m4v':'video/mp4','.mp3':'audio/mpeg','.wav':'audio/wav','.flac':'audio/flac','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.vtt':'text/vtt','.json':'application/json','.musicxml':'application/vnd.recordare.musicxml+xml','.mxl':'application/vnd.recordare.musicxml'};
let cursor=0,done=0;
async function worker(){while(cursor<changes.length){const entry=changes[cursor++],file=entry.file,data=fs.readFileSync(file),asset=file.startsWith('public/'),type=types[path.extname(file)]||'application/octet-stream';const bucket=protectedMedia(file)?privateBucket:asset?(type.startsWith('video/')?'course-videos':type.startsWith('audio/')?'play-sense-audio':'quiz-media'):'playsense-studio-scores';const key=`releases/${release}/${asset?file.slice(7):file+'.zip'}`;const payload=asset?data:await new JSZip().file('document.json',data).generateAsync({type:'nodebuffer',compression:'DEFLATE'});
 const {error}=await client.storage.from(bucket).upload(key,payload,{contentType:asset?type:'application/zip',upsert:true,cacheControl:asset?'31536000':'0'});if(error)throw Error(file+': '+error.message);
 files[file]={sha:entry.sha,bucket,key,bytes:entry.bytes};done++;if(done%25===0)console.log(`Uploaded ${done}/${changes.length}`);
}}
(async()=>{await Promise.all(Array.from({length:3},worker));fs.writeFileSync('lib/release/manifest.json',JSON.stringify({release,files},null,2)+'\n');console.log('Release manifest complete.');})().catch(e=>{console.error(e.message);process.exitCode=1});
