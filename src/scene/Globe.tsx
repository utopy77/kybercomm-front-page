import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { CLOUD_HIGH, CLOUD_LOW, makeCloudTexture } from './clouds'
import { makeEarthTexture } from './earthTexture'
import type { Simulation } from './simulation'

const SUN = new THREE.Vector3(-0.35, 0.9, -0.1).normalize()

const surfaceVertex = /* glsl */ `
  varying vec2 vUv; varying vec3 vN; varying vec3 vView;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vN = normalize(mat3(modelMatrix) * normal);
    vView = normalize(cameraPosition - wp.xyz);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }`

const earthFragment = /* glsl */ `
  uniform sampler2D map; uniform vec3 sun;
  varying vec2 vUv; varying vec3 vN; varying vec3 vView;
  void main() {
    vec3 t = texture2D(map, vUv).rgb;
    vec3 n = normalize(vN);
    float day = smoothstep(-0.15, 1.0, dot(n, sun));
    float rim = 1.0 - max(dot(n, normalize(vView)), 0.0);
    vec3 ocean = mix(vec3(0.0016, 0.0035, 0.010), vec3(0.004, 0.018, 0.060), day);
    vec3 land  = mix(vec3(0.006, 0.014, 0.034), vec3(0.015, 0.042, 0.105), day);
    vec3 c = mix(ocean, land, t.r);
    c += vec3(0.030, 0.095, 0.270) * t.g * (0.5 + 0.6 * day);
    c += vec3(1.0, 0.46, 0.08) * pow(t.b, 1.5) * 0.62;
    c += vec3(0.13, 0.36, 0.86) * pow(rim, 3.6) * (0.10 + 0.65 * day);
    c += vec3(0.60, 0.82, 1.0) * pow(rim, 12.0) * (0.05 + 0.8 * day);
    gl_FragColor = vec4(c, 1.0);
    #include <colorspace_fragment>
  }`

const cloudFragment = /* glsl */ `
  uniform sampler2D map; uniform vec3 sun; uniform float low; uniform float high;
  varying vec2 vUv; varying vec3 vN; varying vec3 vView;
  void main() {
    float d = smoothstep(low, high, texture2D(map, vUv).r);
    vec3 n = normalize(vN);
    float day = smoothstep(-0.2, 1.0, dot(n, sun));
    float facing = max(dot(n, normalize(vView)), 0.0);
    vec3 c = mix(vec3(0.06, 0.09, 0.15), vec3(0.20, 0.28, 0.42), day);
    gl_FragColor = vec4(c, d * 0.62 * smoothstep(0.0, 0.35, facing));
    #include <colorspace_fragment>
  }`

// Measures how close each view ray passes to the surface, so the glow hugs the limb.
const airVertex = /* glsl */ `
  varying vec3 vPos; varying vec3 vCam;
  void main() {
    vPos = position;
    vCam = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`
const airFragment = /* glsl */ `
  uniform vec3 sun; uniform float outer;
  varying vec3 vPos; varying vec3 vCam;
  void main() {
    vec3 rd = normalize(vPos - vCam);
    vec3 nearest = vCam - rd * dot(vCam, rd);
    float h = max(length(nearest) - 1.0, 0.0);
    float lit = 0.14 + 0.86 * smoothstep(-0.55, 0.95, dot(normalize(nearest), sun));
    float edge = 1.0 - smoothstep(0.0, outer - 1.0, h);
    vec3 c = vec3(0.10, 0.30, 0.78) * exp(-h * 12.0) * 0.42 + vec3(0.55, 0.80, 1.0) * exp(-h * 70.0) * 0.55;
    gl_FragColor = vec4(c * lit * edge, 1.0);
    #include <colorspace_fragment>
  }`

const AIR_RADIUS = 1.3

export function Globe({ sim, detail }: { sim: Simulation; detail: 'high' | 'low' }) {
  const earth = useRef<THREE.Group>(null)
  const clouds = useRef<THREE.Mesh>(null)
  const earthMap = useMemo(() => makeEarthTexture(detail === 'high' ? 4096 : 2048), [detail])
  const cloudMap = useMemo(() => (sim.cloudsEnabled ? makeCloudTexture() : null), [sim])
  useEffect(() => () => { earthMap.dispose(); cloudMap?.dispose() }, [earthMap, cloudMap])

  const earthUniforms = useMemo(() => ({ map: { value: earthMap }, sun: { value: SUN } }), [earthMap])
  const cloudUniforms = useMemo(
    () => ({ map: { value: cloudMap }, sun: { value: SUN }, low: { value: CLOUD_LOW }, high: { value: CLOUD_HIGH } }),
    [cloudMap],
  )
  const airUniforms = useMemo(() => ({ sun: { value: SUN }, outer: { value: AIR_RADIUS } }), [])

  useFrame(() => {
    earth.current?.quaternion.copy(sim.earth)
    if (clouds.current) clouds.current.rotation.y = (sim.cloudDrift * Math.PI) / 180
  })

  const segments = detail === 'high' ? 128 : 72
  return (
    <>
      <group ref={earth}>
        <mesh>
          <sphereGeometry args={[1, segments, segments / 2]} />
          <shaderMaterial vertexShader={surfaceVertex} fragmentShader={earthFragment} uniforms={earthUniforms} />
        </mesh>
        {cloudMap && (
          <mesh ref={clouds} renderOrder={1}>
            <sphereGeometry args={[1.008, segments, segments / 2]} />
            <shaderMaterial vertexShader={surfaceVertex} fragmentShader={cloudFragment} uniforms={cloudUniforms} transparent depthWrite={false} />
          </mesh>
        )}
      </group>
      <mesh renderOrder={-1}>
        <sphereGeometry args={[AIR_RADIUS, 64, 32]} />
        <shaderMaterial vertexShader={airVertex} fragmentShader={airFragment} uniforms={airUniforms} transparent depthWrite={false} side={THREE.BackSide} blending={THREE.AdditiveBlending} />
      </mesh>
    </>
  )
}
