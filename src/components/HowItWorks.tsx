import { useRef, useState } from 'react'
import { steps } from '../content'
import { useDesktop, useReducedMotion, useScrollProgress } from '../lib/hooks'
import { Eyebrow } from './ui'

const NODES = [90, 200, 310, 420]

/** `step` 0: satellite arrives. 1: a clear node is chosen. 2: data flows to the customer. */
function Diagram({ step }: { step: number }) {
  const on = 'transition-opacity duration-500'
  return (
    <svg viewBox="0 0 520 420" aria-hidden className="w-full">
      <path d="M0 120 Q260 10 520 120" fill="none" stroke="#98a2b5" strokeOpacity=".4" strokeDasharray="4 7" />
      <g className={`${on} ${step >= 1 ? 'opacity-100' : 'opacity-0'}`}>
        {NODES.filter((_, i) => i !== 2).map((x) => <path key={x} d={`M300 70 L${x} 286`} stroke="#98a2b5" strokeOpacity=".28" strokeDasharray="2 6" />)}
      </g>
      <g className={`${on} ${step >= 1 ? 'opacity-100' : 'opacity-0'}`}>
        <path d="M300 70 L310 286" stroke="#3cff6b" strokeWidth="9" strokeOpacity=".16" />
        <path d="M300 70 L310 286" stroke="#3cff6b" strokeWidth="2" />
      </g>
      {[[84, 214], [196, 200], [428, 210]].map(([x, y]) => (
        <g key={x} fill="#34435f" className={`${on} ${step >= 1 ? 'opacity-100' : 'opacity-35'}`}>
          <rect x={x - 46} y={y} width="92" height="26" rx="13" /><circle cx={x - 12} cy={y} r="20" /><circle cx={x + 16} cy={y + 3} r="15" />
        </g>
      ))}
      <g transform="translate(300 62) rotate(6)">
        <rect x="-10" y="-10" width="20" height="20" rx="2" fill="#e8ecf2" />
        {[-52, 16].map((x) => <rect key={x} x={x} y="-7" width="36" height="14" fill="#1c3a75" stroke="#7fa2e0" strokeWidth="1" />)}
      </g>
      {NODES.map((x, i) => {
        const chosen = i === 2 && step >= 1
        return (
          <g key={x} stroke={chosen ? '#3cff6b' : '#98a2b5'} strokeWidth="1.500" fill="#05070d" className="transition-colors">
            <path d={`M${x - 15} 292 a15 15 0 0 1 30 0 z`} /><rect x={x - 15} y="292" width="30" height="12" />
          </g>
        )
      })}
      <path d="M40 304H480" stroke="#98a2b5" strokeOpacity=".35" />
      <g className={`${on} ${step >= 2 ? 'opacity-100' : 'opacity-0'}`}>
        <path d="M310 304 V350 H260 V366" fill="none" stroke="#3cff6b" strokeWidth="2" />
        <rect x="186" y="366" width="148" height="40" rx="8" fill="#0a1120" stroke="#3cff6b" />
        <text x="260" y="391" textAnchor="middle" fill="#e8ecf2" fontFamily="Geist Variable, sans-serif" fontSize="15">Your servers</text>
      </g>
    </svg>
  )
}

export function HowItWorks() {
  const ref = useRef<HTMLDivElement>(null)
  const pinned = useDesktop() && !useReducedMotion()
  const [step, setStep] = useState(0)
  useScrollProgress(ref, (p) => setStep(Math.min(2, Math.floor(p * 3))), 'top top', 'bottom bottom', pinned)

  return (
    <section id="how" className="border-t border-line">
      <div ref={ref} className={pinned ? 'h-[270vh]' : ''}>
        <div className={pinned ? 'sticky top-0 flex h-svh items-center pt-16' : 'py-24'}>
          <div className="wrap grid items-center gap-10 md:grid-cols-2 lg:gap-20">
            <div>
              <Eyebrow index="04">{steps.eyebrow}</Eyebrow>
              <h2 data-reveal className="h2 !text-[clamp(2rem,3.600vw,3.100rem)]">{steps.title}</h2>
              <ol className="mt-10">
                {steps.items.map((s, i) => {
                  const lit = !pinned || i === step
                  return (
                    <li key={s.title} className="relative border-l border-line py-4 pl-7">
                      <span aria-hidden className={`absolute -left-px top-0 h-full w-px origin-top bg-laser transition-transform duration-500 ${!pinned || i <= step ? '' : 'scale-y-0'}`} />
                      <h3 className={`text-xl font-medium tracking-tight transition-colors duration-300 ${lit ? 'text-ink' : 'text-mute'}`}>{s.title}</h3>
                      <p className={`mt-1.5 leading-relaxed transition-colors duration-300 ${lit ? 'text-mute' : 'text-mute/75'}`}>{s.body}</p>
                    </li>
                  )
                })}
              </ol>
            </div>
            <Diagram step={pinned ? step : 2} />
          </div>
        </div>
      </div>
    </section>
  )
}
