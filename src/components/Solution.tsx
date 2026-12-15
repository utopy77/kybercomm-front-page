import { geoConicConformal, geoContains, type GeoProjection } from 'd3-geo'
import { useRef, useState } from 'react'
import { feature } from 'topojson-client'
import type { GeometryCollection, Topology } from 'topojson-specification'
import land110 from 'world-atlas/land-110m.json'
import { solution } from '../content'
import { useCanvas, useReducedMotion, type Draw } from '../lib/hooks'
import { STATIONS } from '../scene/stations'
import { Eyebrow } from './ui'

type Mode = 'mesh' | 'single'
const NODES = STATIONS.filter((s) => s.id.startsWith('EU'))
const BIG = { lat: 45.5, lon: 9.2 }

const topo = land110 as unknown as Topology<{ land: GeometryCollection }>
const land = feature(topo, topo.objects.land)
let dots: [number, number][] | null = null
/** Grid of land points over Europe, worked out once. */
const landDots = () => {
  if (dots) return dots
  dots = []
  for (let lat = 33; lat <= 68; lat += 0.95) {
    const step = 0.95 / Math.cos((lat * Math.PI) / 180)
    for (let lon = -13; lon <= 36; lon += step) if (geoContains(land, [lon, lat])) dots.push([lon, lat])
  }
  return dots
}

// Cloud banks in fractions of the map: start offset, height, radius and speed.
const CLOUDS = [
  [0.1, 0.62, 0.15, 0.036], [0.62, 0.66, 0.13, 0.036], [0.36, 0.3, 0.15, 0.03],
  [0.88, 0.36, 0.14, 0.03], [0.3, 0.86, 0.11, 0.042], [0.78, 0.9, 0.1, 0.042],
] as const
const PUFFS = [[0, 0, 1], [-0.8, 0.16, 0.7], [0.8, 0.12, 0.75], [0.3, -0.36, 0.65], [-0.36, -0.28, 0.6]] as const

interface Circle { x: number; y: number; r: number }
const cloudCircles = (w: number, h: number, t: number): Circle[] =>
  CLOUDS.flatMap(([x0, y0, r, v]) => {
    const R = r * Math.min(h, w) * 0.9
    const span = w + R * 4
    const cx = (((x0 + t * v) * span) % span) - R * 2
    const cy = y0 * h + Math.sin(t * 0.2 + x0 * 20) * h * 0.02
    return PUFFS.map(([dx, dy, s]) => ({ x: cx + dx * R, y: cy + dy * R, r: R * s }))
  })

function useMap(mode: Mode, setMeter: (m: { pct: number; up: boolean }) => void, reduced: boolean) {
  const cache = useRef<{ w: number; h: number; proj: GeoProjection; dots: [number, number][] } | null>(null)
  const st = useRef({ mode, link: -1, up: 0, total: 0, shown: 0, beam: 0 })
  if (st.current.mode !== mode) st.current = { mode, link: -1, up: 0, total: 0, shown: 0, beam: 0 }

  const draw: Draw = (ctx, w, h, t, dt) => {
    if (w < 2 || h < 2) return
    if (!cache.current || cache.current.w !== w || cache.current.h !== h) {
      const proj = geoConicConformal().rotate([-11, 0]).center([0, 50.5]).parallels([40, 60])
      proj.fitExtent([[w * 0.02, h * 0.03], [w * 0.98, h * 0.97]], { type: 'MultiPoint', coordinates: [[-10, 36], [30, 36], [-10, 62], [30, 62], [11, 34.5]] })
      cache.current = { w, h, proj, dots: landDots().map((d) => proj(d) as [number, number]) }
    }
    const { proj, dots: pts } = cache.current

    ctx.fillStyle = '#2b4470'
    const r = Math.max(1.1, Math.min(w, h) / 330)
    for (const [x, y] of pts) { ctx.beginPath(); ctx.arc(x, y, r, 0, 6.3); ctx.fill() }

    const nodes = (mode === 'mesh' ? NODES : [BIG]).map((s) => proj([s.lon, s.lat]) as [number, number])
    const circles = cloudCircles(w, h, t)
    const covered = nodes.map(([x, y]) => circles.some((c) => Math.hypot(c.x - x, c.y - y) < c.r * 0.74))

    // Ground track: left to right, at a slightly different height each time.
    const pass = t / 11, k = Math.floor(pass), p = pass - k
    const sx = p * w, sy = h * (0.3 + 0.14 * Math.sin(k * 2.1)) + (p - 0.5) * h * 0.26

    const s = st.current
    let best = -1, bestD = Infinity
    nodes.forEach(([x, y], i) => {
      const d = Math.hypot(x - sx, y - sy)
      if (!covered[i] && d < bestD) { best = i; bestD = d }
    })
    const held = s.link >= 0 && !covered[s.link] ? Math.hypot(nodes[s.link][0] - sx, nodes[s.link][1] - sy) : Infinity
    if (best !== s.link && (held === Infinity || bestD < held * 0.55)) { s.link = best; s.beam = 0 }
    s.beam = Math.min(1, s.beam + (dt || 1) * 6)

    if (mode === 'mesh') {
      ctx.strokeStyle = 'rgba(95,147,216,.24)'
      ctx.lineWidth = 1
      nodes.forEach(([x, y], i) => {
        nodes.map(([a, b], j) => [Math.hypot(a - x, b - y), j]).sort((a, b) => a[0] - b[0]).slice(1, 3).forEach(([, j]) => {
          if (j > i) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(nodes[j][0], nodes[j][1]); ctx.stroke() }
        })
      })
    }

    for (const c of circles) {
      const g = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, c.r)
      g.addColorStop(0, 'rgba(134,154,190,.36)')
      g.addColorStop(0.6, 'rgba(134,154,190,.2)')
      g.addColorStop(1, 'rgba(134,154,190,0)')
      ctx.fillStyle = g
      ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, 6.3); ctx.fill()
    }

    const size = mode === 'mesh' ? 3.2 : 8
    nodes.forEach(([x, y], i) => {
      const on = i === s.link
      ctx.fillStyle = on ? '#3cff6b' : covered[i] ? '#5b6579' : '#c9dcf5'
      ctx.beginPath(); ctx.arc(x, y, on ? size * 1.35 : size, 0, 6.3); ctx.fill()
      if (on) {
        const q = (t * 0.7) % 1
        ctx.strokeStyle = `rgba(60,255,107,${(1 - q) * 0.8})`
        ctx.beginPath(); ctx.arc(x, y, size * 1.5 + q * 18, 0, 6.3); ctx.stroke()
      }
    })

    ctx.setLineDash([4, 7])
    ctx.strokeStyle = 'rgba(152,162,181,.45)'
    ctx.beginPath(); ctx.moveTo(0, sy - p * h * 0.26); ctx.lineTo(w, sy + (1 - p) * h * 0.26); ctx.stroke()
    ctx.setLineDash([])

    if (s.link >= 0) {
      const [x, y] = nodes[s.link]
      ctx.save()
      ctx.globalAlpha = s.beam
      ctx.shadowColor = '#3cff6b'; ctx.shadowBlur = 14
      ctx.strokeStyle = '#3cff6b'; ctx.lineWidth = 1.8
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(x, y); ctx.stroke()
      ctx.restore()
    }
    ctx.save()
    ctx.translate(sx, sy); ctx.rotate(Math.atan2(h * 0.26, w))
    ctx.fillStyle = '#e8ecf2'; ctx.fillRect(-4.5, -4.5, 9, 9)
    ctx.fillStyle = '#5f8ad4'; ctx.fillRect(-20, -3.5, 13, 7); ctx.fillRect(7, -3.5, 13, 7)
    ctx.restore()

    // Running average since the mode was picked, with older samples slowly forgotten.
    if (dt > 0) {
      const keep = Math.exp(-dt / 25)
      s.total = s.total * keep + dt
      s.up = s.up * keep + (s.link >= 0 ? dt : 0)
      s.shown += dt
      if (s.shown > 0.2) { s.shown = 0; setMeter({ pct: Math.round((s.up / s.total) * 100), up: s.link >= 0 }) }
    }
  }
  return useCanvas(draw, reduced, 6)
}

export function Solution() {
  const reduced = useReducedMotion()
  const [mode, setMode] = useState<Mode>('mesh')
  const [meter, setMeter] = useState({ pct: 100, up: true })
  const canvas = useMap(mode, setMeter, reduced)
  const pick = (m: Mode) => { setMode(m); setMeter({ pct: 100, up: true }) }

  return (
    <section id="solution" className="section">
      <div className="wrap">
        <Eyebrow index="03">{solution.eyebrow}</Eyebrow>
        <div className="grid gap-8 lg:grid-cols-[7fr_5fr] lg:items-end lg:gap-16">
          <h2 data-reveal className="h2">{solution.title}</h2>
          <p data-reveal className="lead">{solution.body}</p>
        </div>

        <div data-reveal className="mt-12 overflow-hidden rounded-2xl border border-line bg-deep md:mt-16">
          <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-b border-line p-4 md:px-6">
            <div role="group" aria-label="Network type" className="flex rounded-full border border-line p-1">
              {(['single', 'mesh'] as const).map((m) => (
                <button key={m} type="button" aria-pressed={mode === m} onClick={() => pick(m)} className={`min-h-10 cursor-pointer rounded-full px-4 text-sm font-medium transition-colors ${mode === m ? 'bg-ink text-void' : 'text-mute hover:text-ink'}`}>
                  {solution[m]}
                </button>
              ))}
            </div>
            {!reduced && (
              <div className="flex min-w-[260px] flex-1 items-center gap-4 sm:max-w-[380px]">
                <span className="label whitespace-nowrap text-mute">{solution.meter}</span>
                <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/10">
                  <div className={`h-full origin-left transition-transform duration-300 ${meter.up ? 'bg-laser' : 'bg-amber'}`} style={{ transform: `scaleX(${meter.pct / 100})` }} />
                </div>
                <span className="w-[4ch] text-right font-mono text-sm tabular-nums">{meter.pct}%</span>
              </div>
            )}
          </div>
          <canvas ref={canvas} role="img" aria-label="Map of Europe. A single station loses its link whenever a cloud passes over it. A mesh of stations keeps the link by switching to a node under clear sky." className="block h-[380px] w-full md:h-[600px]" />
          <p className="border-t border-line px-4 py-3 text-sm text-mute md:px-6">{solution.note}</p>
        </div>

        <div className="mt-14 grid gap-10 md:grid-cols-3">
          {solution.pillars.map((p) => (
            <div data-reveal key={p.title}>
              <h3 className="h3">{p.title}</h3>
              <p className="mt-2 leading-relaxed text-mute">{p.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
