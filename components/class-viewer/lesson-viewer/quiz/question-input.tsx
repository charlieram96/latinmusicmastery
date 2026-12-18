'use client'

import { useTranslation } from '@/components/language-provider'
import { readComposition, readPieces } from '@/lib/quiz/composition'
import type { PiecePlacement } from '@/lib/quiz/grading'
import { ChoiceTiles, TrueFalseTiles } from './choice-tiles'
import { FillBlankInput } from './fill-blank-input'
import type { QuestionInputProps } from './input-props'
import { MatchingInput } from './matching-input'
import { StaffSpacesInput } from './staff-spaces-input'
import { OrderingInput } from './ordering-input'
import { PiecePlacementInput } from './piece-placement-input'
import {RhythmDrawingInput,RhythmDrawingGridInput} from './rhythm-drawing-input'
import {MeterDrawingInput} from './meter-drawing-input'
import {StaffDrawingInput} from './staff-drawing-input'
import {StaffNoteInput} from './staff-note-input'
import {AccidentalPlacementInput} from './accidental-placement-input'
import {SymbolTraceInput} from './symbol-trace-input'
import { ShortAnswerInput } from './short-answer-input'

export function QuestionInput(props: QuestionInputProps) {
  const { t } = useTranslation()
  const { question: q, answer, isGraded, onChange } = props
  if((q.options as {presentation?:string})?.presentation==='rhythm-drawing-grid')return <RhythmDrawingGridInput key={q.id} {...props}/>
  if((q.options as {presentation?:string})?.presentation==='rhythm-drawing')return <RhythmDrawingInput key={q.id} {...props}/>
  if((q.options as {presentation?:string})?.presentation==='staff-drawing')return <StaffDrawingInput key={q.id} {...props}/>
  if((q.options as {presentation?:string})?.presentation==='meter-drawing')return <MeterDrawingInput key={q.id} {...props}/>
  const presentation=(q.options as {presentation?:string})?.presentation
  if(presentation==='staff-note-drawing'||presentation==='pitch-dictation')return <StaffNoteInput key={q.id} {...props}/>
  if((q.options as {presentation?:string})?.presentation==='accidental-placement')return <AccidentalPlacementInput key={q.id} {...props}/>
  if((q.options as {presentation?:string})?.presentation==='symbol-trace')return <SymbolTraceInput key={q.id} {...props}/>
  switch (q.question_type) {
    case 'multiple_choice':
    case 'audio_choice':
      return <ChoiceTiles {...props} />
    case 'true_false':
      return <TrueFalseTiles {...props} />
    case 'text_answer':
    case 'audio':
      return <ShortAnswerInput {...props} />
    case 'fill_in_blank':
      return <FillBlankInput {...props} />
    case 'matching_pairs':
      return <MatchingInput {...props} />
    case 'ordering_sequence':
      return (q.options as {presentation?:string})?.presentation==='staff-spaces'?<StaffSpacesInput {...props}/>:<OrderingInput {...props} />
    case 'piece_placement':
      return (
        <PiecePlacementInput
          background={readComposition(q.options, q.image_url)}
          pieces={readPieces(q.options)}
          placement={((answer as Record<string, PiecePlacement>) ?? {})}
          isGraded={isGraded}
          onChange={(v) => onChange(v)}
        />
      )
    default:
      return <p className="text-sm text-muted-foreground">{t('dashboard.classViewer.quiz.unsupportedType', { type: q.question_type })}</p>
  }
}
