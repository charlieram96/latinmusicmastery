import { localDay } from './learning-progress'

const idleLimit = 90_000
const interval = 15_000

/** Count foreground time up to the last input + 90s. A sleeping computer cannot earn hours. */
export function observeFocus(save: (day: string, ms: number) => void) {
  const active = () => document.visibilityState === 'visible' && document.hasFocus()
  let start = active() ? Date.now() : null
  let lastInput = start ?? 0
  function flush() {
    if (start === null) return
    const now = Date.now()
    const end = Math.min(now, lastInput + idleLimit)
    if (end > start && now - start < interval * 3) {
      const midnight = new Date(end).setHours(0, 0, 0, 0)
      if (start < midnight) save(localDay(start), midnight - start)
      if (end > midnight) save(localDay(end), end - Math.max(midnight, start))
    }
    start = now
  }
  function pause() { flush(); start = null }
  function interact() {
    if (!active()) return
    const now = Date.now()
    if (start === null) start = now
    else if (now - lastInput > idleLimit) flush()
    lastInput = now
  }
  function visibility() { if (active()) interact(); else pause() }
  function playback(event: Event) {
    if (event.target instanceof HTMLMediaElement && !event.target.paused && !event.target.ended) interact()
  }
  const inputs = ['focus', 'pageshow', 'pointerdown', 'keydown', 'wheel', 'touchmove']
  for (const input of inputs) window.addEventListener(input, interact, { passive: true, capture: true })
  document.addEventListener('timeupdate', playback, true)
  document.addEventListener('visibilitychange', visibility)
  window.addEventListener('blur', pause)
  window.addEventListener('pagehide', pause)
  const timer = window.setInterval(() => { if (active()) flush(); else pause() }, interval)
  return () => {
    clearInterval(timer)
    for (const input of inputs) window.removeEventListener(input, interact, true)
    document.removeEventListener('timeupdate', playback, true)
    document.removeEventListener('visibilitychange', visibility)
    window.removeEventListener('blur', pause)
    window.removeEventListener('pagehide', pause)
    pause()
  }
}
