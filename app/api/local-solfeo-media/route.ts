import { canReadSolfeoItem } from '@/lib/solfeo/lesson-access'
import { privateBucket } from '@/lib/release/course-media'
import {publishedContentEnabled} from '@/lib/release/content'
import {getSupabaseAdmin} from '@/lib/supabase/admin'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { randomUUID } from 'node:crypto'
import { usesLocalSolfeo, localItem, readLocalSolfeo } from '@/lib/courses/local-solfeo-draft'
import { createClient } from '@/lib/supabase/server'
import { requireAdmin } from '@/lib/supabase/require-admin'
const owner = /^local-solfeo-(?:kids-)?m\d{2}-c\d{2}-(video|quiz|exercise)$/
const filename = /^[a-f0-9-]{36}\.(mp4|webm|mov|vtt|mp3|wav|ogg|m4a|jpg|jpeg|png|webp|gif)$/
const keyFor = (item: string, file: string) => `authored-solfeo/${item}/${file}`

// Scope the object key to its original item. Changing the lesson in the URL
// cannot make the same uploaded file available through a preview lesson.
export async function GET(request: Request) {
 const query = new URL(request.url).searchParams
 const item = query.get('itemId') ?? ''
 const file = query.get('file') ?? ''
 if (!owner.test(item) || !filename.test(file)) return new Response('Not found', { status: 404 })
 if (!await canReadSolfeoItem(item)) return new Response('Course access required', { status: 403 })
 const { data, error } = await getSupabaseAdmin().storage.from(privateBucket).createSignedUrl(keyFor(item, file), 900)
 if (error || !data) return new Response('Media unavailable', { status: 404 })
 return new Response(null, { status: 307, headers: { Location: data.signedUrl, 'Cache-Control': 'private, no-store' } })
}

export async function POST(request:Request){
 const origin=request.headers.get('origin')
 if(origin && new URL(origin).host!==request.headers.get('host'))return Response.json({error:'Invalid origin'},{status:403})
 const form=await request.formData(),id=String(form.get('itemId')??'')
 if(!await usesLocalSolfeo(id))return Response.json({error:'Local only'},{status:403})
 const admin=await requireAdmin(await createClient())
 if('error' in admin)return Response.json({error:admin.error},{status:403})
 localItem((await readLocalSolfeo()).sections,id)
 const file=form.get('file')
 if(!(file instanceof File))return Response.json({error:'Missing file'},{status:400})
 const ext=file.name.split('.').at(-1)?.toLowerCase()
 if(!ext||!['mp4','webm','mov','vtt','mp3','wav','ogg','m4a','jpg','jpeg','png','webp','gif'].includes(ext)||file.size>(ext==='vtt'?1024*1024:1024*1024*1024))return Response.json({error:'Invalid file'},{status:400})
 const name=`${randomUUID()}.${ext}`,dir=path.join(process.cwd(),'public/local-course-assets/media')
 if(publishedContentEnabled()){
  if (!owner.test(id)) return Response.json({error:'Invalid item'}, {status:400})
  const storage=getSupabaseAdmin().storage.from(privateBucket),key=keyFor(id,name)
  const type=ext==='mov'?'video/quicktime':ext==='vtt'?'text/vtt':file.type||'application/octet-stream'
  const {error}=await storage.upload(key,await file.arrayBuffer(),{contentType:type})
  if(error)return Response.json({error:'Unable to upload media'},{status:500})
  return Response.json({url:`/api/local-solfeo-media?itemId=${id}&file=${name}`})
 }
 await mkdir(dir,{recursive:true});await writeFile(path.join(dir,name),Buffer.from(await file.arrayBuffer()))
 return Response.json({url:`/local-course-assets/media/${name}`})
}
