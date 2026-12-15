import * as THREE from 'three'

const RAD = Math.PI / 180

/** Matches the UV layout of THREE.SphereGeometry. */
export function latLonToVec(lat: number, lon: number, r = 1) {
  const p = lat * RAD, l = lon * RAD
  return new THREE.Vector3(r * Math.cos(p) * Math.cos(l), r * Math.sin(p), -r * Math.cos(p) * Math.sin(l))
}

/** Rotation that brings `lon` to face the camera, then tips the globe by `tilt` degrees. */
export function earthOrientation(out: THREE.Quaternion, lon: number, tilt: number) {
  const spin = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), (-90 - lon) * RAD)
  return out.setFromAxisAngle(new THREE.Vector3(1, 0, 0), tilt * RAD).multiply(spin)
}

export const ORBIT_RADIUS = 1.42
const ELEV = 56 * RAD
const ROLL = -12 * RAD
const front = new THREE.Vector3(0, Math.sin(ELEV), Math.cos(ELEV))
const side = new THREE.Vector3(1, 0, 0).applyAxisAngle(front, ROLL)

/** Orbit position. Angle 0 is the point closest to the camera. */
export function orbitPoint(angle: number, out = new THREE.Vector3(), r = ORBIT_RADIUS) {
  return out.copy(front).multiplyScalar(Math.cos(angle) * r).addScaledVector(side, Math.sin(angle) * r)
}
