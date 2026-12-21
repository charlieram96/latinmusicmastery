import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'

type Question = {
  audio_url?: string
  image_url?: string
  question: string
  question_es: string
  options_es?: { choices?: { id: string; text: string }[] }
  correct_answer: string
  explanation_es: string
}

it('asks listeners to locate the mismatch without identifying its type or position', () => {
  const bank: Record<string, Question[]> = JSON.parse(readFileSync('local-artifacts/solfeo-course/questions.json', 'utf8'))
  const comparisons = Object.values(bank).flat().filter(q =>
    q.audio_url && q.image_url && q.options_es?.choices?.every(choice => /^Compás \d+$/.test(choice.text))
  )
  expect(comparisons.length).toBeGreaterThanOrEqual(2)
  for (const q of comparisons) {
    expect(q.question_es).toMatch(/en qué compás/i)
    expect(q.question_es).not.toMatch(/altura|ritmo|corchea|silencio|compás \d|nota|figura/i)
    expect(q.question).toMatch(/which measure/i)
    expect(q.question).not.toMatch(/pitch|rhythm|eighth|rest|measure \d|note/i)
    const answer = q.options_es?.choices?.find(c => c.id === q.correct_answer)
    expect(answer).toBeDefined()
    expect(q.explanation_es.toLowerCase()).toContain(answer!.text.toLowerCase())
  }
})
