/** Short utterances avoid browser speech engines stalling on long paragraphs. */
export function narrationChunks(text: string, limit = 220): string[] {
  const words = text.replace(/\[\d+\]/g, '').replace(/\s+/g, ' ').trim().split(' ')
  const result: string[] = []
  let current = ''
  for (const word of words) {
    if (current && current.length + word.length + 1 > limit) { result.push(current); current = '' }
    current += (current ? ' ' : '') + word
    if (/[.!?…]$/.test(word) && current.length > 55) { result.push(current); current = '' }
  }
  if (current) result.push(current)
  return result
}

export type NarrationVoice = { name: string; lang: string; voiceURI: string; localService: boolean }
// SpeechSynthesis exposes no gender field. Use documented voice names, never pitch-shift a male voice.
export function femaleVoices<T extends NarrationVoice>(voices: T[], language: string): T[] {
  return voices.filter(v => v.lang.toLowerCase().split(/[-_]/)[0] === language.split('-')[0]
    && /(?<!\p{L})(m[oó]nica|paulina|ang[eé]lica|sabina|elvira|dalia|helena|laura|luc[ií]a|samantha|ava|allison|susan|zira|aria|jenny|sonia|salli|joanna|female|flo|sandy|shelley|grandma)(?!\p{L})/iu.test(v.name))
    .sort((a,b) => (voiceQuality(b) + (/es-(US|MX)/i.test(b.lang) ? 5 : 0)) - (voiceQuality(a) + (/es-(US|MX)/i.test(a.lang) ? 5 : 0)))
}
export function lessonVoices<T extends NarrationVoice>(voices: T[], language: string): T[] {
  const base = language.toLowerCase().split(/[-_]/)[0]
  return voices.filter(voice => voice.lang.toLowerCase().split(/[-_]/)[0] === base)
    .sort((a,b) => voiceQuality(b) - voiceQuality(a))
}
export function readingVoicePair<T extends NarrationVoice>(voices:T[], language:string, previousURI:string) {
  const ranked = lessonVoices(voices, language)
  const maleNames = /(?<!\p{L})(male|jorge|diego|pablo|álvaro|alvaro|andrés|andres|carlos|miguel|juan|gonzalo|raul|raúl|alonso|enrique|antonio|javier|rodrigo|david|mark|daniel|alex|guy|ryan|george|aaron|tom|evan|oliver|eddy|reed|rocko|grandpa)(?!\p{L})/iu
  const males = ranked.filter(v => maleNames.test(v.name))
  const females = femaleVoices(ranked.filter(v => !maleNames.test(v.name)), language)
  const spanishWomen = females.filter(v => /^es[-_]ES$/i.test(v.lang))
  const female = females.find(v => v.voiceURI === previousURI)
    ?? spanishWomen.find(v => voiceQuality(v) >= 80)
    ?? spanishWomen.find(v => /m[oó]nica/i.test(v.name))
    ?? spanishWomen[0] ?? females[0]
  const male = males.find(v => v.voiceURI === previousURI) ?? males[0]
  return {male, female}
}
function voiceQuality(v: NarrationVoice) {
  return (/natural|neural|premium/i.test(v.name) ? 100 : /enhanced/i.test(v.name) ? 80 : !v.localService ? 60 : 20)
}
