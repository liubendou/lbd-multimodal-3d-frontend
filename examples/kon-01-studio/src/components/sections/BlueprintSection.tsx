import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { RotateCcw } from 'lucide-react'
import { stageRefs } from '@/lib/stage-store'
import { cn } from '@/lib/utils'

gsap.registerPlugin(ScrollTrigger)

const SPECS = [
  { label: '外形尺寸', value: '140 × 88 × 20 mm（含旋钮 31.4 mm）' },
  { label: '主体材质', value: 'CNC 6061-T6 铝合金' },
  { label: '旋钮组件', value: '径向车削实心黄铜（64 段）' },
  { label: '光学视窗', value: '深烟熏钢化玻璃 · 低粗糙度抛光' },
  { label: '散热与按键', value: '双侧 24 片散热格栅 · 4 颗微距按键' },
  { label: '增益范围', value: '0 – 100 dB · 270° 阻尼行程' },
] as const

const ZOOM_LEVELS = [1, 1.6, 2.2] as const

export function BlueprintSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const svgContainerRef = useRef<HTMLDivElement>(null)
  const [svgMarkup, setSvgMarkup] = useState<string>('')
  const [svgError, setSvgError] = useState(false)
  const [zoom, setZoom] = useState<number>(1)
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 })
  const dragRef = useRef<{ startX: number; startY: number; originX: number; originY: number } | null>(null)

  useEffect(() => {
    let cancelled = false
    fetch('/assets/blueprint.svg')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.text()
      })
      .then((raw) => {
        if (cancelled) return
        const sanitized = raw
          .replace(/<script[\s\S]*?<\/script>/gi, '')
          .replace(/\son[a-z]+\s*=\s*"[^"]*"/gi, '')
        if (!sanitized.includes('<svg')) {
          throw new Error('Invalid SVG')
        }
        setSvgMarkup(sanitized)
      })
      .catch(() => {
        if (!cancelled) setSvgError(true)
      })

    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: 'top 65%',
        end: 'bottom bottom',
        onEnter: () => {
          stageRefs.sectionIndex = 3
        },
        onEnterBack: () => {
          stageRefs.sectionIndex = 3
        },
      })

      if (!prefersReduced && svgContainerRef.current) {
        gsap.fromTo(
          svgContainerRef.current,
          { clipPath: 'inset(0 100% 0 0)', opacity: 0.35 },
          {
            clipPath: 'inset(0 0% 0 0)',
            opacity: 1,
            duration: 1.05,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: svgContainerRef.current,
              start: 'top 80%',
              once: true,
            },
          }
        )
      }
    }, sectionRef)

    return () => ctx.revert()
  }, [svgMarkup])

  const handleZoomChange = (nextZoom: number) => {
    setZoom(nextZoom)
    if (nextZoom === 1) {
      setPan({ x: 0, y: 0 })
    }
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (zoom <= 1) return
    e.currentTarget.setPointerCapture(e.pointerId)
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      originX: pan.x,
      originY: pan.y,
    }
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current || zoom <= 1) return
    const dx = e.clientX - dragRef.current.startX
    const dy = e.clientY - dragRef.current.startY
    const limit = 160 * (zoom - 1)
    setPan({
      x: Math.max(-limit, Math.min(limit, dragRef.current.originX + dx)),
      y: Math.max(-limit, Math.min(limit, dragRef.current.originY + dy)),
    })
  }

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }
    dragRef.current = null
  }

  return (
    <section
      id="blueprint"
      ref={sectionRef}
      className="relative z-20 w-full border-t border-[#16181A]/10 bg-[#DFE2DC]/94 py-24 md:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-12">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-[520px]">
            <h2 className="font-display text-[clamp(2rem,3.6vw,2.75rem)] font-medium leading-[1.08] tracking-[-0.03em] text-[#16181A]">
              同源工程蓝图
            </h2>
            <p className="mt-3 text-[15px] leading-[1.65] text-[#52575C]">
              与 3D 展示模型同出一套参数化几何源文件，支持正交视角缩放检视。
            </p>
          </div>

          <div
            className="flex items-center gap-1 border-b border-[#16181A]/15 pb-1"
            role="group"
            aria-label="蓝图正交缩放"
          >
            {ZOOM_LEVELS.map((level) => (
              <button
                key={level}
                type="button"
                aria-pressed={zoom === level}
                onClick={() => handleZoomChange(level)}
                className={cn(
                  'min-h-[44px] min-w-[44px] cursor-pointer px-2.5 text-[12.5px] tabular-nums transition-colors duration-150',
                  zoom === level
                    ? 'font-semibold text-[#16181A]'
                    : 'text-[#52575C] hover:text-[#16181A]'
                )}
              >
                {level}×
              </button>
            ))}
            {zoom > 1 && (
              <button
                type="button"
                onClick={() => handleZoomChange(1)}
                aria-label="重置蓝图视图"
                className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center text-[#52575C] transition-colors hover:text-[#16181A]"
              >
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Inline Sculta Blueprint SVG Viewport */}
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className={cn(
            'blueprint-frame relative mt-10 overflow-hidden border border-[#16181A]/12 bg-[#E8EAE6] p-4 md:p-8',
            zoom > 1 ? 'cursor-grab active:cursor-grabbing touch-none' : 'cursor-default'
          )}
        >
          <div
            ref={svgContainerRef}
            className="w-full origin-center transition-transform duration-300 ease-out"
            style={{
              transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
            }}
          >
            {svgMarkup ? (
              <div
                aria-label="KŌN-01 正交三视图工程蓝图"
                dangerouslySetInnerHTML={{ __html: svgMarkup }}
              />
            ) : svgError ? (
              <img
                src="/assets/blueprint.svg"
                alt="KŌN-01 正交三视图工程蓝图"
                className="h-auto w-full"
              />
            ) : (
              <div className="flex h-[320px] items-center justify-center text-[13px] text-[#52575C]">
                正在加载工程蓝图…
              </div>
            )}
          </div>
        </div>

        {/* Compact hairline specification list */}
        <div className="mt-16 md:mt-20">
          <h3 className="font-display text-[15px] font-medium text-[#16181A]">
            机械与交互参数
          </h3>
          <dl className="mt-5 grid grid-cols-1 border-t border-[#16181A]/12 md:grid-cols-2 md:gap-x-16">
            {SPECS.map((spec) => (
              <div
                key={spec.label}
                className="flex items-baseline justify-between gap-4 border-b border-[#16181A]/12 py-4"
              >
                <dt className="text-[13.5px] text-[#52575C]">{spec.label}</dt>
                <dd className="text-right text-[13.5px] font-medium text-[#16181A] tabular-nums">
                  {spec.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
