import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { stageRefs, useStageStore } from '@/lib/stage-store'
import { scrollToSection } from '@/hooks/useSmoothScroll'

gsap.registerPlugin(ScrollTrigger)

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const setPreset = useStageStore((s) => s.setPreset)

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: 'top center',
        end: 'bottom center',
        onEnter: () => {
          stageRefs.sectionIndex = 0
        },
        onEnterBack: () => {
          stageRefs.sectionIndex = 0
        },
      })

      if (!prefersReduced) {
        gsap.from('[data-hero-reveal]', {
          y: 16,
          opacity: 0,
          duration: 0.85,
          ease: 'power3.out',
          stagger: 0.08,
          clearProps: 'transform,opacity',
        })
      }
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  const handleExplore = () => {
    setPreset('exploded')
    scrollToSection('architecture')
  }

  return (
    <section
      id="top"
      ref={sectionRef}
      className="pointer-events-none relative flex min-h-screen w-full items-start pt-28 pb-16 md:pt-36"
    >
      <div className="mx-auto w-full max-w-[1440px] px-6 md:px-12">
        <div className="pointer-events-auto max-w-[440px]">
          <h1
            data-hero-reveal
            className="font-display text-[clamp(3.1rem,6.8vw,5.4rem)] font-medium leading-[0.98] tracking-[-0.04em] text-[#16181A]"
          >
            KŌN-01
          </h1>

          <p
            data-hero-reveal
            className="mt-5 max-w-[300px] text-[16px] leading-[1.6] text-[#52575C] md:text-[17px]"
          >
            一体切削冷钛铝与黄铜阻尼，将增益化为纯粹触感。
          </p>

          <div data-hero-reveal className="mt-8">
            <button
              type="button"
              onClick={handleExplore}
              className="inline-flex h-11 min-w-[44px] cursor-pointer items-center justify-center bg-[#D84A1B] px-6 text-[14px] font-medium tracking-[0.01em] text-[#F7F7F5] transition-colors duration-200 hover:bg-[#C03F15] active:translate-y-px"
            >
              探索内部架构
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
