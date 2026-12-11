import {expect,it} from 'vitest'
import {readingTempo,withReadingTempo} from '../reading-tempo'
import type {BookAudio} from '@/components/solfeo/use-book-audio'
const audio:BookAudio={bpm:60,duration:4,stops:[4],events:[{frequency:261.6,pitch:'C4',start:1,duration:2,gain:.1,visualIndex:0,continuations:[{offset:1,visualIndex:1}]}],pulses:[{start:0,beat:1,beatsPerBar:4,beatSeconds:1}]}
it('uses 75 for basic figures and 60 for even one eighth or shorter figure',()=>{expect(readingTempo([{dur:1},{dur:2},{dur:4}])).toBe(75);for(const dur of [8,16,32,64])expect(readingTempo([{dur:1},{dur}])).toBe(60)})
it('rescales notes, tied continuations, click and full-measure stops together',()=>{const a=withReadingTempo(audio,[{dur:4}]);expect(a.bpm).toBe(75);expect(a.duration).toBe(3.2);expect(a.stops).toEqual([3.2]);expect(a.events[0].start).toBe(.8);expect(a.events[0].duration).toBe(1.6);expect(a.events[0].continuations?.[0].offset).toBe(.8);expect(a.pulses?.[0].beatSeconds).toBe(.8)})
it('includes written rests and preserves demonstrations of named tempi',()=>{expect(withReadingTempo({...audio,readingDurations:[4,8]},[{dur:4}]).bpm).toBe(60);const a={...audio,preserveTempo:true};expect(withReadingTempo(a,[{dur:4}])).toBe(a)})
