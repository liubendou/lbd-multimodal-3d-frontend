import { useCallback, useRef, useState } from 'react'
import { useStageStore } from '@/lib/stage-store'
import { cn } from '@/lib/utils'

const START_ANGLE = -135
const END_ANGLE = 135
const SWEEP = END_ANGLE - START_ANGLE
const RADIUS = 50
const CX = 64
const CY = 64
const CIRCUMFERENCE = 2 * Math.PI * RADIUS
const ARC_LENGTH = (SWEEP / 360) * CIRCUMFERENCE

export function GainDial() {
  const dialValue = useStageStore((s) => s.dialValue)
  const setDialValue = useStageStore((s) => s.setDialValue)
  const [dragging, setDragging] = useState(false)
  const dragOrigin = useRef<{ startY: number; startX: number; startVal: number } | null>(null)

  const angle = START_ANGLE + (dialValue / 100) * SWEEP
  const filledArc = (dialValue / 100) * ARC_LENGTH

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      e.preventDefault()
      e.currentTarget.setPointerCapture(e.pointerId)
      setDragging(true)
      dragOrigin.current = {
        startY: e.clientY,
        startX: e.clientX,
        startVal: dialValue,
      }
    },
    [dialValue]
  )

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!dragOrigin.current) return
      const dy = dragOrigin.current.startY - e.clientY
      const dx = e.clientX - dragOrigin.current.startX
      const delta = (dy + dx * 0.65) * 0.52
      setDialValue(dragOrigin.current.startVal + delta)
    },
    [setDialValue]
  )

  const handlePointerUp = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }
    dragOrigin.current = null
    setDragging(false)
  }, [])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      const step = e.shiftKey ? 5 : 1
      if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
        e.preventDefault()
        setDialValue(dialValue + step)
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
        e.preventDefault()
        setDialValue(dialValue - step)
      } else if (e.key === 'Home') {
        e.preventDefault()
        setDialValue(0)
      } else if (e.key === 'End') {
        e.preventDefault()
        setDialValue(100)
      }
    },
    [dialValue, setDialValue]
  )

  const handleRangeChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setDialValue(Number(e.target.value))
    },
    [setDialValue]
  )

  return (
    <div className="flex flex-col gap-3 md:gap-6">
      <div className="flex items-center gap-3.5 md:gap-7">
        <div
          role="slider"
          tabIndex={0}
          aria-label="精密增益旋钮"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={dialValue}
          aria-valuetext={`${dialValue} dB`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onKeyDown={handleKeyDown}
          className={cn(
            'relative flex h-14 w-14 shrink-0 select-none touch-none items-center justify-center rounded-full transition-transform duration-150 md:h-32 md:w-32',
            dragging ? 'cursor-grabbing scale-[0.985]' : 'cursor-grab'
          )}
        >
          <svg
            viewBox="0 0 128 128"
            className="h-full w-full overflow-visible"
            aria-hidden="true"
          >
            {/* Outer hairline track */}
            <circle
              cx={CX}
              cy={CY}
              r={RADIUS}
              fill="none"
              stroke="rgba(22, 24, 26, 0.14)"
              strokeWidth="1.25"
              strokeDasharray={`${ARC_LENGTH} ${CIRCUMFERENCE}`}
              strokeLinecap="butt"
              transform={`rotate(135 ${CX} ${CY})`}
            />
            {/* Active subtle graphite sweep */}
            <circle
              cx={CX}
              cy={CY}
              r={RADIUS}
              fill="none"
              stroke="#16181A"
              strokeWidth="1.75"
              strokeDasharray={`${filledArc} ${CIRCUMFERENCE}`}
              strokeLinecap="butt"
              transform={`rotate(135 ${CX} ${CY})`}
            />
            {/* Tick marks at 0, 50, 100 */}
            {[-135, 0, 135].map((deg) => (
              <line
                key={deg}
                x1={CX}
                y1={CY - RADIUS - 7}
                x2={CX}
                y2={CY - RADIUS - 3}
                stroke="rgba(22, 24, 26, 0.35)"
                strokeWidth="1"
                transform={`rotate(${deg} ${CX} ${CY})`}
              />
            ))}
          </svg>

          {/* Physical rotary cap */}
          <div
            className="absolute flex h-[34px] w-[34px] items-center justify-center rounded-full border border-[#16181A]/15 bg-[#DFE2DC] shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] md:h-[74px] md:w-[74px]"
            style={{ transform: `rotate(${angle}deg)` }}
          >
            {/* Single industrial orange indicator notch */}
            <span className="absolute top-[3px] h-[7px] w-[2px] bg-[#D84A1B] md:top-[7px] md:h-[14px] md:w-[2.5px]" />
          </div>
        </div>

        <div className="flex min-w-0 flex-1 items-center gap-3 md:flex-col md:items-start md:gap-1">
          <div className="flex shrink-0 flex-col gap-0.5 md:gap-1">
            <span className="hidden text-[13px] tracking-[0.02em] text-[#52575C] md:inline">
              模拟增益
            </span>
            <div className="flex items-baseline gap-1 font-display text-[28px] font-medium leading-none tracking-[-0.03em] text-[#16181A] tabular-nums md:gap-1.5 md:text-[44px]">
              <span>{dialValue}</span>
              <span className="text-[12.5px] font-normal tracking-normal text-[#52575C] md:text-[16px]">
                dB
              </span>
            </div>
            <span className="mt-1 hidden text-[12px] text-[#52575C] md:inline">
              拖动旋钮或微调滑杆同步转动
            </span>
          </div>

          {/* Mobile inline hairline fader */}
          <div className="relative flex min-w-0 flex-1 flex-col gap-1 md:hidden">
            <div className="relative flex h-6 items-center">
              <div className="h-px w-full bg-[#16181A]/18" />
              <div
                className="pointer-events-none absolute left-0 h-[1.5px] origin-left bg-[#16181A]"
                style={{ transform: `scaleX(${dialValue / 100})`, width: '100%' }}
              />
              <div
                className="pointer-events-none absolute h-3 w-[2.5px] -translate-x-1/2 bg-[#D84A1B]"
                style={{ left: `${dialValue}%` }}
              />
              <input
                type="range"
                min={0}
                max={100}
                step={1}
                value={dialValue}
                onChange={handleRangeChange}
                aria-label="模拟增益线性推杆"
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
              />
            </div>
            <div className="flex justify-between text-[10px] text-[#52575C] tabular-nums">
              <span>0</span>
              <span>50</span>
              <span>100</span>
            </div>
          </div>
        </div>
      </div>

      {/* Desktop hairline linear fader synced to same store value */}
      <div className="relative hidden flex-col gap-2 md:flex">
        <div className="relative flex h-6 items-center">
          <div className="h-px w-full bg-[#16181A]/18" />
          <div
            className="pointer-events-none absolute left-0 h-[1.5px] origin-left bg-[#16181A]"
            style={{ transform: `scaleX(${dialValue / 100})`, width: '100%' }}
          />
          <div
            className="pointer-events-none absolute h-3.5 w-[2.5px] -translate-x-1/2 bg-[#D84A1B]"
            style={{ left: `${dialValue}%` }}
          />
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={dialValue}
            onChange={handleRangeChange}
            aria-label="模拟增益线性推杆"
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          />
        </div>
        <div className="flex justify-between text-[11px] text-[#52575C] tabular-nums">
          <span>0</span>
          <span>50</span>
          <span>100</span>
        </div>
      </div>
    </div>
  )
}
