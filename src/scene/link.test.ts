import { describe, expect, it } from 'vitest'
import { elevationDeg, pickBestStation, type Vec3 } from './link'

const at = (deg: number, r = 1): Vec3 => [r * Math.sin((deg * Math.PI) / 180), r * Math.cos((deg * Math.PI) / 180), 0]
const sat = at(0, 1.36)
const clear = [false, false, false]

describe('elevationDeg', () => {
  it('is 90 directly below the satellite and negative on the far side', () => {
    expect(elevationDeg(sat, at(0))).toBeCloseTo(90)
    expect(elevationDeg(sat, at(180))).toBeLessThan(0)
  })
})

describe('pickBestStation', () => {
  const stations = [at(12), at(3), at(-8)]

  it('picks the nearest clear station', () => {
    expect(pickBestStation(sat, stations, clear)).toBe(1)
  })
  it('skips stations under cloud', () => {
    expect(pickBestStation(sat, stations, [false, true, false])).toBe(2)
  })
  it('keeps the current link while it is usable', () => {
    expect(pickBestStation(sat, stations, clear, 0)).toBe(0)
  })
  it('hands over when cloud covers the current station', () => {
    expect(pickBestStation(sat, stations, [true, false, false], 0)).toBe(1)
  })
  it('hands over when the satellite sets', () => {
    expect(pickBestStation(sat, [at(60), at(3)], [false, false], 0)).toBe(1)
  })
  it('returns -1 when nothing is clear or in view', () => {
    expect(pickBestStation(sat, stations, [true, true, true])).toBe(-1)
    expect(pickBestStation(sat, [at(120)], [false])).toBe(-1)
  })
})
