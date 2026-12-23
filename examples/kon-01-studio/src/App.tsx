import { KonStage } from './components/three/KonStage'
import { Navbar } from './components/ui/Navbar'
import { HeroSection } from './components/sections/HeroSection'
import { ExplodedSection } from './components/sections/ExplodedSection'
import { CraftSection } from './components/sections/CraftSection'
import { BlueprintSection } from './components/sections/BlueprintSection'
import { Footer } from './components/sections/Footer'
import { useSmoothScroll } from './hooks/useSmoothScroll'

export function App() {
  useSmoothScroll()

  return (
    <div className="relative min-h-screen w-full overflow-x-clip bg-[#E8EAE6] text-[#16181A]">
      {/* Architectural stone base surface */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-20 bg-[#E8EAE6]"
      />
      <div
        aria-hidden="true"
        className="stone-grain pointer-events-none fixed inset-0 -z-10"
      />

      {/* Persistent full-viewport 3D hardware stage (owned by @scene-dev) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
      >
        <KonStage />
      </div>

      <Navbar />

      <main className="relative z-10 w-full">
        <HeroSection />
        <ExplodedSection />
        <CraftSection />
        <BlueprintSection />
      </main>

      <Footer />
    </div>
  )
}

export default App
