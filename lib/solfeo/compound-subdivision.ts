/** Number of beats alone cannot distinguish 2/4 from 6/8. Check the written
 * meter and the actual grouping of the recorded beat track. */
export function hasTernaryBeats(meter?: string, beatsPerBar?: number) {
  const [units, denominator] = (meter ?? '').split('/').map(Number)
  return units >= 6 && units % 3 === 0 && [4, 8, 16, 32].includes(denominator)
    && (beatsPerBar === undefined ? denominator !== 4 : beatsPerBar === units / 3)
}

/** Keep the primary beat and its accent intact. The extra clicks are audio
 * only, so they cannot advance the conductor, count-in or note highlighting. */
export function pulseClicks(start: number, seconds: number, subdivide = false) {
  return subdivide
    ? [start, start + seconds / 3, start + seconds * 2 / 3]
    : [start]
}

export const SUBDIVISION_PEAK = .035
