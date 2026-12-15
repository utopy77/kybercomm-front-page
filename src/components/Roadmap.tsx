import { useRef } from 'react'
import { roadmap } from '../content'
import { useReducedMotion, useScrollProgress } from '../lib/hooks'
import { Eyebrow } from './ui'

export function Roadmap() {
  const ref = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  useScrollProgress(ref, (p) => ref.current?.style.setProperty('--p', String(p)), 'top 80%', 'bottom 55%', !reduced)
  return (
    <section id="roadmap" className="section border-t border-line">
      <div className="wrap">
        <Eyebrow index="08">{roadmap.eyebrow}</Eyebrow>
        <h2 data-reveal className="h2 max-w-[16ch]">{roadmap.title}</h2>
        <div ref={ref} className="relative mt-16 md:mt-24" style={{ '--p': reduced ? 1 : 0 } as React.CSSProperties}>
          <div aria-hidden className="absolute bottom-0 left-[5px] top-0 w-px bg-white/15 md:bottom-auto md:left-0 md:right-0 md:top-[5px] md:h-px md:w-auto">
            <div className="size-full origin-top bg-laser [transform:scaleY(var(--p))] md:origin-left md:[transform:scaleX(var(--p))]" />
          </div>
          <ol className="grid gap-12 md:grid-cols-4 md:gap-8">
            {roadmap.items.map((s) => (
              <li key={s.title} className="relative pl-9 md:pl-0 md:pt-10">
                <span aria-hidden className="absolute left-0 top-1.5 size-[11px] rounded-full border-2 border-laser bg-void md:top-0" />
                <p className="font-mono text-sm text-mute">{s.when}</p>
                <h3 className="mt-1 text-2xl font-medium tracking-tight">{s.title}</h3>
                <ul className="mt-4 space-y-1.5 text-mute">{s.body.map((b) => <li key={b}>{b}</li>)}</ul>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
