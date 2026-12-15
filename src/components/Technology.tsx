import { asset, config } from '../config'
import { technology } from '../content'
import { useCanvas, useReducedMotion, type Draw } from '../lib/hooks'
import { Eyebrow } from './ui'

/** Stylised tracking camera view: the stars drift while the target stays centred. */
const drawTracking: Draw = (ctx, w, h, t) => {
  const cx = w / 2, cy = h / 2
  for (let i = 0; i < 90; i++) {
    const a = Math.sin(i * 127.1) * 43758.5, b = Math.sin(i * 311.7) * 24634.6
    const x = (((a - Math.floor(a)) * w - t * 26) % w + w) % w, y = (((b - Math.floor(b)) * h + t * 9) % h + h) % h
    ctx.strokeStyle = `rgba(200,214,240,${0.15 + (i % 7) * 0.08})`
    ctx.lineWidth = 1 + (i % 3) * 0.4
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 9, y - 3); ctx.stroke()
  }
  const dx = cx + Math.sin(t * 2.3) * 2.5 + Math.sin(t * 5.1) * 1.2, dy = cy + Math.cos(t * 1.9) * 2.5
  const g = ctx.createRadialGradient(dx, dy, 0, dx, dy, 26)
  g.addColorStop(0, '#fff'); g.addColorStop(0.16, 'rgba(225,240,255,.85)'); g.addColorStop(1, 'rgba(120,160,230,0)')
  ctx.fillStyle = g
  ctx.fillRect(dx - 26, dy - 26, 52, 52)
  ctx.strokeStyle = '#3cff6b'; ctx.lineWidth = 1.5
  const s = 44, c = 13
  for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    ctx.beginPath(); ctx.moveTo(cx + sx * s, cy + sy * (s - c)); ctx.lineTo(cx + sx * s, cy + sy * s); ctx.lineTo(cx + sx * (s - c), cy + sy * s); ctx.stroke()
  }
  ctx.strokeStyle = 'rgba(152,162,181,.3)'; ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(0, cy); ctx.lineTo(cx - 70, cy); ctx.moveTo(cx + 70, cy); ctx.lineTo(w, cy)
  ctx.moveTo(cx, 0); ctx.lineTo(cx, cy - 70); ctx.moveTo(cx, cy + 70); ctx.lineTo(cx, h)
  ctx.stroke()
}

function TrackingIllustration() {
  const canvas = useCanvas(drawTracking, useReducedMotion())
  return (
    <>
      <canvas ref={canvas} aria-hidden className="size-full" />
      <p className="label absolute bottom-4 left-5 text-mute">{technology.illustration}</p>
    </>
  )
}

export function Technology() {
  const reduced = useReducedMotion()
  return (
    <section id="technology" className="section border-t border-line">
      <div className="wrap">
        <Eyebrow index="05">{technology.eyebrow}</Eyebrow>
        <div className="grid gap-8 lg:grid-cols-[5fr_7fr] lg:gap-16">
          <h2 data-reveal className="h2">{technology.title}</h2>
          <p data-reveal className="lead lg:pt-2">{technology.body}</p>
        </div>
        <div className="mt-12 grid gap-10 md:mt-16 lg:grid-cols-[7fr_5fr] lg:gap-16">
          <div data-reveal className="relative aspect-video overflow-hidden rounded-2xl border border-line bg-[#03050a]">
            {config.trackingVideo
              ? <video src={asset(config.trackingVideo)} className="size-full object-cover" autoPlay={!reduced} controls={reduced} muted loop playsInline preload="metadata" aria-label="KyberComm prototype tracking a satellite" />
              : <TrackingIllustration />}
          </div>
          <div className="flex flex-col justify-between gap-8">
            <dl data-reveal className="font-mono text-sm">
              {technology.specs.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-6 border-b border-line py-3 first:pt-0">
                  <dt className="text-mute">{k}</dt><dd className="text-right">{v}</dd>
                </div>
              ))}
            </dl>
            <p data-reveal className="leading-relaxed"><span className="text-laser">{technology.nextLabel}:</span> {technology.next}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
