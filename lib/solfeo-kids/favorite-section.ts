import type {SectionWithClasses} from '@/components/admin/course-studio/types'
import {SOLFEO_ID} from '../solfeo/hybrid'
import {favoriteId,favorites,favoritesId} from './favorites'

// Keep the historical ids of the ten shared modules, including retired ones.
const fields={description:null,description_es:null,created_at:null,updated_at:null}
export function favoriteSection():SectionWithClasses {
  return {...fields,id:favoritesId,course_id:SOLFEO_ID,order_index:10,
    title:'Module 11: Your favorite songs',title_es:'Módulo 11: Tus lecciones favoritas',
    classes:favorites.map((song,i)=>{
      const id=favoriteId(i)
      const titles={title:'Lesson '+(i+1)+' · '+song.en,title_es:'Lección '+(i+1)+' · '+song.title}
      // The course journal counts one lesson item per score, as in module 10.
      return {...fields,...titles,id,section_id:favoritesId,order_index:i,is_free:true,items:[{
        ...fields,...titles,id:id+'-video',class_id:id,item_type:'VIDEO',order_index:0,
        rich_content:null,video_url:null,video_duration_seconds:null,soundslice_embed_url:null,subtitles:[],
        question:null,question_type:null,options:null,correct_answer:null,explanation:null,
        audio_url:null,bpm:song.bpm,key_signature:null,
      }]}
    })}
}
