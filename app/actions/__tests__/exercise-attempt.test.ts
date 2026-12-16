import { beforeEach, expect, it, vi } from 'vitest'
import { submitExerciseAttempt } from '../progress'

const { getUser, lookup, insert, refresh } = vi.hoisted(() => ({
  getUser: vi.fn(), lookup: vi.fn(), insert: vi.fn(), refresh: vi.fn(),
}))
vi.mock('next/cache', () => ({ revalidatePath: refresh }))
vi.mock('@/lib/supabase/server', () => ({
  createClient: async () => ({
    auth: { getUser },
    from: (table: string) => {
      if (table === 'exercise_attempts') return { insert }
      if (table !== 'exercises') throw Error('unexpected table')
      return { select: () => ({ eq: (column: string, id: string) => ({ single: () => lookup(column, id) }) }) }
    },
  }),
}))

beforeEach(() => {
  vi.resetAllMocks()
  getUser.mockResolvedValue({ data: { user: { id: 'student' } } })
  lookup.mockResolvedValue({ data: { correct_answer: 'Sol' } })
  insert.mockResolvedValue({ error: null })
})

it('grades the saved question and records the signed-in user', async () => {
  await expect(submitExerciseAttempt('test', '  SOL ')).resolves.toEqual({ correct: true, correctAnswer: 'Sol' })
  expect(lookup).toHaveBeenCalledWith('id', 'test')
  expect(insert).toHaveBeenCalledWith({ exercise_id: 'test', user_id: 'student', user_answer: 'SOL', is_correct: true })
  expect(refresh).toHaveBeenCalledWith('/exercises/test')
})

it('records an incorrect answer as a real attempt', async () => {
  expect(await submitExerciseAttempt('test', 'La')).toMatchObject({ correct: false })
  expect(insert).toHaveBeenCalledWith(expect.objectContaining({ is_correct: false }))
})

it('does not write for invalid input, a signed-out student, or a missing exercise', async () => {
  expect(await submitExerciseAttempt('test', ' ')).toEqual({ error: 'invalid-answer' })
  getUser.mockResolvedValueOnce({ data: { user: null } })
  expect(await submitExerciseAttempt('test', 'A')).toEqual({ error: 'unauthenticated' })
  lookup.mockResolvedValueOnce({ data: null })
  expect(await submitExerciseAttempt('test', 'A')).toEqual({ error: 'unavailable' })
  expect(insert).not.toHaveBeenCalled()
})

it('does not show a saved grade after a write failure', async () => {
  insert.mockResolvedValue({ error: { message: 'offline' } })
  expect(await submitExerciseAttempt('test', 'A')).toEqual({ error: 'save-failed' })
  expect(refresh).not.toHaveBeenCalled()
})
