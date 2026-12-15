import { Component, lazy, Suspense, useRef, useState, type ReactNode } from 'react'
import { useNear, useReducedMotion } from '../lib/hooks'
import type { Telemetry } from '../scene/simulation'

const OrbitScene = lazy(() => import('../scene/OrbitScene'))

/** If WebGL is unavailable the poster underneath stays visible. */
class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? null : this.props.children }
}

export function Scene({ variant, onTelemetry }: { variant: 'hero' | 'closing'; onTelemetry?: (t: Telemetry) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const near = useNear(ref)
  const reduced = useReducedMotion()
  const [ready, setReady] = useState(false)
  return (
    <div ref={ref} aria-hidden className="absolute inset-0 overflow-hidden">
      {variant === 'hero' && <div className={`planet-poster absolute inset-0 transition-opacity duration-1000 ${ready ? 'opacity-0' : ''}`} />}
      <div className={`absolute inset-0 transition-opacity duration-1000 ${ready ? '' : 'opacity-0'}`}>
        <Boundary>
          <Suspense fallback={null}>
            {near && <OrbitScene variant={variant} reducedMotion={reduced} onTelemetry={onTelemetry} onReady={() => setReady(true)} />}
          </Suspense>
        </Boundary>
      </div>
    </div>
  )
}
