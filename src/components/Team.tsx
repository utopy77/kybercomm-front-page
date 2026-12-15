import { asset } from '../config'
import { team } from '../content'
import { Eyebrow } from './ui'

export function Team() {
  return (
    <section id="team" className="section border-t border-line">
      <div className="wrap">
        <Eyebrow index="09">{team.eyebrow}</Eyebrow>
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-16">
          <h2 data-reveal className="h2">{team.title}</h2>
          <p data-reveal className="lead">{team.body}</p>
        </div>
        <ul className="mt-14 grid gap-10 md:mt-20 md:grid-cols-3 md:gap-6">
          {team.people.map((p) => (
            <li data-reveal key={p.name}>
              {p.photo
                ? <img src={asset(p.photo)} alt={p.name} loading="lazy" className="aspect-[5/4] w-full rounded-2xl object-cover" />
                : (
                  <div aria-hidden className="grid aspect-[5/4] place-items-center rounded-2xl border border-line bg-[radial-gradient(circle_at_50%_130%,#1a3a78,var(--color-deep)_62%)]">
                    <span className="text-6xl font-medium tracking-[-0.05em] text-ink/80">{p.initials}</span>
                  </div>
                )}
              <h3 className="mt-5 text-xl font-medium tracking-tight">{p.name}</h3>
              <p className="mt-0.5 text-laser">{p.role}</p>
              <ul className="mt-3 space-y-1.5 text-mute">{p.creds.map((c) => <li key={c}>{c}</li>)}</ul>
            </li>
          ))}
        </ul>
        <div data-reveal className="mt-20 border-t border-line pt-8">
          <p className="text-sm text-mute">{team.stripLabel}</p>
          <ul className="mt-5 flex flex-wrap gap-x-12 gap-y-3 text-lg font-medium tracking-tight text-ink/70">
            {team.strip.map((s) => <li key={s}>{s}</li>)}
          </ul>
        </div>
      </div>
    </section>
  )
}
