import { gsap } from 'gsap'
import { useEffect, useRef } from 'react'
import { market } from '../content'
import { useReducedMotion } from '../lib/hooks'
import { Eyebrow } from './ui'

type Stat = (typeof market.stats)[number]
const format = (s: Stat, v: number) => `${s.prefix}${v.toFixed(s.decimals)}${s.suffix}`

function Counter({ stat }: { stat: Stat }) {
  const ref = useRef<HTMLSpanElement>(null)
  const reduced = useReducedMotion()
  useEffect(() => {
    const el = ref.current
    if (!el || reduced) return
    const n = { v: 0 }
    const tween = gsap.to(n, {
      v: stat.value, duration: 1.6, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      onUpdate: () => { el.textContent = format(stat, n.v) },
    })
    return () => { tween.scrollTrigger?.kill(); tween.kill(); el.textContent = format(stat, stat.value) }
  }, [stat, reduced])
  return (
    <>
      <span className="sr-only">{format(stat, stat.value)}</span>
      <span ref={ref} aria-hidden>{format(stat, stat.value)}</span>
    </>
  )
}

export function Market() {
  return (
    <section id="market" className="section border-t border-line">
      <div className="wrap">
        <Eyebrow index="06">{market.eyebrow}</Eyebrow>
        <h2 data-reveal className="h2">{market.title}</h2>
        <div className="mt-14 grid gap-10 md:mt-20 md:grid-cols-3 md:gap-8">
          {market.stats.map((s) => (
            <div key={s.label}>
              <p className="text-[clamp(3.200rem,7vw,5.800rem)] font-medium leading-none tracking-[-0.05em] tabular-nums"><Counter stat={s} /></p>
              <p className="mt-4 max-w-[26ch] text-mute">{s.label}</p>
            </div>
          ))}
        </div>
        <p className="mt-8 text-sm text-mute">{market.source}</p>
        <div className="mt-16 grid gap-10 border-t border-line pt-10 md:grid-cols-2 md:gap-16">
          {market.customers.map((c) => (
            <div data-reveal key={c.title}>
              <h3 className="text-2xl font-medium tracking-tight">{c.title}</h3>
              <p className="lead mt-3 max-w-[46ch]">{c.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
