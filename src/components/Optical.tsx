import { optical } from '../content'
import { Eyebrow } from './ui'

export function Optical() {
  return (
    <section id="optical">
      <div className="wrap section grid gap-12 lg:grid-cols-[5fr_7fr] lg:gap-16">
        <div>
          <Eyebrow index="02">{optical.eyebrow}</Eyebrow>
          <h2 data-reveal className="h2">{optical.title}</h2>
        </div>
        <dl className="lg:pt-10">
          {optical.points.map((p) => (
            <div data-reveal key={p.title} className="grid gap-2 border-t border-line py-7 sm:grid-cols-[2fr_3fr] sm:gap-8">
              <dt className="text-xl font-medium tracking-tight">{p.title}</dt>
              <dd className="leading-relaxed text-mute">{p.body}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="relative flex min-h-[78svh] items-center overflow-hidden border-y border-line bg-deep">
        <div aria-hidden className="absolute inset-0">
          <div className="absolute bottom-0 left-[86%] md:left-3/4 top-0 w-px bg-laser/15" />
          <div className="absolute left-[86%] md:left-3/4 top-0 h-[20%] w-px bg-laser shadow-[0_0_18px_2px_rgb(60_255_107/0.6)]" />
          <div className="beam-cut absolute bottom-0 left-[86%] md:left-3/4 top-[20%] w-px bg-laser shadow-[0_0_18px_2px_rgb(60_255_107/0.6)]" />
          <div className="cloud-cross absolute left-0 top-[12%] h-44 w-[38vw] min-w-72 opacity-60">
            <div className="cloud-puff bottom-0 left-0 h-20 w-full" />
            <div className="cloud-puff bottom-6 left-[14%] h-28 w-[38%]" />
            <div className="cloud-puff bottom-8 left-[42%] h-36 w-[36%]" />
          </div>
        </div>
        <div className="wrap relative">
          <p data-reveal className="h2 max-w-[14ch] [text-shadow:0_0_40px_var(--color-deep),0_0_14px_var(--color-deep)]">{optical.catchTitle}</p>
        </div>
      </div>
    </section>
  )
}
