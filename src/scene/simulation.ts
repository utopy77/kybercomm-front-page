import * as THREE from 'three'
import { CLOUD_BLOCK, cloudDensity } from './clouds'
import { earthOrientation, latLonToVec, orbitPoint } from './geo'
import { elevationDeg, pickBestStation, type Vec3 } from './link'
import type { Station } from './stations'

export const ORBIT_SECONDS = 52
const CLOUD_DEG_PER_SECOND = 0.55
const FADE_SECONDS = 0.3

export type LinkStatus = 'locked' | 'rerouting' | 'searching'
export interface Telemetry { status: LinkStatus; node: string; elevation: number }

/** Mutable state shared by the scene objects and advanced once per frame. */
export class Simulation {
  time = 0
  angle = 0
  readonly satellite = new THREE.Vector3()
  readonly earth = new THREE.Quaternion()
  cloudDrift = 0
  /** Station the beam is drawn to, or -1. */
  linked = -1
  /** Beam opacity, 0 to 1. */
  beam = 0
  readonly blocked: boolean[]
  readonly world: Vec3[]
  private target = -1
  private readonly local: THREE.Vector3[]
  private readonly tmp = new THREE.Vector3()

  constructor(readonly stations: Station[], readonly cloudsEnabled = true) {
    this.local = stations.map((s) => latLonToVec(s.lat, s.lon))
    this.blocked = stations.map(() => false)
    this.world = stations.map(() => [0, 0, 0] as const)
    this.step(0)
    this.linked = this.target
    this.beam = this.target >= 0 ? 1 : 0
  }

  step(dt: number) {
    this.time += dt
    this.angle = -0.42 + (this.time / ORBIT_SECONDS) * Math.PI * 2
    orbitPoint(this.angle, this.satellite)
    // The globe sways instead of spinning, so Europe stays in view.
    earthOrientation(this.earth, 13 + Math.sin(this.time * 0.045) * 9, 11)
    this.cloudDrift = this.time * CLOUD_DEG_PER_SECOND

    this.stations.forEach((s, i) => {
      const v = this.tmp.copy(this.local[i]).applyQuaternion(this.earth)
      this.world[i] = [v.x, v.y, v.z]
      this.blocked[i] = this.cloudsEnabled && cloudDensity(s.lat, s.lon, this.cloudDrift) > CLOUD_BLOCK
    })

    const sat: Vec3 = [this.satellite.x, this.satellite.y, this.satellite.z]
    this.target = pickBestStation(sat, this.world, this.blocked, this.target)

    // Fade out on the old station, then come up on the new one.
    if (this.linked !== this.target) {
      this.beam = Math.max(0, this.beam - dt / (FADE_SECONDS / 2))
      if (this.beam === 0) this.linked = this.target
    } else if (this.linked >= 0) {
      this.beam = Math.min(1, this.beam + dt / (FADE_SECONDS / 2))
    }
  }

  telemetry(): Telemetry {
    const i = this.target
    if (i < 0) return { status: 'searching', node: '', elevation: 0 }
    const sat: Vec3 = [this.satellite.x, this.satellite.y, this.satellite.z]
    return {
      status: this.linked === i && this.beam === 1 ? 'locked' : 'rerouting',
      node: this.stations[i].id,
      elevation: Math.round(elevationDeg(sat, this.world[i])),
    }
  }
}
