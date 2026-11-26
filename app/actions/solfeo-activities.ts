'use server'
import {createClient} from '@/lib/supabase/server'
import {revalidatePath} from 'next/cache'
import {localActivities,saveLocalActivities} from '@/lib/courses/local-solfeo-activities'
import type {PracticeActivity} from '@/lib/solfeo/activity-catalog'
async function authorize(){
 const db=await createClient();const {data:{user}}=await db.auth.getUser();if(!user)throw Error('Unauthorized')
 const {data}=await db.from('profiles').select('is_admin').eq('id',user.id).single();if(!data?.is_admin)throw Error('Administrator required')
}
export async function getSolfeoActivities(id:string){await authorize();return localActivities(id)}
export async function updateSolfeoActivities(id:string,activities:PracticeActivity[]){await authorize();await saveLocalActivities(id,activities);revalidatePath('/dashboard/course/solfeo-aplicado');revalidatePath('/admin/courses/solfeo-aplicado');return {success:true}}
