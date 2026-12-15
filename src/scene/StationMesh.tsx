import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { latLonToVec } from './geo'
import type { Simulation } from './simulation'
import type { Station } from './stations'

const vertex = /* glsl */ `
  attribute float state; attribute float phase;
  uniform float size; uniform float time;
  varying float vState; varying float vPulse;
  void main() {
    vState = state;
    vPulse = 0.5 + 0.5 * sin(time * 2.0 + phase);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = size * (state > 1.5 ? 1.9 : 1.0) / -mv.z;
    gl_Position = projectionMatrix * mv;
  }`
// state: 0 under cloud, 1 clear, 2 linked
const fragment = /* glsl */ `
  varying float vState; varying float vPulse;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float core = 1.0 - smoothstep(0.16, 0.28, d);
    float glow = pow(max(1.0 - d, 0.0), 2.4);
    vec3 grey = vec3(0.34, 0.39, 0.47);
    vec3 clear = vec3(0.62, 0.86, 0.82);
    vec3 green = vec3(0.10, 1.0, 0.28);
    vec3 c = vState > 1.5 ? green : mix(grey, clear, vState);
    float a = vState > 1.5 ? core + glow * 0.9 : core * (0.45 + 0.5 * vState) + glow * vState * (0.12 + 0.28 * vPulse);
    gl_FragColor = vec4(c, a);
    #include <colorspace_fragment>
  }`

/** Short arcs between each station and its two closest neighbours. */
function meshGeometry(stations: Station[]) {
  const pts = stations.map((s) => latLonToVec(s.lat, s.lon))
  const seen = new Set<string>()
  const out: number[] = []
  pts.forEach((p, i) => {
    const near = pts.map((q, j) => [p.angleTo(q), j] as const).filter(([, j]) => j !== i).sort((a, b) => a[0] - b[0]).slice(0, 2)
    for (const [angle, j] of near) {
      const key = [i, j].sort((a, b) => a - b).join()
      if (seen.has(key) || angle > 0.5) continue
      seen.add(key)
      const steps = 14
      let prev: THREE.Vector3 | null = null
      for (let k = 0; k <= steps; k++) {
        const t = k / steps
        const v = p.clone().lerp(pts[j], t).normalize().multiplyScalar(1.011 + Math.sin(t * Math.PI) * angle * 0.09)
        if (prev) out.push(...prev.toArray(), ...v.toArray())
        prev = v
      }
    }
  })
  return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(out, 3))
}

export function StationMesh({ sim, scale }: { sim: Simulation; scale: number }) {
  const group = useRef<THREE.Group>(null)
  const dots = useRef<THREE.ShaderMaterial>(null)
  const ring = useRef<THREE.Mesh>(null)
  const ringStart = useRef({ linked: -1, at: 0 })

  const arcs = useMemo(() => meshGeometry(sim.stations), [sim])
  const points = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(sim.stations.flatMap((s) => latLonToVec(s.lat, s.lon, 1.012).toArray()), 3))
    g.setAttribute('state', new THREE.Float32BufferAttribute(sim.stations.map(() => 1), 1))
    g.setAttribute('phase', new THREE.Float32BufferAttribute(sim.stations.map((_, i) => i * 2.4), 1))
    return g
  }, [sim])
  const uniforms = useMemo(() => ({ size: { value: 1 }, time: { value: 0 } }), [])

  useFrame(({ gl, size }) => {
    group.current?.quaternion.copy(sim.earth)
    if (dots.current) {
      dots.current.uniforms.size.value = 0.115 * scale * size.height * gl.getPixelRatio()
      dots.current.uniforms.time.value = sim.time
    }

    const state = points.getAttribute('state') as THREE.BufferAttribute
    sim.stations.forEach((_, i) => {
      const goal = sim.blocked[i] ? 0 : 1
      const cur = Math.min(1, state.getX(i))
      state.setX(i, i === sim.linked && sim.beam > 0.3 ? 2 : cur + (goal - cur) * 0.08)
    })
    state.needsUpdate = true

    const mesh = ring.current
    if (!mesh) return
    if (ringStart.current.linked !== sim.linked) ringStart.current = { linked: sim.linked, at: sim.time }
    mesh.visible = sim.linked >= 0 && sim.beam > 0
    if (!mesh.visible) return
    const s = sim.stations[sim.linked]
    const p = latLonToVec(s.lat, s.lon, 1.012)
    const t = ((sim.time - ringStart.current.at) % 1.8) / 1.8
    mesh.position.copy(p)
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), p.normalize())
    mesh.scale.setScalar(0.012 + t * 0.06)
    ;(mesh.material as THREE.MeshBasicMaterial).opacity = (1 - t) * 0.85 * sim.beam
  })

  return (
    <group ref={group}>
      <lineSegments geometry={arcs} renderOrder={2}>
        <lineBasicMaterial color="#5f93d8" transparent opacity={0.26} depthWrite={false} />
      </lineSegments>
      <points geometry={points} renderOrder={3}>
        <shaderMaterial ref={dots} vertexShader={vertex} fragmentShader={fragment} uniforms={uniforms} transparent depthWrite={false} />
      </points>
      <mesh ref={ring} renderOrder={3}>
        <ringGeometry args={[0.88, 1, 48]} />
        <meshBasicMaterial color="#3cff6b" transparent depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
}
