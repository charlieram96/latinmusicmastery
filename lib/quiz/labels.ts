import {dictationLabel,readDictation,questionPlan} from '@/lib/solfeo/pitch-dictation'
import {readDrawing} from '@/lib/solfeo/rhythm-drawing'
import { correctAnswerLabel, isPieceCorrect, type AudioChoice, type Blank, type Choice, type OrderItem, type Pair, type PiecePlacement, type PlacementPiece } from './grading'
import type { QuizQuestion } from '@/types/modules'

const DASH = '—'

/** What the student answered, as one line for the results review. Empty string when nothing usable. */
export function userAnswerLabel(q: QuizQuestion, answer: unknown): string {
  const opts = (q.options ?? {}) as Record<string, unknown>
  if (opts.presentation === 'pitch-dictation') return dictationLabel(readDictation(answer,questionPlan(q)).pitches, q.question === q.question_es)
  if(opts.presentation==='staff-note-drawing'){try{const note=JSON.parse(String(answer));const es=q.question===q.question_es;const names:Record<string,string>={C:'Do',D:'Re',E:'Mi',F:'Fa',G:'Sol',A:'La',B:'Si'};const values:Record<number,string>=es?{1:'redonda',2:'blanca',4:'negra',8:'corchea'}:{1:'whole',2:'half',4:'quarter',8:'eighth'};return `${es?names[note.pitch[0]]+note.pitch.slice(1):note.pitch} · ${values[note.dur]}${note.mark?` · ${note.mark}`:''}`}catch{return ''}}
  if(opts.presentation==='rhythm-drawing-grid')return answer?(q.question===q.question_es?'Cuatro dibujos guardados':'Four saved drawings'):''
  if(opts.presentation==='rhythm-drawing'){const d=readDrawing(answer);return d.parts.length?`${d.parts.length} ${q.question===q.question_es?'trazos':'strokes'} · ${d.filled?'●':'○'}`:''}
  switch (q.question_type) {
    case 'multiple_choice':
      return ((opts.choices as Choice[]) ?? []).find((c) => c.id === answer)?.text ?? ''
    case 'audio_choice': {
      const choices = (opts.choices as AudioChoice[]) ?? []
      const i = choices.findIndex((c) => c.id === answer)
      return i < 0 ? '' : choices[i].text?.trim() || `Clip ${i + 1}`
    }
    case 'true_false':
    case 'text_answer':
    case 'audio':
      return typeof answer === 'string' ? answer : ''
    case 'fill_in_blank': {
      const given = (answer as Record<string, string>) ?? {}
      return ((opts.blanks as Blank[]) ?? []).map((b) => given[b.id] || DASH).join(', ')
    }
    case 'matching_pairs': {
      const given = (answer as Record<string, string>) ?? {}
      return ((opts.pairs as Pair[]) ?? []).map((p) => `${p.left} → ${given[p.id] || DASH}`).join(' · ')
    }
    case 'ordering_sequence': {
      const items = (opts.items as OrderItem[]) ?? []
      return ((answer as string[]) ?? []).map((id) => items.find((it) => it.id === id)?.text ?? '?').join(' → ')
    }
    default:
      return ''
  }
}

/** The full correct answer for the review list (grading's correctAnswerLabel only covers choice types). */
export function fullCorrectLabel(q: QuizQuestion): string {
  const opts = (q.options ?? {}) as Record<string, unknown>
  if(opts.presentation==='pitch-dictation'||String(opts.presentation).includes('drawing'))return correctAnswerLabel(q)
  switch (q.question_type) {
    case 'multiple_choice':
    case 'audio_choice':
      return correctAnswerLabel(q)
    case 'true_false':
    case 'text_answer':
    case 'audio':
      return q.correct_answer ?? ''
    case 'fill_in_blank':
      return ((opts.blanks as Blank[]) ?? []).map((b) => b.answer).join(', ')
    case 'matching_pairs':
      return ((opts.pairs as Pair[]) ?? []).map((p) => `${p.left} → ${p.right}`).join(' · ')
    case 'ordering_sequence':
      return [...(((opts.items as OrderItem[]) ?? []))].sort((a, b) => a.correctPosition - b.correctPosition).map((it) => it.text).join(' → ')
    default:
      return ''
  }
}

export function countCorrectPieces(q: QuizQuestion, answer: unknown): { correct: number; total: number } {
  const pieces = (((q.options ?? {}) as Record<string, unknown>).pieces as PlacementPiece[]) ?? []
  const placed = (answer as Record<string, PiecePlacement>) ?? {}
  return { correct: pieces.filter((p) => isPieceCorrect(p, placed[p.id])).length, total: pieces.length }
}
