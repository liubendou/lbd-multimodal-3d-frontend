import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { stageRefs, useStageStore, type FinishId } from '@/lib/stage-store'
import { GainDial } from '@/components/ui/GainDial'
import { cn } from '@/lib/utils'

gsap.registerPlugin(ScrollTrigger)

const FINISH_OPTIONS: ReadonlyArray<{
  id: FinishId
  name: string
  swatch: string
  spec: string
}> = [
  {
    id: 'titanium',
    name: '喷砂冷钛灰',
    swatch: '#AEB3B8',
    spec: '细颗粒锆珠喷砂 · 哑光金属感',
  },
  {
    id: 'obsidian',
    name: '阳极曜石黑',
    swatch: '#23262A',
    spec: '硬质阳极氧化 · 低反射深灰黑',
  },
  {
    id: 'silver',
    name: '拉丝冷银',
    swatch: '#D9DCDF',
    spec: '单向拉丝本色铝 · 清晰高光过渡',
  },
]

export function CraftSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const finish = useStageStore((s) => s.finish)
  const setFinish = useStageStore((s) => s.setFinish)
  const setPreset = useStageStore((s) => s.setPreset)

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: 'top center',
        end: 'bottom center',
        onEnter: () => {
          stageRefs.sectionIndex = 2
          stageRefs.explodeProgress = 0
          useStageStore.getState().setExplodedManual(false)
        },
        onEnterBack: () => {
          stageRefs.sectionIndex = 2
        },
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  const activeMeta = FINISH_OPTIONS.find((item) => item.id === finish) ?? FINISH_OPTIONS[0]

  const handleSelectFinish = (id: FinishId) => {
    setFinish(id)
    setPreset('dial')
  }

  return (
    <section
      id="craft"
      ref={sectionRef}
      className="pointer-events-none relative min-h-[120vh] w-full md:flex md:items-center md:py-24"
    >
      <div className="sticky top-0 flex min-h-screen w-full items-start pt-[64px] md:static md:block md:min-h-0 md:pt-0">
        <div className="mx-auto w-full max-w-[1440px] px-6 md:px-12">
          <div className="pointer-events-auto w-full max-w-[420px] bg-transparent p-0">
            <h2 className="font-display text-[24px] font-medium leading-[1.1] tracking-[-0.03em] text-[#16181A] md:text-[clamp(2rem,3.6vw,2.75rem)] md:leading-[1.08]">
              触感与工艺
            </h2>
            <p className="mt-1.5 text-[12.5px] leading-[1.4] text-[#52575C] md:mt-3 md:text-[15px] md:leading-[1.65]">
              <span className="md:hidden">切换表面工艺，拖动旋钮联动 3D 黄铜件</span>
              <span className="hidden md:inline">
                切换机身表面处理，拖动模拟增益旋钮实时转动黄铜阻尼件。
              </span>
            </p>

            {/* Borderless segmented finish switcher */}
            <div className="mt-2.5 md:mt-9">
              <div
                role="radiogroup"
                aria-label="机身表面工艺"
                className="flex border-b border-[#16181A]/14"
              >
                {FINISH_OPTIONS.map((option) => {
                  const active = option.id === finish
                  return (
                    <button
                      key={option.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => handleSelectFinish(option.id)}
                      className={cn(
                        'relative flex min-h-[40px] flex-1 cursor-pointer items-center justify-center gap-1.5 px-1 pb-2 pt-1.5 text-[12px] whitespace-nowrap transition-colors duration-200 md:min-h-[44px] md:gap-2 md:pb-3 md:pt-2 md:text-[13px]',
                        active
                          ? 'font-medium text-[#16181A]'
                          : 'text-[#52575C] hover:text-[#16181A]'
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className="h-2.5 w-2.5 shrink-0 rounded-full ring-1 ring-inset ring-[#16181A]/20"
                        style={{ backgroundColor: option.swatch }}
                      />
                      <span>{option.name}</span>
                      {active && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-0 -bottom-px h-[1.5px] bg-[#16181A]"
                        />
                      )}
                    </button>
                  )
                })}
              </div>
              <p className="mt-3 hidden text-[12.5px] text-[#52575C] md:block">
                {activeMeta.spec}
              </p>
            </div>

            <div className="mt-3 border-t border-[#16181A]/12 pt-3 md:mt-10 md:pt-9">
              <GainDial />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
