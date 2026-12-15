import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { Simulation } from './simulation'

const vertex = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`
const fragment = /* glsl */ `
  uniform float time; uniform float alpha; uniform float len;
  varying vec2 vUv;
  void main() {
    float x = abs(vUv.x - 0.5) * 2.0;
    float core = exp(-x * x * 420.0);
    float glow = exp(-x * x * 16.0) * (1.0 - smoothstep(0.7, 1.0, x));
    // Pulses run from the satellite (uv.y = 1) down to the ground.
    float p = fract(vUv.y * len * 5.0 + time * 1.5);
    float pulse = smoothstep(0.72, 0.98, p) * (1.0 - smoothstep(0.98, 1.0, p));
    vec3 green = vec3(0.030, 0.90, 0.065);
    vec3 c = green * (core * 0.85 + glow * (0.10 + 0.30 * pulse)) + vec3(0.35, 0.6, 0.4) * core * pulse;
    gl_FragColor = vec4(c * alpha, 1.0);
    #include <colorspace_fragment>
  }`

/** A flat strip that always turns to face the camera. */
export function LaserBeam({ sim }: { sim: Simulation }) {
  const mesh = useRef<THREE.Mesh>(null)
  const uniforms = useMemo(() => ({ time: { value: 0 }, alpha: { value: 0 }, len: { value: 1 } }), [])
  const v = useMemo(() => ({
    ground: new THREE.Vector3(), axis: new THREE.Vector3(), side: new THREE.Vector3(),
    face: new THREE.Vector3(), cam: new THREE.Vector3(), m: new THREE.Matrix4(),
  }), [])

  useFrame(({ camera }) => {
    const m = mesh.current
    if (!m) return
    m.visible = sim.linked >= 0 && sim.beam > 0.01
    if (!m.visible || !m.parent) return
    v.ground.set(...sim.world[sim.linked]).multiplyScalar(1.004)
    v.axis.copy(sim.satellite).multiplyScalar(0.976).sub(v.ground)
    const length = v.axis.length()
    v.axis.divideScalar(length)
    m.position.copy(v.ground).addScaledVector(v.axis, length / 2)
    v.cam.copy(camera.position)
    m.parent.worldToLocal(v.cam).sub(m.position)
    v.side.crossVectors(v.axis, v.cam).normalize()
    v.face.crossVectors(v.side, v.axis)
    m.quaternion.setFromRotationMatrix(v.m.makeBasis(v.side, v.axis, v.face))
    m.scale.set(0.075, length, 1)
    // React Three Fiber copies the uniforms object, so update the material's own.
    const u = (m.material as THREE.ShaderMaterial).uniforms
    u.time.value = sim.time
    u.alpha.value = sim.beam
    u.len.value = length
  })

  return (
    <mesh ref={mesh} renderOrder={4}>
      <planeGeometry />
      <shaderMaterial vertexShader={vertex} fragmentShader={fragment} uniforms={uniforms} transparent depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} />
    </mesh>
  )
}
