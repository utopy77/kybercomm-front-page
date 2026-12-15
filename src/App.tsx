import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { useEffect, useRef } from 'react'
import { Beyond } from './components/Beyond'
import { Contact, Footer } from './components/Contact'
import { Hero } from './components/Hero'
import { HowItWorks } from './components/HowItWorks'
import { Market } from './components/Market'
import { Nav } from './components/Nav'
import { Optical } from './components/Optical'
import { Problem } from './components/Problem'
import { Roadmap } from './components/Roadmap'
import { Solution } from './components/Solution'
import { Team } from './components/Team'
import { Technology } from './components/Technology'
import { useReducedMotion, useReveal } from './lib/hooks'

export default function App() {
  const main = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  useReveal(main, reduced)

  useEffect(() => {
    if (reduced) return
    const lenis = new Lenis({ anchors: true })
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (t: number) => lenis.raf(t * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    return () => { gsap.ticker.remove(tick); lenis.destroy() }
  }, [reduced])

  // Web fonts change the layout, so measure the scroll positions again.
  useEffect(() => { document.fonts?.ready.then(() => ScrollTrigger.refresh()) }, [])

  return (
    <div className="grain">
      <Nav />
      <main ref={main}>
        <Hero />
        <Problem />
        <Optical />
        <Solution />
        <HowItWorks />
        <Technology />
        <Market />
        <Beyond />
        <Roadmap />
        <Team />
        <Contact />
      </main>
      <Footer />
    </div>
  )
}
