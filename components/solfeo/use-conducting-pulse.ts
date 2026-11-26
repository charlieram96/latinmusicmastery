'use client'
import {useEffect,useState} from 'react'
import {BOOK_PLAYBACK_STATE,type BookPlaybackState} from '@/lib/solfeo/book-playback'
/** Follow the owning player's audio-clock pulse, never a second timer. */
export function useConductingPulse(sourceId?:string){
 const [beat,setBeat]=useState<number|null>(null)
 useEffect(()=>{setBeat(null);if(!sourceId)return;const update=(event:Event)=>{const state=(event as CustomEvent<BookPlaybackState>).detail;setBeat(state.sourceId===sourceId&&state.playing&&state.count===0?state.beat:null)};window.addEventListener(BOOK_PLAYBACK_STATE,update);return()=>window.removeEventListener(BOOK_PLAYBACK_STATE,update)},[sourceId])
 return beat
}
