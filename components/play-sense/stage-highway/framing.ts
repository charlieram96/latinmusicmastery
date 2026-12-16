import { MathUtils, type PerspectiveCamera } from 'three'
import { HIT_Z } from './model'

/**
 * Frame the board, not the entire pier. Raising the eye in a narrow pane
 * separates consecutive beats without moving a note or changing its speed.
 * Shift the lens vertically to keep the strike line at a stable screen height.
 */
export function frameRunway(camera: PerspectiveCamera, width: number, height: number,
  deckWidth: number, deckY: number, farZ: number, piano: boolean) {
  const aspect = width / height
  const length = HIT_Z - farZ
  const distance = piano ? 17 : 12.5
  const elevation = MathUtils.clamp(deckWidth * .8 / aspect, 5.35, 32)
  const pitch = Math.atan2(elevation, distance + 9)
  const depth = (offset: number) => (distance - offset) * Math.cos(pitch) + elevation * Math.sin(pitch)
  const lineDepth = depth(0)
  const nearDepth = depth(piano ? 3.8 : 2.1)
  const verticalSpan = elevation * length / (lineDepth * depth(-length))
  const field = Math.max(verticalSpan / MathUtils.clamp(.51 - .065 * aspect, .385, .45), (deckWidth + .85) / (nearDepth * aspect * .96))
  const lineY = piano ? .70 : .735
  const slope = (distance * Math.sin(pitch) - elevation * Math.cos(pitch)) / lineDepth
  camera.position.set(0, deckY + elevation, HIT_Z + distance)
  camera.rotation.set(-pitch, 0, 0)
  camera.fov = MathUtils.radToDeg(2 * Math.atan(field / 2))
  camera.setViewOffset(width, height, 0, (.5 - slope / field - lineY) * height, width, height)
  return {
    laneSpan: deckWidth / (depth(1.45) * aspect * field),
    gateY: lineY - verticalSpan / field,
  }
}
