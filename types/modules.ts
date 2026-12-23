// ============================================
// New Course Hierarchy Types
// Course -> Sections (Modules) -> Classes -> Class Items
// ============================================

export type ClassItemType = 'VIDEO' | 'QUIZ' | 'EXERCISE' | 'JAM_SESSION'

/** Per-quiz presentation settings stored in class_items.quiz_settings (jsonb). */
export type QuizMode = 'focus' | 'sheet'
export interface QuizSettings {
  mode: QuizMode
}

export type QuestionType =
  | 'multiple_choice'
  | 'text_answer'
  | 'audio'
  | 'audio_choice'
  | 'piece_placement'
  | 'matching_pairs'
  | 'fill_in_blank'
  | 'ordering_sequence'
  | 'true_false'

export interface CourseSection {
  id: string
  course_id: string
  title: string
  description: string | null
  title_es: string | null
  description_es: string | null
  order_index: number
  created_at: string | null
  updated_at: string | null
  classes?: ClassRecord[]
}

export interface ClassRecord {
  id: string
  section_id: string
  title: string
  description: string | null
  title_es: string | null
  description_es: string | null
  order_index: number
  is_free: boolean | null
  created_at: string | null
  updated_at: string | null
  items?: ClassItem[]
}

export interface ClassItem {
  id: string
  class_id: string
  item_type: string
  title: string
  description: string | null
  title_es: string | null
  description_es: string | null
  order_index: number
  rich_content: Record<string, unknown> | null
  quiz_settings?: QuizSettings | Record<string, unknown> | null

  // VIDEO fields
  video_url: string | null
  video_duration_seconds: number | null
  soundslice_embed_url: string | null
  // WebVTT subtitle tracks, up to MAX_SUBTITLE_TRACKS of { lang, src }. Every
  // language is kept so the player can offer them all; not a localize _es
  // overlay pair — never add this to ITEM_FIELDS.
  subtitles: { lang: string; src: string }[]

  // QUIZ/EXERCISE fields
  question: string | null
  question_type: string | null
  options: QuestionOptions | null
  correct_answer: string | null
  explanation: string | null

  // JAM_SESSION fields
  audio_url: string | null
  bpm: number | null
  key_signature: string | null

  created_at: string | null
  updated_at: string | null
}

// A quiz/exercise is a CONTAINER for a series of questions (quiz_questions table).
export interface QuizQuestion {
  id: string
  class_item_id: string
  order_index: number
  question: string
  question_type: QuestionType
  options: QuestionOptions | null
  correct_answer: string | null
  explanation: string | null
  question_es: string | null
  explanation_es: string | null
  // Spanish overlay for `options`: mirrors its lists by entry id but carries
  // only translated strings (see lib/quiz/options-es.ts and
  // mergeLocalizedOptions in lib/i18n/localize.ts), so it is a loose record,
  // not a full QuestionOptions.
  options_es: Record<string, unknown> | null
  // Primary media (per-option/per-piece media lives inside `options`):
  // audio_choice → prompt clip; piece_placement → background image.
  audio_url: string | null
  image_url: string | null
  created_at: string | null
  updated_at: string | null
}

export interface ClassItemProgress {
  id: string
  user_id: string
  class_item_id: string
  completed: boolean | null
  completed_at: string | null
  last_position_seconds: number | null
  created_at: string | null
  updated_at: string | null
}

// Options structures for different question types
export interface MultipleChoiceOptions {
  choices: { id: string; text: string }[]
}

export interface MatchingPairsOptions {
  pairs: { id: string; left: string; right: string; leftRhythm?: number; leftRest?: boolean; rightRhythm?: number }[]
}

export interface FillInBlankOptions {
  text: string // Text with {{blank}} placeholders
  blanks: { id: string; answer: string }[]
}

export interface OrderingSequenceOptions {
  presentation?: 'staff-spaces'
  items: { id: string; text: string; correctPosition: number }[]
}

// Audio question: student listens to `QuizQuestion.audio_url`, then picks a
// choice. Choices are text OR playable clips depending on `optionMode`.
export interface AudioChoiceOptions {
  /** A neutral-syllable prompt synthesized from the shared local sound bank. */
  earPitch?: string
  earCue?: import('@/lib/solfeo/ear-training').EarCue
  optionMode: 'text' | 'audio'
  choices: { id: string; text?: string; audioUrl?: string }[]
}

// Piece placement: the background is a COMPOSITION (a color plus positioned
// image layers), students drag pieces anywhere over it, and a piece is correct
// when its center lands inside its hidden `area`. All geometry is in percent
// of the composition; `aspect` is width/height (null = derive from the first
// layer at runtime, for rows migrated from the single image_url era).
export interface PiecePlacementOptions {
  background?: {
    color: string
    aspect: number | null
    layers: { id: string; imageUrl: string; x: number; y: number; width: number; height: number; ratio?: number }[]
  }
  pieces: {
    id: string
    label?: string
    imageUrl: string
    width: number
    area: { x: number; y: number; width: number; height: number }
  }[]
}

export type QuestionOptions =
  | {presentation:'pitch-dictation';plan:import('@/lib/solfeo/dictation-course').DictationPlan}
  | import('@/components/class-viewer/lesson-viewer/quiz/staff-note-input').StaffNoteOptions
  | import('@/lib/solfeo/meter-workshop').MeterDrawingOptions
  | {presentation:'staff-drawing';answerLabel:string}
  | import('@/lib/solfeo/rhythm-drawing').RhythmDrawingOptions
  | import('@/lib/solfeo/rhythm-drawing').RhythmDrawingGridOptions
  | MultipleChoiceOptions
  | MatchingPairsOptions
  | FillInBlankOptions
  | OrderingSequenceOptions
  | AudioChoiceOptions
  | PiecePlacementOptions
  | { answer: boolean } // for true_false
  | null

// Legacy type alias for backward compatibility during migration
export type ModuleType = 'VIDEO' | 'QUIZ' | 'EXERCISE'
export interface CourseModule {
  id: string
  course_id: string
  module_type: ModuleType
  title: string
  description: string | null
  order_index: number
  video_url: string | null
  video_duration_seconds: number | null
  soundslice_embed_url: string | null
  question: string | null
  question_type: QuestionType | null
  options: QuestionOptions | null
  correct_answer: string | null
  explanation: string | null
  is_free: boolean
  created_at: string
  updated_at: string
}
