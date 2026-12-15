import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useEffect, useRef, useState, useSyncExternalStore, type RefObject } from 'react'

gsap.registerPlugin(ScrollTrigger)

function useMedia(query: string) {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(query)
      m.addEventListener('change', cb)
      return () => m.removeEventListener('change', cb)
    },
    () => window.matchMedia(query).matches,
  )
}
export const useReducedMotion = () => useMedia('(prefers-reduced-motion: reduce)')
export const useDesktop = () => useMedia('(min-width: 768px)')

/** Fades in every [data-reveal] child as it scrolls into view. */
export function useReveal(root: RefObject<HTMLElement | null>, reduced: boolean) {
  useEffect(() => {
    if (reduced || !root.current) return
    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray<HTMLElement>('[data-reveal]')
      gsap.set(items, { opacity: 0, y: 24 })
      ScrollTrigger.batch(items, {
        start: 'top 88%',
        once: true,
        onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08, clearProps: 'transform' }),
      })
    }, root)
    return () => ctx.revert()
  }, [root, reduced])
}

/** Reports scroll progress (0 to 1) of an element between two ScrollTrigger positions. */
export function useScrollProgress(
  ref: RefObject<HTMLElement | null>,
  onChange: (p: number) => void,
  start: string,
  end: string,
  enabled = true,
) {
  const cb = useRef(onChange)
  cb.current = onChange
  useEffect(() => {
    if (!enabled || !ref.current) return
    const st = ScrollTrigger.create({ trigger: ref.current, start, end, onUpdate: (s) => cb.current(s.progress), onRefresh: (s) => cb.current(s.progress) })
    return () => st.kill()
  }, [ref, start, end, enabled])
}

export function useNear(ref: RefObject<HTMLElement | null>, margin = '600px') {
  const [near, setNear] = useState(false)
  useEffect(() => {
    if (!ref.current) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect() } }, { rootMargin: margin })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [ref, margin])
  return near
}

export type Draw = (ctx: CanvasRenderingContext2D, w: number, h: number, time: number, dt: number) => void

/** 2D canvas loop that pauses off screen. With reduced motion it draws one still frame. */
export function useCanvas(draw: Draw, reduced: boolean, stillTime = 4) {
  const ref = useRef<HTMLCanvasElement>(null)
  const fn = useRef(draw)
  fn.current = draw
  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')!
    let raf = 0, last = 0, time = 0, w = 0, h = 0
    const paint = (t: number, dt: number) => { ctx.clearRect(0, 0, w, h); fn.current(ctx, w, h, t, dt) }
    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      w = canvas.clientWidth; h = canvas.clientHeight
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      paint(reduced ? stillTime : time, 0)
    }
    const loop = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0
      last = now; time += dt
      paint(time, dt)
      raf = requestAnimationFrame(loop)
    }
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf)
      if (e.isIntersecting && !reduced) { last = 0; raf = requestAnimationFrame(loop) }
    })
    io.observe(canvas)
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect() }
  }, [reduced, stillTime])
  return ref
}
