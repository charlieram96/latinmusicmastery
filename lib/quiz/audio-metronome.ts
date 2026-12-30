export type QuizClickSettings = { meter?: string; irregular?: boolean; readingDurations?: number[]; bpm?: number; playbackBpm?: number; beatsPerBar?: number; embeddedCountIn?: boolean; beatTimes?: number[] }
export function quizClickSettings(options: unknown): QuizClickSettings {
 const value = (options as {metronome?: QuizClickSettings} | null)?.metronome
 return value && typeof value === 'object' ? value : {}
}
export function quizClickGrid(duration: number, bpm: number, beatTimes?: number[]) {
 if (!Number.isFinite(duration) || duration <= 0) return []
 if (beatTimes) return beatTimes.filter(t=>Number.isFinite(t)&&t>=0&&t<duration).sort((a,b)=>a-b)
 const tempo = Number.isFinite(bpm) ? Math.max(20,Math.min(300,bpm)) : 90
 return Array.from({length:Math.min(100000,Math.ceil(duration*tempo/60))},(_,i)=>i*60/tempo)
}
