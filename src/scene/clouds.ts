import * as THREE from 'three'

/** One density field drives both the visible cloud shell and the link logic. */
const W = 768, H = 384
export const CLOUD_LOW = 0.5
export const CLOUD_HIGH = 0.72
/** A station counts as blocked above this density. */
export const CLOUD_BLOCK = 0.575

const hash = (x: number, y: number, z: number) => {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647 ^ 0x5bd1e995)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295
}
const fade = (t: number) => t * t * (3 - 2 * t)
const mix = (a: number, b: number, t: number) => a + (b - a) * t

function noise(x: number, y: number, z: number) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z)
  const u = fade(x - xi), v = fade(y - yi), w = fade(z - zi)
  const plane = (k: number) =>
    mix(
      mix(hash(xi, yi, zi + k), hash(xi + 1, yi, zi + k), u),
      mix(hash(xi, yi + 1, zi + k), hash(xi + 1, yi + 1, zi + k), u),
      v,
    )
  return mix(plane(0), plane(1), w)
}
function fbm(x: number, y: number, z: number, octaves: number) {
  let sum = 0, amp = 0.5, norm = 0
  for (let i = 0; i < octaves; i++) {
    sum += amp * noise(x, y, z); norm += amp
    amp *= 0.5; x = x * 2.03 + 11.3; y = y * 2.03 + 4.7; z = z * 2.03 + 7.9
  }
  return sum / norm
}

let field: Float32Array | null = null
function getField() {
  if (field) return field
  field = new Float32Array(W * H)
  for (let j = 0; j < H; j++) {
    const lat = ((j + 0.5) / H - 0.5) * Math.PI
    for (let i = 0; i < W; i++) {
      const lon = ((i + 0.5) / W - 0.5) * 2 * Math.PI
      const x = Math.cos(lat) * Math.cos(lon) * 6, y = Math.sin(lat) * 8.5, z = -Math.cos(lat) * Math.sin(lon) * 6
      const warp = fbm(x + 31, y + 17, z + 5, 2) * 1.8
      field[j * W + i] = fbm(x + warp + 40, y + warp * 0.6 + 40, z + 40, 5)
    }
  }
  return field
}

/** Density at a position, in degrees. `drift` is how far the shell has turned east. */
export function cloudDensity(lat: number, lon: number, drift: number) {
  const f = getField()
  const u = ((((lon - drift + 180) / 360) % 1) + 1) % 1
  const i = Math.min(W - 1, Math.floor(u * W))
  const j = Math.max(0, Math.min(H - 1, Math.floor(((lat + 90) / 180) * H)))
  return f[j * W + i]
}

export function makeCloudTexture() {
  const f = getField()
  const data = new Uint8Array(W * H * 4)
  for (let i = 0; i < f.length; i++) data[i * 4] = Math.max(0, Math.min(255, f[i] * 255))
  const tex = new THREE.DataTexture(data, W, H)
  tex.wrapS = THREE.RepeatWrapping
  tex.magFilter = tex.minFilter = THREE.LinearFilter
  tex.needsUpdate = true
  return tex
}
