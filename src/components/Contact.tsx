import { useRef, useState, type FormEvent } from 'react'
import { config } from '../config'
import { closing, footer, nav } from '../content'
import { Scene } from './Scene'
import { Logo } from './ui'

export function Contact() {
  const [role, setRole] = useState(closing.audiences[0].role)
  const nameField = useRef<HTMLInputElement>(null)
  const f = closing.form

  const choose = (r: string) => { setRole(r); nameField.current?.focus() }
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const d = new FormData(e.currentTarget)
    const subject = `${role}: ${d.get('organisation') || d.get('name')}`
    const body = `${d.get('message')}\n\n${d.get('name')}\n${d.get('organisation')}`
    window.location.href = `mailto:${config.contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  }

  return (
    <section id="contact" className="relative border-t border-line">
      <div className="relative h-[76svh] min-h-[460px] overflow-hidden">
        <Scene variant="closing" />
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-2/3 bg-linear-to-t from-void to-transparent" />
        <div className="wrap absolute inset-x-0 bottom-6">
          <h2 data-reveal className="mx-auto max-w-[14ch] text-center text-[clamp(2.500rem,6.400vw,5.400rem)] font-semibold leading-none tracking-[-0.045em]">{closing.title}</h2>
        </div>
      </div>
      <div className="wrap grid gap-12 pb-24 pt-14 md:pb-36 lg:grid-cols-2 lg:gap-20">
        <ul className="self-start">
          {closing.audiences.map((a) => (
            <li key={a.role} className="border-b border-line">
              <button type="button" aria-pressed={role === a.role} onClick={() => choose(a.role)} className="group flex w-full cursor-pointer items-center justify-between gap-6 py-6 text-left">
                <span>
                  <span className={`block text-2xl font-medium tracking-tight transition-colors ${role === a.role ? 'text-laser' : ''}`}>{a.title}</span>
                  <span className="mt-1 block text-mute">{a.cta}</span>
                </span>
                <span aria-hidden className="text-xl transition-transform duration-200 group-hover:translate-x-1">→</span>
              </button>
            </li>
          ))}
        </ul>
        <form onSubmit={submit} className="grid gap-5 sm:grid-cols-2">
          <label className="grid gap-2 text-sm">{f.name}<input ref={nameField} className="field" name="name" autoComplete="name" required /></label>
          <label className="grid gap-2 text-sm">{f.organisation}<input className="field" name="organisation" autoComplete="organization" /></label>
          <label className="grid gap-2 text-sm sm:col-span-2">{f.role}
            <select className="field" name="role" value={role} onChange={(e) => setRole(e.target.value)}>
              {closing.audiences.map((a) => <option key={a.role}>{a.role}</option>)}
              <option>Other</option>
            </select>
          </label>
          <label className="grid gap-2 text-sm sm:col-span-2">{f.message}<textarea className="field resize-y" name="message" rows={5} required /></label>
          <div className="flex flex-wrap items-center gap-5 sm:col-span-2">
            <button type="submit" className="pill min-h-12 px-6 text-base">{f.submit} <span aria-hidden>→</span></button>
            <span className="text-sm text-mute">{f.hint}</span>
          </div>
        </form>
      </div>
    </section>
  )
}

export function Footer() {
  return (
    <footer className="border-t border-line py-12">
      <div className="wrap flex flex-col justify-between gap-8 md:flex-row md:items-end">
        <div><Logo /><p className="mt-4 text-sm text-mute">{footer.tagline}</p></div>
        <div className="text-sm text-mute md:text-right">
          <ul className="flex flex-wrap gap-x-6 gap-y-1 md:justify-end">
            {nav.map((n) => <li key={n.href}><a className="inline-block py-2 hover:text-ink" href={n.href}>{n.label}</a></li>)}
            {config.linkedinUrl && <li><a className="inline-block py-2 hover:text-ink" href={config.linkedinUrl}>LinkedIn</a></li>}
          </ul>
          <p className="mt-3">{footer.legal}</p>
        </div>
      </div>
    </footer>
  )
}
