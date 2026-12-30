'use server'
import { canReadSolfeoItem } from '@/lib/solfeo/lesson-access'
import {createClient} from '@/lib/supabase/server'
import {usesLocalSolfeo} from '@/lib/courses/local-solfeo-draft'
import {localStudio,findLocalSection} from '@/lib/courses/local-solfeo-studio'

/** The local student and author use the same editable score, including its local draft. */
export async function getPulsePracticeScore(){
 const client=await createClient()
 const {data:{user}}=await client.auth.getUser()
 if(!user)throw new Error('Sign in to open the exercise')
 const item='local-solfeo-m02-c01-exercise'
 if(!await canReadSolfeoItem(item))throw new Error('Course access required')
 if(!await usesLocalSolfeo(item))throw new Error('Local exercise unavailable')
 return localStudio(item,store=>{
  const section=findLocalSection(store,'local-solfeo-section-pulse-eight-bars')
  const score=section.draft?.score??section.score
  if(!score?.tracks?.length)throw new Error('The saved exercise score is missing')
  return score
 })
}
