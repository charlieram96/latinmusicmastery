import { expect, it, vi } from 'vitest'
import manifest from '@/lib/release/manifest.json'
import recordings from '../aurielle-recordings.json'
import { assessmentVoice, loadPerformance, vocalUrl } from '../vocal-playback'

it.each(['aurielle', 'liam'] as const)('keeps the decoded %s performance intact at its recorded tempo', async singer => {
  const [key, seconds] = recordings.cues.G4
  const url = vocalUrl(String(key), singer)!
  const decoded = {duration: Number(seconds), getChannelData: vi.fn()}
  const ctx = {sampleRate: 48000, decodeAudioData: async () => decoded} as unknown as AudioContext
  vi.stubGlobal('fetch', vi.fn(async () => new Response(new ArrayBuffer(8))))
  try {
    expect(await loadPerformance(ctx, url, decoded.duration, 1)).toBe(decoded)
    expect(decoded.getChannelData).not.toHaveBeenCalled()
  } finally {
    vi.unstubAllGlobals()
  }
})

it('publishes both voices for each musical phrase under the course domain', () => {
  const files: Record<string, {sha: string; bucket: string; key: string}> = manifest.files
  const problems = recordings.keys.filter(key => {
    const female = files['public' + vocalUrl(key, 'aurielle')]
    const male = files['public' + vocalUrl(key, 'liam')?.split('?')[0]]
    if (!male?.key.includes('/2026-12-12-liam-grave/')) return true
    return !['play-sense-audio', 'course-release-media'].includes(female?.bucket) || !['play-sense-audio', 'course-release-media'].includes(male?.bucket) || female.sha === male.sha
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
