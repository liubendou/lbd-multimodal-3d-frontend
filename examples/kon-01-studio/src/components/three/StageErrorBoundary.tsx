import { Component, type ErrorInfo, type ReactNode } from 'react'

export function HeroFallback({ className = '' }: { className?: string }) {
  return (
    <div
      className={`pointer-events-none relative h-full w-full overflow-hidden bg-[#E8EAE6] ${className}`}
      aria-hidden="true"
    >
      <img
        src="/assets/hero-fallback.webp"
        alt=""
        decoding="async"
        className="h-full w-full object-cover object-center"
      />
    </div>
  )
}

interface StageErrorBoundaryProps {
  children: ReactNode
}

interface StageErrorBoundaryState {
  hasError: boolean
}

export class StageErrorBoundary extends Component<
  StageErrorBoundaryProps,
  StageErrorBoundaryState
> {
  state: StageErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): StageErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Gracefully degraded to static hero-fallback.webp
  }

  render() {
    if (this.state.hasError) {
      return <HeroFallback />
    }
    return this.props.children
  }
}
