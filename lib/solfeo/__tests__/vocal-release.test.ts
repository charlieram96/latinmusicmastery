import { expect, it } from 'vitest'
import manifest from '@/lib/release/manifest.json'
import recordings from '../aurielle-recordings.json'
import { assessmentVoice, vocalUrl } from '../vocal-playback'

it('publishes both voices for each musical phrase under the course domain', () => {
  const files: Record<string, {sha: string; bucket: string; key: string}> = manifest.files
  const problems = recordings.keys.filter(key => {
    const female = files['public' + vocalUrl(key, 'aurielle')]
    const male = files['public' + vocalUrl(key, 'liam')?.split('?')[0]]
    if (!male?.key.includes('/2026-12-12-liam-grave/')) return true
    return female?.bucket !== 'play-sense-audio' || male?.bucket !== 'play-sense-audio' || female.sha === male.sha
  })
  expect(problems).toEqual([])
})

it('uses the same assessment score for both choices, including illustrated questions', () => {
  for (const [src, key] of Object.entries(recordings.quiz)) {
    for (const singer of ['aurielle', 'liam'] as const) {
      expect(assessmentVoice(src, singer)).toBe('/local-course-assets/solfeo/' + singer + '/' + key + '.mp3' + (singer === 'liam' ? '?v=grave1' : ''))
    }
  }
})
