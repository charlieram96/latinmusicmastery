import {CASCARA_RIGHT_HAND_WATCH} from './watch-intro-template'

/** Standard LMM logo opening ends before the instructor shot at 3 seconds.
 * An explicitly authored camera entrance takes precedence for other edits.
 * These offsets affect overlays only, never video/score synchronization.
 */
export function watchDemonstrationWindow(src:string, instructorStartSeconds?:number) {
 const start=instructorStartSeconds ?? (src.split('?')[0].endsWith(CASCARA_RIGHT_HAND_WATCH)?2.869542:3)
 return {start,end:start+5}
}
