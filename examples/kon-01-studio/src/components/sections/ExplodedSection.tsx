import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Layers } from 'lucide-react'
import { stageRefs, useStageStore } from '@/lib/stage-store'
import { cn } from '@/lib/utils'

gsap.registerPlugin(ScrollTrigger)

const LAYERS = [
  {
    name: '黄铜旋钮与光学屏',
    detail: '径向车削实心黄铜搭配烟熏光学玻璃，内置信号橙刻度指针与微距轴套。',
  },
  {
    name: '一体切削主体腔',
    detail: '喷砂冷钛铝 CNC 铣削成形，侧边集成散热格栅与四颗短行程机械按键。',
  },
  {
    name: '内收精密底座',
    detail: '微内收倒角底壳与主体严丝合缝，提供桌面稳固重心与低共振支撑。',
  },
] as const

export function ExplodedSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const barRef = useRef<HTMLDivElement>(null)
  const explodedManual = useStageStore((s) => s.explodedManual)
  const setExplodedManual = useStageStore((s) => s.setExplodedManual)
  const setPreset = useStageStore((s) => s.setPreset)

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: 'top 65%',
        end: 'bottom 45%',
        scrub: true,
        onEnter: () => {
          stageRefs.sectionIndex = 1
        },
        onEnterBack: () => {
          stageRefs.sectionIndex = 1
        },
        onUpdate: (self) => {
          stageRefs.explodeProgress = self.progress
          if (barRef.current) {
            barRef.current.style.transform = `scaleX(${self.progress.toFixed(4)})`
          }
        },
        onLeave: () => {
          stageRefs.explodeProgress = 0
          if (barRef.current) {
            barRef.current.style.transform = 'scaleX(0)'
          }
        },
        onLeaveBack: () => {
          stageRefs.explodeProgress = 0
          if (barRef.current) {
            barRef.current.style.transform = 'scaleX(0)'
          }
        },
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  const toggleManual = () => {
    const next = !explodedManual
    setExplodedManual(next)
    setPreset(next ? 'exploded' : 'hero')
  }

  return (
    <section
      id="architecture"
      ref={sectionRef}
      className="pointer-events-none relative min-h-[155vh] w-full"
    >
      <div className="sticky top-0 flex min-h-screen w-full items-start pt-[68px] md:items-center md:py-0">
        <div className="mx-auto flex w-full max-w-[1440px] justify-end px-6 md:px-12">
          <div className="pointer-events-auto w-full max-w-[390px] bg-transparent p-0">
            <div className="flex items-center justify-between gap-3 md:block">
              <h2 className="font-display text-[24px] font-medium leading-[1.1] tracking-[-0.03em] text-[#16181A] md:text-[clamp(2rem,3.6vw,2.75rem)] md:leading-[1.08]">
                三层同轴拆解
              </h2>
              <button
                type="button"
                aria-pressed={explodedManual}
                onClick={toggleManual}
                className={cn(
                  'inline-flex h-10 min-w-[44px] shrink-0 cursor-pointer items-center gap-1.5 border px-3 text-[12.5px] font-medium whitespace-nowrap transition-colors duration-200 md:hidden',
                  explodedManual
                    ? 'border-[#16181A] bg-[#16181A] text-[#E8EAE6]'
                    : 'border-[#16181A]/25 bg-transparent text-[#16181A] hover:border-[#16181A]'
                )}
              >
                <Layers className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
                <span>{explodedManual ? '合拢结构' : '手动拆解'}</span>
              </button>
            </div>

            <p className="mt-2 text-[13px] leading-[1.45] text-[#52575C] md:mt-3 md:text-[15px] md:leading-[1.65]">
              <span className="md:hidden">滚动或点击展开三层同轴结构</span>
              <span className="hidden md:inline">
                向下滚动平滑展开各组件层级，观察零穿模公差配合。
              </span>
            </p>

            {/* Hairline scrub progress bar (transform only) */}
            <div className="mt-3 flex items-center gap-3 md:mt-6">
              <div className="relative h-px flex-1 bg-[#16181A]/15">
                <div
                  ref={barRef}
                  className="absolute inset-0 origin-left bg-[#16181A]"
                  style={{ transform: `scaleX(${explodedManual ? 1 : 0})` }}
                />
              </div>
              <span className="text-[11px] text-[#52575C] tabular-nums">
                {explodedManual ? '已展开' : '滚动联动'}
              </span>
            </div>

            <p className="mt-2.5 text-[12px] leading-[1.4] text-[#52575C] md:hidden">
              黄铜旋钮 · CNC 主体腔 · 内收底座
            </p>

            <div className="mt-7 hidden divide-y divide-[#16181A]/12 border-t border-b border-[#16181A]/12 md:block">
              {LAYERS.map((layer) => (
                <div key={layer.name} className="py-4">
                  <h3 className="font-display text-[15px] font-medium tracking-[-0.01em] text-[#16181A]">
                    {layer.name}
                  </h3>
                  <p className="mt-1.5 text-[13.5px] leading-[1.6] text-[#52575C]">
                    {layer.detail}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 hidden md:block">
              <button
                type="button"
                aria-pressed={explodedManual}
                onClick={toggleManual}
                className={cn(
                  'inline-flex h-11 min-w-[44px] cursor-pointer items-center gap-2.5 border px-5 text-[13.5px] font-medium transition-colors duration-200',
                  explodedManual
                    ? 'border-[#16181A] bg-[#16181A] text-[#E8EAE6]'
                    : 'border-[#16181A]/25 bg-transparent text-[#16181A] hover:border-[#16181A]'
                )}
              >
                <Layers className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                <span>{explodedManual ? '合拢结构' : '手动拆解'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
