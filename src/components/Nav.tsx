import { useEffect, useRef, useState } from 'react'
import { nav } from '../content'
import { Logo } from './ui'

export function Nav() {
  const [solid, setSolid] = useState(false)
  const [active, setActive] = useState('')
  const [open, setOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const onScroll = () => {
      setSolid(window.scrollY > 80)
      const line = window.innerHeight * 0.4
      let current = ''
      for (const { href } of nav) {
        const el = document.querySelector(href)
        if (el && el.getBoundingClientRect().top <= line) current = href
      }
      setActive(current)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) return
    const main = document.querySelector('main')
    main?.setAttribute('inert', '')
    document.documentElement.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); toggle.current?.focus() } }
    window.addEventListener('keydown', onKey)
    return () => {
      main?.removeAttribute('inert')
      document.documentElement.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <header className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300 ${open ? 'border-line bg-void' : solid ? 'border-line bg-void/75 backdrop-blur-xl' : 'border-transparent'}`}>
      <div className="wrap flex h-16 items-center justify-between gap-6">
        <a href="#top" onClick={() => setOpen(false)} className="flex min-h-11 items-center"><Logo /></a>
        <nav aria-label="Main" className="hidden items-center gap-7 md:flex">
          {nav.map((n) => (
            <a key={n.href} href={n.href} aria-current={active === n.href ? 'true' : undefined} className={`relative py-3 text-sm transition-colors hover:text-ink ${active === n.href ? 'text-ink' : 'text-mute'}`}>
              {n.label}
              <span className={`absolute inset-x-0 bottom-2 h-px origin-left bg-laser transition-transform duration-300 ${active === n.href ? '' : 'scale-x-0'}`} />
            </a>
          ))}
        </nav>
        <a href="#contact" className="pill max-md:!hidden">Get in touch</a>
        <button ref={toggle} type="button" className="-mr-2 grid size-11 cursor-pointer place-items-center md:hidden" aria-expanded={open} aria-controls="menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>
          <span className="relative block h-3 w-6">
            <span className={`absolute left-0 h-px w-full bg-ink transition-all ${open ? 'top-1.5 rotate-45' : 'top-0'}`} />
            <span className={`absolute left-0 h-px w-full bg-ink transition-all ${open ? 'top-1.5 -rotate-45' : 'top-3'}`} />
          </span>
        </button>
      </div>
      {open && (
        <nav id="menu" aria-label="Main" className="wrap flex h-[calc(100dvh-4rem)] flex-col gap-1 overflow-y-auto pt-8 pb-10 md:hidden">
          {[...nav, { href: '#contact', label: 'Get in touch' }].map((n) => (
            <a key={n.href} href={n.href} onClick={() => setOpen(false)} className="border-b border-line py-4 text-3xl font-medium tracking-tight">{n.label}</a>
          ))}
        </nav>
      )}
    </header>
  )
}
