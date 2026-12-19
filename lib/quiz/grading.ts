import {completeDictation,matchesDictation,readDictation,dictationLabel,questionPlan} from '@/lib/solfeo/pitch-dictation'
import {isConductingAnswer} from '@/lib/solfeo/conducting-assessment'
import type { QuizQuestion } from '@/types/modules'
import { timbalSoundKind } from './timbal-sounds'

export type Choice = { id: string; text: string }
export type Pair = { id: string; left: string; right: string; leftRhythm?: number; leftRest?: boolean; rightRhythm?: number }
export type Blank = { id: string; answer: string }
export type OrderItem = { id: string; text: string; correctPosition: number }
export type AudioChoice = { id: string; text?: string; audioUrl?: string }
// Piece placement geometry is in percentages of the background image so it
// scales responsively. `width` is the piece's display width; `area` is the
// hidden correct rectangle. A piece is correct when its CENTER lands in `area`.
export type PlacementArea = { x: number; y: number; width: number; height: number }
export type PlacementPiece = { id: string; label?: string; imageUrl: string; width: number; area: PlacementArea; ratio?: number; tolerance?: number }
export type PiecePlacement = { x: number; y: number }

export function norm(s: string): string {
  return s.toLowerCase().trim()
}

/** Stable shuffle seeded by a string so option order doesn't reshuffle on every render. */
export function shuffleStable<T>(arr: T[], seed: string): T[] {
  let h = 0
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    h = (h * 1103515245 + 12345) & 0x7fffffff
    const j = h % (i + 1)
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Whether a piece's center landed inside its (hidden) correct area. Boundary inclusive. */
export function isPieceCorrect(piece: PlacementPiece, placement: PiecePlacement | undefined): boolean {
  if (!placement) return false
  const { area } = piece
  const kind = timbalSoundKind(piece.label ?? '')
  if (kind === 'hand-bell' || kind === 'cha') {
    // Small neighboring bells need a center tolerance, not the padded
    // sprite rectangle: otherwise visibly displaced/swapped bells pass.
    const tolerance = Math.min(1.5, Math.max(0, piece.tolerance ?? 1.5))
    const dx = Math.abs(placement.x - (area.x + area.width / 2))
    const dy = Math.abs(placement.y - (area.y + area.height / 2))
    return dx <= Math.min(tolerance, area.width / 2) + 1e-9 &&
      dy <= Math.min(tolerance, area.height / 2) + 1e-9
  }
  return (
    placement.x >= area.x &&
    placement.x <= area.x + area.width &&
    placement.y >= area.y &&
    placement.y <= area.y + area.height
  )
}

/**
 * Grade a question to a score in [0, 1]. Boolean question types score exactly
 * 0 or 1; piece_placement earns fractional credit per correctly placed piece.
 */
export function gradeQuestionScore(q: QuizQuestion, answer: unknown): number {
  if (q.question_type === 'piece_placement') {
    const pieces = (((q.options ?? {}) as Record<string, unknown>).pieces as PlacementPiece[]) ?? []
    if (pieces.length === 0) return 0
    const placed = (answer as Record<string, PiecePlacement>) ?? {}
    const correct = pieces.filter((p) => isPieceCorrect(p, placed[p.id])).length
    return correct / pieces.length
  }
  return gradeQuestion(q, answer) ? 1 : 0
}

/** Grade a boolean-scored question against the student's answer. */
export function gradeQuestion(q: QuizQuestion, answer: unknown): boolean {
  const opts = (q.options ?? {}) as Record<string, unknown>
  if (opts.presentation === 'pitch-dictation') return completeDictation(answer,questionPlan(q)) && matchesDictation(readDictation(answer,questionPlan(q)).pitches,(q.correct_answer??'').split(' '))
  if(opts.presentation==='meter-drawing' && opts.mode==='conduct') return isConductingAnswer(answer,q.correct_answer??'')
  switch (q.question_type) {
    case 'multiple_choice':
    case 'audio_choice':
      return typeof answer === 'string' && !!q.correct_answer && answer === q.correct_answer
    case 'true_false':
      return typeof answer === 'string' && norm(answer) === norm(q.correct_answer ?? '')
    case 'text_answer':
    case 'audio':
      return typeof answer === 'string' && norm(answer) === norm(q.correct_answer ?? '')
    case 'fill_in_blank': {
      const blanks = (opts.blanks as Blank[]) ?? []
      const given = (answer as Record<string, string>) ?? {}
      return blanks.length > 0 && blanks.every((b) => norm(given[b.id] ?? '') === norm(b.answer))
    }
    case 'matching_pairs': {
      const pairs = (opts.pairs as Pair[]) ?? []
      const given = (answer as Record<string, string>) ?? {}
      return pairs.length > 0 && pairs.every((p) => norm(given[p.id] ?? '') === norm(p.right))
    }
    case 'ordering_sequence': {
      const items = (opts.items as OrderItem[]) ?? []
      const order = (answer as string[]) ?? []
      if (order.length !== items.length || items.length === 0) return false
      const byId = new Map(items.map((it) => [it.id, it]))
      return order.every((id, idx) => byId.get(id)?.correctPosition === idx)
    }
    default:
      return false
  }
}

/** Whether the student has provided enough of an answer to allow grading. */
export function hasAnswer(q: QuizQuestion, answer: unknown): boolean {
  if ((q.options as {presentation?:string})?.presentation === 'pitch-dictation') return completeDictation(answer,questionPlan(q))
  if (
    q.question_type === 'fill_in_blank' ||
    q.question_type === 'matching_pairs' ||
    q.question_type === 'piece_placement'
  ) {
    return !!answer && Object.keys(answer as object).length > 0
  }
  if (q.question_type === 'ordering_sequence') {
    if((q.options as {presentation?:string})?.presentation==='staff-spaces')return Array.isArray(answer)&&answer.length===4&&answer.every(Boolean)&&new Set(answer).size===4
    return true
  }
  return typeof answer === 'string' && answer.trim().length > 0
}

/** Friendly label for the correct answer, used on the results review. */
export function correctAnswerLabel(q: QuizQuestion): string {
  const opts = (q.options ?? {}) as Record<string, unknown>
  if (opts.presentation === 'pitch-dictation') return dictationLabel((q.correct_answer ?? '').split(' '), q.question === q.question_es)
  if(String(opts.presentation).startsWith('rhythm-drawing')||opts.presentation==='staff-drawing'||opts.presentation==='meter-drawing')return String(opts.answerLabel??'')
  if (q.question_type === 'multiple_choice') {
    const choices = (opts.choices as Choice[]) ?? []
    return choices.find((c) => c.id === q.correct_answer)?.text ?? q.correct_answer ?? ''
  }
  if (q.question_type === 'audio_choice') {
    const choices = (opts.choices as AudioChoice[]) ?? []
    const idx = choices.findIndex((c) => c.id === q.correct_answer)
    if (idx < 0) return q.correct_answer ?? ''
    return choices[idx].text?.trim() || `Clip ${idx + 1}`
  }
  // piece_placement answers are positional; there is no meaningful text label.
  return q.correct_answer ?? ''
}
