import { scrollToSection } from '@/hooks/useSmoothScroll'

export function Footer() {
  return (
    <footer className="relative z-20 border-t border-[#16181A]/10 bg-[#DFE2DC] py-12 md:py-16">
      <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-8 px-6 md:flex-row md:items-center md:px-12">
        <div className="flex flex-col gap-1.5">
          <span className="font-display text-[15px] font-semibold tracking-[0.06em] text-[#16181A]">
            KŌN-01
          </span>
          <span className="text-[12.5px] text-[#52575C]">
            参数化工业设计 · 实时 WebGL 与工程蓝图同源构建
          </span>
        </div>

        <div className="flex items-center gap-7 text-[13px] text-[#52575C]">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault()
              scrollToSection('top')
            }}
            className="transition-colors hover:text-[#16181A]"
          >
            回到顶部
          </a>
          <a
            href="#architecture"
            onClick={(e) => {
              e.preventDefault()
              scrollToSection('architecture')
            }}
            className="transition-colors hover:text-[#16181A]"
          >
            架构
          </a>
          <a
            href="#craft"
            onClick={(e) => {
              e.preventDefault()
              scrollToSection('craft')
            }}
            className="transition-colors hover:text-[#16181A]"
          >
            工艺
          </a>
          <a
            href="#blueprint"
            onClick={(e) => {
              e.preventDefault()
              scrollToSection('blueprint')
            }}
            className="transition-colors hover:text-[#16181A]"
          >
            蓝图
          </a>
        </div>
      </div>
    </footer>
  )
}
