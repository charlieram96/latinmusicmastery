import {lessonNote} from '../solfeo/notes'
import {demonstrationScore,performanceKey} from '../solfeo/aurielle'
import songs from './favorites.json'

import {favoritesId} from '../solfeo/hybrid'
export {favoritesId}
export const favorites=songs
export type Favorite=typeof songs[number]
export const favoriteId=(index:number)=>favoritesId+'-c'+String(index+1).padStart(2,'0')
export const beatSize=(song:Favorite)=>song.meter[1]===4?1:song.meter[0]===6?1.5:.5
export function favoriteLength(token:string){
  const value=token.split('/')[1]
  return (value.endsWith('.')?6:4)/parseInt(value)
}
export function favoriteSteps(song:Favorite) {
  return song.bars.flatMap(bar=>bar.split(' ')).map((token,index)=>{
    const pitch=token.split('/')[0],beats=favoriteLength(token)/beatSize(song)
    return pitch==='R'?{index,beats}:{index,beats,pitch,frequency:lessonNote(pitch).frequency}
  })
}
export function favoriteScore(song:Favorite){
  const score=demonstrationScore(favoriteSteps(song),song.bpm)
  return {score,key:performanceKey(score)}
}

export const noteValues=['1','2.','2','4.','4','8.','8','16']
export function validBars(song:Favorite,bars:unknown):bars is string[]{
  const rhythm=song.tonality==='Recitado rítmico'
  const length=(bar:string)=>bar.split(' ').reduce((sum,t)=>sum+favoriteLength(t),0)
  return Array.isArray(bars)&&bars.length===song.bars.length&&bars.every((bar,i)=>
    typeof bar==='string'&&bar.length<150&&bar.split(' ').every(t=>
      /^(?:R|[A-G](?:#{1,2}|b{1,2})?[3-5])\/(?:1|[248]\.?|16)$/.test(t)&&(!rhythm||/^(B4|R)\//.test(t))
    )&&length(bar)===length(song.bars[i]))&&bars.some(b=>/[A-G]/.test(b))
}
