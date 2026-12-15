import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { orbitPoint } from './geo'
import type { Simulation } from './simulation'

const orbitVertex = /* glsl */ `
  attribute float angle; varying float vAngle;
  void main() { vAngle = angle; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`
const orbitFragment = /* glsl */ `
  uniform float sat; varying float vAngle;
  void main() {
    float behind = mod(sat - vAngle, 6.2831853);
    float trail = exp(-behind * 4.5);
    float dash = step(0.5, fract(vAngle * 28.0));
    vec3 c = mix(vec3(0.36, 0.48, 0.66), vec3(0.45, 1.0, 0.62), trail);
    gl_FragColor = vec4(c, max(dash * 0.28, trail * 0.75));
    #include <colorspace_fragment>
  }`

function Orbit({ sim }: { sim: Simulation }) {
  const line = useMemo(() => {
    const n = 900
    const pos: number[] = [], ang: number[] = []
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2
      pos.push(...orbitPoint(a).toArray()); ang.push(a)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setAttribute('angle', new THREE.Float32BufferAttribute(ang, 1))
    const m = new THREE.ShaderMaterial({
      vertexShader: orbitVertex, fragmentShader: orbitFragment,
      uniforms: { sat: { value: 0 } }, transparent: true, depthWrite: false,
    })
    return new THREE.Line(g, m)
  }, [])
  useFrame(() => { (line.material as THREE.ShaderMaterial).uniforms.sat.value = sim.angle })
  return <primitive object={line} />
}

function Panel({ x }: { x: number }) {
  return (
    <group position={[x, 0, 0]}>
      <mesh>
        <boxGeometry args={[0.1, 0.003, 0.042]} />
        <meshStandardMaterial color="#16336b" emissive="#0d2350" emissiveIntensity={0.7} metalness={0.5} roughness={0.35} />
      </mesh>
      {[-0.034, 0, 0.034].map((dx) => (
        <mesh key={dx} position={[dx, 0, 0]}>
          <boxGeometry args={[0.0016, 0.0042, 0.043]} />
          <meshStandardMaterial color="#8fa6cc" />
        </mesh>
      ))}
    </group>
  )
}

export function Satellite({ sim }: { sim: Simulation }) {
  const body = useRef<THREE.Group>(null)
  const v = useMemo(() => ({ up: new THREE.Vector3(), ahead: new THREE.Vector3(), side: new THREE.Vector3(), m: new THREE.Matrix4() }), [])

  useFrame(() => {
    if (!body.current) return
    body.current.position.copy(sim.satellite)
    v.up.copy(sim.satellite).normalize()
    orbitPoint(sim.angle + 0.01, v.ahead).sub(sim.satellite).normalize()
    v.side.crossVectors(v.ahead, v.up).normalize()
    v.ahead.crossVectors(v.up, v.side)
    body.current.quaternion.setFromRotationMatrix(v.m.makeBasis(v.ahead, v.up, v.side))
  })

  return (
    <>
      <Orbit sim={sim} />
      <group ref={body} scale={0.85}>
        {/* Panels are pitched toward the light so they read at this size. */}
        <group rotation={[0.5, 0, 0]}>
          <Panel x={-0.083} />
          <Panel x={0.083} />
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.002, 0.002, 0.08, 6]} />
            <meshStandardMaterial color="#9aa7bd" />
          </mesh>
        </group>
        <mesh>
          <boxGeometry args={[0.042, 0.04, 0.042]} />
          <meshStandardMaterial color="#d5dbe6" metalness={0.35} roughness={0.45} />
        </mesh>
        <mesh position={[0, -0.026, 0]}>
          <cylinderGeometry args={[0.009, 0.014, 0.014, 16]} />
          <meshStandardMaterial color="#2b3446" emissive="#3cff6b" emissiveIntensity={0.5} />
        </mesh>
      </group>
    </>
  )
}
