import { problem } from '../content'
import { useCanvas, useReducedMotion, type Draw } from '../lib/hooks'
import { Eyebrow } from './ui'

const COUNT = 64
const frac = (n: number) => n - Math.floor(n)

/** Image tiles drift toward a narrow gap. Roughly one in ten gets through. */
const drawFunnel: Draw = (ctx, w, h, time) => {
  const gate = w * 0.64, mid = h / 2, gap = h * 0.055
  const wall = (side: 1 | -1) => {
    ctx.beginPath()
    ctx.moveTo(w * 0.3, mid + side * h * 0.4)
    ctx.bezierCurveTo(w * 0.5, mid + side * h * 0.4, w * 0.52, mid + side * gap, gate, mid + side * gap)
    ctx.lineTo(w, mid + side * gap)
    ctx.stroke()
  }
  ctx.strokeStyle = 'rgba(152,162,181,.4)'
  ctx.lineWidth = 1
  wall(1); wall(-1)

  for (let i = 0; i < COUNT; i++) {
    const cycle = time * 0.075 + i / COUNT
    const p = frac(cycle)
    const lap = Math.floor(cycle)
    const passes = (i + lap * 3) % 10 === 0
    const lane = (frac(Math.sin((i + 1) * 91.7 + lap * 13.1) * 4375.5) - 0.5) * 2
    const size = Math.max(9, Math.min(15, w * 0.026))
    let x: number, y: number, a: number
    if (passes) {
      x = p * (w + 20) - 10
      const squeeze = Math.min(1, Math.max(0, (x - w * 0.28) / (gate - w * 0.28)))
      const s = squeeze * squeeze * (3 - 2 * squeeze)
      y = mid + lane * h * 0.36 * (1 - s)
      a = 1
    } else {
      // Rejected tiles stall against the wall, sink and fade.
      const q = Math.min(1, p / 0.6)
      x = q * (w * (0.5 - Math.abs(lane) * 0.1) + 10) - 10
      y = mid + lane * h * 0.36 * (1 - 0.35 * q * q) + Math.max(0, p - 0.6) * h * 0.5
      a = p < 0.5 ? 0.75 : Math.max(0, 0.75 - (p - 0.5) * 2.4)
    }
    if (a <= 0) continue
    ctx.globalAlpha = a
    ctx.fillStyle = passes ? '#e8ecf2' : '#2a3d63'
    ctx.fillRect(x - size / 2, y - size / 2, size, size)
    ctx.fillStyle = passes ? '#7d8ba6' : '#49639a'
    ctx.beginPath()
    ctx.moveTo(x - size / 2, y + size / 2)
    ctx.lineTo(x - size * 0.1, y - size * 0.05)
    ctx.lineTo(x + size * 0.12, y + size * 0.2)
    ctx.lineTo(x + size / 2, y - size * 0.15)
    ctx.lineTo(x + size / 2, y + size / 2)
    ctx.fill()
  }
  ctx.globalAlpha = 1
}

export function Problem() {
  const canvas = useCanvas(drawFunnel, useReducedMotion())
  return (
    <section id="problem" className="section">
      <div className="wrap">
        <Eyebrow index="01">{problem.eyebrow}</Eyebrow>
        <h2 data-reveal className="h2 max-w-[15ch]">{problem.title}</h2>
        <div className="mt-12 grid items-center gap-12 md:mt-16 lg:grid-cols-[5fr_7fr] lg:gap-16">
          <div className="space-y-5">
            {problem.body.map((p) => <p data-reveal key={p} className="lead">{p}</p>)}
          </div>
          <figure data-reveal aria-hidden>
            <canvas ref={canvas} className="h-[240px] w-full md:h-[320px]" />
            <figcaption className="label mt-3 flex justify-between text-[10px] text-mute sm:text-[11px]">
              <span>{problem.visual.captured}</span><span>{problem.visual.radio}</span><span>{problem.visual.received}</span>
            </figcaption>
          </figure>
        </div>
        <div className="mt-16 grid gap-10 border-t border-line pt-10 md:mt-24 md:grid-cols-3">
          {problem.points.map((p) => (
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
