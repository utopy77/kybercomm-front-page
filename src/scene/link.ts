/**
 * Link scheduling. Pure functions with no three.js and no clock, so the
 * handover behaviour can be tested on its own.
 */
export type Vec3 = readonly [number, number, number]

/** A link is dropped once the satellite sinks below this elevation. */
export const MIN_ELEVATION_DEG = 22
/** A new link is only opened above this elevation, so links do not flap at the horizon. */
export const ACQUIRE_ELEVATION_DEG = 26

/** Elevation of the satellite seen from a station on a unit sphere, in degrees. */
export function elevationDeg(sat: Vec3, station: Vec3): number {
  const dx = sat[0] - station[0], dy = sat[1] - station[1], dz = sat[2] - station[2]
  const range = Math.hypot(dx, dy, dz)
  if (range === 0) return 90
  const sin = (dx * station[0] + dy * station[1] + dz * station[2]) / range
  return (Math.asin(Math.max(-1, Math.min(1, sin))) * 180) / Math.PI
}

/**
 * Index of the station that should hold the link, or -1 if none can.
 * The current station is kept while it is usable. Otherwise the clear station
 * with the highest elevation wins, which is also the nearest one.
 */
export function pickBestStation(
  sat: Vec3,
  stations: readonly Vec3[],
  cloudMask: readonly boolean[],
  current = -1,
): number {
  if (current >= 0 && !cloudMask[current] && elevationDeg(sat, stations[current]) >= MIN_ELEVATION_DEG) {
    return current
  }
  let best = -1
  let bestElevation = ACQUIRE_ELEVATION_DEG
  for (let i = 0; i < stations.length; i++) {
    if (cloudMask[i]) continue
    const e = elevationDeg(sat, stations[i])
    if (e >= bestElevation) { best = i; bestElevation = e }
  }
  return best
}
