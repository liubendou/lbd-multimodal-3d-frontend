import { useEffect, useState } from 'react'
import { useStageStore, type FinishId } from '@/lib/stage-store'
import { scrollToSection } from '@/hooks/useSmoothScroll'
import { cn } from '@/lib/utils'

const FINISH_LABEL: Record<FinishId, string> = {
  titanium: '冷钛灰',
  obsidian: '曜石黑',
  silver: '拉丝银',
}

const NAV_ITEMS = [
  { id: 'architecture', label: '架构' },
  { id: 'craft', label: '工艺' },
  { id: 'blueprint', label: '蓝图' },
] as const

export function Navbar() {
  const finish = useStageStore((s) => s.finish)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-40 transition-colors duration-300',
        scrolled
          ? 'border-b border-[#16181A]/10 bg-[#E8EAE6]/82 backdrop-blur-[8px]'
          : 'border-b border-transparent bg-transparent'
      )}
    >
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between px-6 md:h-16 md:px-12">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault()
            scrollToSection('top')
          }}
          className="font-display text-[15px] font-semibold tracking-[0.06em] text-[#16181A]"
        >
          KŌN-01
        </a>

        <nav aria-label="主导航" className="flex items-center gap-5 md:gap-8">
          <div className="flex items-center gap-5 md:gap-7">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault()
                  scrollToSection(item.id)
                }}
                className="text-[13px] font-medium text-[#16181A]/78 transition-colors duration-200 hover:text-[#16181A]"
              >
                {item.label}
              </a>
            ))}
          </div>

          <span
            aria-hidden="true"
            className="hidden h-3 w-px bg-[#16181A]/18 sm:inline-block"
          />
          <span className="hidden text-[12px] text-[#52575C] sm:inline-block">
            {FINISH_LABEL[finish]}
          </span>
        </nav>
      </div>
    </header>
  )
}
