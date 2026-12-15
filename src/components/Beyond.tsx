import { beyond } from '../content'
import { useCanvas, useReducedMotion, type Draw } from '../lib/hooks'
import { Eyebrow } from './ui'

const drawMoonLink: Draw = (ctx, w, h, t) => {
  for (let i = 0; i < 110; i++) {
    const a = Math.sin(i * 12.99) * 43758.5, b = Math.sin(i * 78.23) * 12543.1
    ctx.fillStyle = `rgba(205,218,240,${0.1 + (i % 9) * 0.06})`
    ctx.fillRect((a - Math.floor(a)) * w, (b - Math.floor(b)) * h, 1.2, 1.2)
  }
  const unit = Math.min(w, h * 1.6)
  const mx = w * 0.79, my = h * 0.27, mr = unit * 0.075
  const R = unit * 0.95, ex = w * 0.24, ey = h * 0.72 + R

  const air = ctx.createRadialGradient(ex, ey, R, ex, ey, R * 1.13)
  air.addColorStop(0, 'rgba(70,130,235,.55)'); air.addColorStop(0.25, 'rgba(50,100,210,.2)'); air.addColorStop(1, 'rgba(40,80,180,0)')
  ctx.fillStyle = air
  ctx.beginPath(); ctx.arc(ex, ey, R * 1.13, 0, 6.3); ctx.fill()
  const body = ctx.createRadialGradient(ex, ey - R * 0.2, R * 0.3, ex, ey, R)
  body.addColorStop(0, '#060c19'); body.addColorStop(1, '#12264c')
  ctx.fillStyle = body
  ctx.beginPath(); ctx.arc(ex, ey, R, 0, 6.3); ctx.fill()

  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.095 + 0.06
    const x = ex + Math.cos(a) * R, y = ey + Math.sin(a) * R
    // One node at a time leaves the array to serve a satellite, then comes back.
    const away = Math.floor(t / 3) % 7 === i && t % 3 > 0.6 && t % 3 < 2.6
    if (away) {
      ctx.strokeStyle = 'rgba(60,255,107,.75)'; ctx.lineWidth = 1.4
      const sx = x - unit * 0.05, sy = y - h * 0.27
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(sx, sy); ctx.stroke()
      ctx.fillStyle = '#e8ecf2'; ctx.fillRect(sx - 3, sy - 3, 6, 6)
      ctx.fillStyle = '#5f8ad4'; ctx.fillRect(sx - 13, sy - 2, 8, 4); ctx.fillRect(sx + 5, sy - 2, 8, 4)
    } else {
      const g = ctx.createLinearGradient(x, y, mx, my)
      g.addColorStop(0, 'rgba(60,255,107,.7)'); g.addColorStop(1, 'rgba(60,255,107,.14)')
      ctx.strokeStyle = g; ctx.lineWidth = 1
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(mx, my); ctx.stroke()
      const q = (t * 0.35 + i * 0.02) % 1
      ctx.fillStyle = '#c9ffd6'
      ctx.beginPath(); ctx.arc(mx + (x - mx) * q, my + (y - my) * q, 1.5, 0, 6.3); ctx.fill()
    }
    ctx.fillStyle = '#3cff6b'
    ctx.beginPath(); ctx.arc(x, y, 3, 0, 6.3); ctx.fill()
  }

  const moon = ctx.createRadialGradient(mx - mr * 0.4, my - mr * 0.5, mr * 0.1, mx, my, mr * 1.1)
  moon.addColorStop(0, '#d3d9e4'); moon.addColorStop(0.55, '#7f899c'); moon.addColorStop(1, '#1d2433')
  ctx.fillStyle = moon
  ctx.beginPath(); ctx.arc(mx, my, mr, 0, 6.3); ctx.fill()
  ctx.fillStyle = 'rgba(40,48,66,.28)'
  for (const [dx, dy, r] of [[-0.3, -0.15, 0.24], [0.25, 0.1, 0.18], [-0.05, 0.45, 0.14], [0.15, -0.5, 0.12], [-0.55, 0.3, 0.1]]) {
    ctx.beginPath(); ctx.arc(mx + dx * mr, my + dy * mr, r * mr, 0, 6.3); ctx.fill()
  }
}

export function Beyond() {
  const canvas = useCanvas(drawMoonLink, useReducedMotion(), 4.5)
  return (
    <section id="beyond" className="relative overflow-hidden border-t border-line">
      <div className="wrap relative pt-24 md:pt-36">
        <Eyebrow index="07">{beyond.eyebrow}</Eyebrow>
        <div className="grid gap-8 lg:grid-cols-[6fr_6fr] lg:gap-16">
          <h2 data-reveal className="h2">{beyond.title}</h2>
          <p data-reveal className="lead">{beyond.body}</p>
        </div>
      </div>
      <canvas ref={canvas} aria-hidden className="mt-6 block h-[380px] w-full md:h-[560px]" />
    </section>
  )
}
