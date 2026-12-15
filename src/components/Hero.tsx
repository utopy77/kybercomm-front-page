import { useCallback, useState } from 'react'
import { hero } from '../content'
import type { Telemetry } from '../scene/simulation'
import { Scene } from './Scene'

function Hud({ t }: { t: Telemetry | null }) {
  const status = !t || t.status === 'searching' ? 'Acquiring' : t.status === 'rerouting' ? `Rerouting → ${t.node}` : 'Link locked'
  const locked = t?.status === 'locked'
  return (
    <div aria-hidden className="label wrap absolute inset-x-0 bottom-0 flex items-end justify-between gap-6 pb-6 text-[10px] text-mute sm:text-[11px]">
      <p className="hidden items-center gap-2.5 lg:flex">
        <span className="size-1.5 rounded-full bg-laser" />LEO optical downlink simulation · 1550 nm · C-band
      </p>
      <p className="flex w-full justify-between gap-4 whitespace-nowrap tabular-nums lg:w-auto lg:justify-end">
        <span className="hidden sm:inline">Alt 540 km</span>
        <span>Node {t?.node || '--'}</span>
        <span className="inline-block min-w-[8ch]">Elev {t?.node ? `${t.elevation}°` : '--'}</span>
        <span className={`inline-block min-w-[18ch] text-right ${locked ? 'text-laser' : 'text-amber'}`}>{status}</span>
      </p>
    </div>
  )
}

export function Hero() {
  const [telemetry, setTelemetry] = useState<Telemetry | null>(null)
  const onTelemetry = useCallback((t: Telemetry) => setTelemetry(t), [])
  return (
    <section id="top" className="relative flex min-h-svh items-start overflow-hidden md:items-center">
      <Scene variant="hero" onTelemetry={onTelemetry} />
      {/* Keeps the copy readable where the orbit passes behind it. */}
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,var(--color-void)_15%,transparent_62%)] md:bg-[linear-gradient(90deg,rgb(5_7_13/0.85)_12%,transparent_56%)]" />
      <div className="wrap relative pt-28 pb-[36svh] md:py-28">
        <div className="max-w-[620px]">
          <p className="label mb-6 text-laser">{hero.eyebrow}</p>
          <h1 className="text-[clamp(2.15rem,4.3vw,3.75rem)] font-semibold leading-[1.04] tracking-[-0.038em]">{hero.title}</h1>
          <p className="lead mt-6 max-w-[500px]">{hero.sub}</p>
          <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-3">
            <a href="#contact" className="pill min-h-12 px-6 text-base">{hero.primary} <span aria-hidden>→</span></a>
            <a href="#how" className="inline-flex min-h-11 items-center gap-2 text-ink underline decoration-white/25 underline-offset-[6px] transition-colors hover:decoration-laser">{hero.secondary} <span aria-hidden>↓</span></a>
          </div>
          <p className="sr-only">{hero.sceneText}</p>
        </div>
      </div>
      <Hud t={telemetry} />
    </section>
  )
}
