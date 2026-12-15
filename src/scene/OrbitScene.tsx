import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { Globe } from './Globe'
import { LaserBeam } from './LaserBeam'
import { Satellite } from './Satellite'
import { Simulation, type Telemetry } from './simulation'
import { StationMesh } from './StationMesh'
import { STATIONS } from './stations'

type Variant = 'hero' | 'closing'
interface Props { variant: Variant; reducedMotion: boolean; onTelemetry?: (t: Telemetry) => void; onReady?: () => void }

function Stars() {
  const ref = useRef<THREE.Points>(null)
  const geometry = useMemo(() => {
    let s = 42
    const rand = () => ((s = (s * 16807) % 2147483647) / 2147483647)
    const pos: number[] = [], col: number[] = []
    for (let i = 0; i < 900; i++) {
      pos.push((rand() - 0.5) * 46, (rand() - 0.5) * 26, -14 - rand() * 10)
      const b = 0.12 + Math.pow(rand(), 5) * 0.88
      col.push(b * 0.85, b * 0.92, b)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
    return g
  }, [])
  useFrame(({ pointer }) => {
    if (!ref.current) return
    ref.current.position.x += (-pointer.x * 0.25 - ref.current.position.x) * 0.03
    ref.current.position.y += (-pointer.y * 0.15 - ref.current.position.y) * 0.03
  })
  return (
    <points ref={ref} geometry={geometry}>
      <pointsMaterial size={1.5} sizeAttenuation={false} vertexColors transparent depthWrite={false} />
    </points>
  )
}

function layoutFor(variant: Variant, width: number, height: number) {
  if (variant === 'closing') {
    const scale = Math.min(0.62 * (height / 2), width * 0.32)
    return { scale, x: 0, y: -height * 0.02 }
  }
  // Wide screens put the globe to the right of the copy. Narrow ones put it underneath.
  if (width / height > 1) return { scale: height * 0.44, x: width * 0.23, y: -height * 0.34 }
  const scale = Math.max(width * 0.66, height * 0.24)
  return { scale, x: width * 0.12, y: -height * 0.5 + scale * 0.1 }
}

function World({ variant, sim, reducedMotion, low, onTelemetry, onReady }: Props & { sim: Simulation; low: boolean }) {
  const planet = useRef<THREE.Group>(null)
  const { viewport } = useThree()
  const layout = layoutFor(variant, viewport.width, viewport.height)
  const last = useRef({ key: '', at: -1 })

  useEffect(() => { onReady?.() }, [onReady])

  useFrame(({ pointer }, delta) => {
    if (!reducedMotion) sim.step(Math.min(delta, 0.05))
    const g = planet.current
    if (g) {
      const tilt = low || reducedMotion ? 0 : 0.07
      g.rotation.y += (pointer.x * tilt - g.rotation.y) * 0.04
      g.rotation.x += (-pointer.y * tilt * 0.6 - g.rotation.x) * 0.04
      const p = variant === 'hero' && !reducedMotion ? Math.min(1, window.scrollY / window.innerHeight) : 0
      g.position.set(layout.x, layout.y + p * viewport.height * 0.22, -p * 1.6)
      g.scale.setScalar(layout.scale)
    }
    if (onTelemetry) {
      const t = sim.telemetry()
      const key = t.status + t.node
      if (key !== last.current.key || sim.time - last.current.at > 0.25) {
        last.current = { key, at: sim.time }
        onTelemetry(t)
      }
    }
  })

  return (
    <>
      <color attach="background" args={['#05070d']} />
      <ambientLight intensity={0.9} />
      <directionalLight position={[-3, 5, 4]} intensity={2.6} />
      <Stars />
      <group ref={planet} position={[layout.x, layout.y, 0]} scale={layout.scale}>
        <Globe sim={sim} detail={low ? 'low' : 'high'} />
        <StationMesh sim={sim} scale={layout.scale} />
        <Satellite sim={sim} />
        <LaserBeam sim={sim} />
      </group>
    </>
  )
}

export default function OrbitScene(props: Props) {
  const wrap = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(true)
  const low = useMemo(() => window.innerWidth < 768, [])
  const sim = useMemo(() => new Simulation(low ? STATIONS.filter((_, i) => i % 2 === 0) : STATIONS, !low), [low])

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting))
    if (wrap.current) io.observe(wrap.current)
    return () => io.disconnect()
  }, [])

  return (
    <div ref={wrap} className="absolute inset-0">
      <Canvas
        dpr={[1, low ? 1.75 : 2]}
        camera={{ fov: 26, position: [0, 0, 7], near: 0.1, far: 60 }}
        gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
        frameloop={props.reducedMotion ? 'demand' : visible ? 'always' : 'never'}
        eventSource={document.documentElement}
        eventPrefix="client"
        style={{ pointerEvents: 'none' }}
        flat
      >
        <World {...props} sim={sim} low={low} />
      </Canvas>
    </div>
  )
}
