import { useEffect } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { stageRefs } from '@/lib/stage-store'

gsap.registerPlugin(ScrollTrigger)

let lenisInstance: Lenis | null = null

export function scrollToSection(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  if (lenisInstance) {
    lenisInstance.scrollTo(el, { duration: 1.1 })
  } else {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

export function useSmoothScroll() {
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const updateNativeScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      stageRefs.scrollProgress = Math.max(0, Math.min(1, window.scrollY / maxScroll))
    }

    const onPointerMove = (e: PointerEvent) => {
      if (prefersReduced) return
      stageRefs.pointerX = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1
      stageRefs.pointerY = -(e.clientY / Math.max(1, window.innerHeight)) * 2 + 1
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })

    if (prefersReduced) {
      updateNativeScroll()
      window.addEventListener('scroll', updateNativeScroll, { passive: true })
      return () => {
        window.removeEventListener('pointermove', onPointerMove)
        window.removeEventListener('scroll', updateNativeScroll)
      }
    }

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.95,
    })
    lenisInstance = lenis

    const onLenisScroll = (e: { progress: number }) => {
      stageRefs.scrollProgress = Math.max(0, Math.min(1, e.progress))
      ScrollTrigger.update()
    }
    lenis.on('scroll', onLenisScroll)

    // Fallback sync for programmatic window.scrollTo jumps
    const onNativeScroll = () => {
      updateNativeScroll()
      ScrollTrigger.update()
    }
    window.addEventListener('scroll', onNativeScroll, { passive: true })

    const tick = (time: number) => {
      lenis.raf(time * 1000)
    }
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    const onResize = () => {
      updateNativeScroll()
      ScrollTrigger.refresh()
    }
    window.addEventListener('resize', onResize, { passive: true })

    return () => {
      window.removeEventListener('resize', onResize)
      window.removeEventListener('scroll', onNativeScroll)
      window.removeEventListener('pointermove', onPointerMove)
      gsap.ticker.remove(tick)
      lenis.off('scroll', onLenisScroll)
      lenis.destroy()
      if (lenisInstance === lenis) {
        lenisInstance = null
      }
    }
  }, [])
}
