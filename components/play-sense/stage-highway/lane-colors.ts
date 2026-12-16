import type { StageLane } from './model'
import type { StageTheme } from './themes'

/** Assign before sorting or filtering so a drum keeps its colour when moved or hidden. */
export function laneColors(lanes: readonly StageLane[], theme: StageTheme) {
  return new Map(lanes.map((lane, index) => [
    lane.id, theme.colors[lane.midi == null ? index % theme.colors.length : lane.black ? 1 : 0],
  ]))
}
