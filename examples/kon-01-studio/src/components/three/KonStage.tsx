import { Suspense, useEffect, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { stageRefs, useStageStore } from '@/lib/stage-store'
import { KonModel } from './KonModel'
import { StudioLighting } from './StudioLighting'
import { HeroFallback, StageErrorBoundary } from './StageErrorBoundary'

function smooth01(t: number): number {
  const x = Math.max(0, Math.min(1, t))
  return x * x * (3 - 2 * x)
}

function lerpNum(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

interface Pose {
  camPos: [number, number, number]
  lookAt: [number, number, number]
  modelPos: [number, number, number]
  modelRot: [number, number, number]
  scale: number
}

const DESKTOP_POSES: Record<'hero' | 'exploded' | 'craft' | 'out', Pose> = {
  // Lower-right 3/4 view matching hero-fallback.webp; upper-left left open for headline
  hero: {
    camPos: [0.0, 2.65, 5.75],
    lookAt: [0.0, -0.05, 0.0],
    modelPos: [0.95, -0.35, 0.12],
    modelRot: [0.05, -0.44, 0.0],
    scale: 1.0,
  },
  // Left-of-center oblique angle cleanly separating all exploded layers opposite right text
  exploded: {
    camPos: [0.0, 2.2, 6.45],
    lookAt: [0.0, 0.18, 0.0],
    modelPos: [-1.12, -0.32, 0.0],
    modelRot: [0.08, 0.36, 0.0],
    scale: 0.9,
  },
  // Pulled back & pushed right so full body + brass dial + orange indicator stay 100% clear of left text & top edge
  craft: {
    camPos: [0.0, 3.15, 6.35],
    lookAt: [0.0, -0.05, 0.0],
    modelPos: [1.28, -0.18, 0.0],
    modelRot: [0.16, -0.32, 0.0],
    scale: 0.88,
  },
  // Cleanly lowered and faded out well before the blueprint SVG band
  out: {
    camPos: [0.0, 3.15, 6.6],
    lookAt: [0.0, 0.0, 0.0],
    modelPos: [1.1, -1.9, -0.3],
    modelRot: [0.12, -0.3, 0.0],
    scale: 0.82,
  },
}

const MOBILE_POSES: Record<'hero' | 'exploded' | 'craft' | 'out', Pose> = {
  // Lower-half centerpiece with generous breathing margins on 9:16 & 390×844
  hero: {
    camPos: [0.0, 4.05, 8.6],
    lookAt: [0.0, 0.0, 0.0],
    modelPos: [0.0, -0.82, 0.0],
    modelRot: [0.1, -0.32, 0.0],
    scale: 0.66,
  },
  // Full exploded stack sits cleanly in lower 48%..86% below top transparent controls
  exploded: {
    camPos: [0.0, 3.35, 9.6],
    lookAt: [0.0, 0.0, 0.0],
    modelPos: [-0.06, -1.48, 0.0],
    modelRot: [0.08, 0.28, 0.0],
    scale: 0.65,
  },
  // Assembled chassis + radial brass dial showcased cleanly below craft controls
  craft: {
    camPos: [0.0, 4.45, 8.5],
    lookAt: [0.0, 0.0, 0.0],
    modelPos: [0.0, -1.08, 0.0],
    modelRot: [0.16, -0.22, 0.0],
    scale: 0.68,
  },
  out: {
    camPos: [0.0, 4.2, 9.2],
    lookAt: [0.0, 0.0, 0.0],
    modelPos: [0.0, -2.4, -0.2],
    modelRot: [0.1, -0.2, 0.0],
    scale: 0.54,
  },
}

function interpolatePose(a: Pose, b: Pose, t: number): Pose {
  return {
    camPos: [
      lerpNum(a.camPos[0], b.camPos[0], t),
      lerpNum(a.camPos[1], b.camPos[1], t),
      lerpNum(a.camPos[2], b.camPos[2], t),
    ],
    lookAt: [
      lerpNum(a.lookAt[0], b.lookAt[0], t),
      lerpNum(a.lookAt[1], b.lookAt[1], t),
      lerpNum(a.lookAt[2], b.lookAt[2], t),
    ],
    modelPos: [
      lerpNum(a.modelPos[0], b.modelPos[0], t),
      lerpNum(a.modelPos[1], b.modelPos[1], t),
      lerpNum(a.modelPos[2], b.modelPos[2], t),
    ],
    modelRot: [
      lerpNum(a.modelRot[0], b.modelRot[0], t),
      lerpNum(a.modelRot[1], b.modelRot[1], t),
      lerpNum(a.modelRot[2], b.modelRot[2], t),
    ],
    scale: lerpNum(a.scale, b.scale, t),
  }
}

function getTargetPose(p: number, isMobile: boolean): Pose {
  const table = isMobile ? MOBILE_POSES : DESKTOP_POSES
  if (p <= 0.34) {
    return interpolatePose(table.hero, table.exploded, smooth01(p / 0.34))
  }
  if (p <= 0.66) {
    return interpolatePose(table.exploded, table.craft, smooth01((p - 0.34) / 0.32))
  }
  return interpolatePose(table.craft, table.out, smooth01((p - 0.66) / 0.24))
}

function StageRig({
  reducedMotion,
  wrapperRef,
}: {
  reducedMotion: boolean
  wrapperRef: React.RefObject<HTMLDivElement | null>
}) {
  const modelGroupRef = useRef<THREE.Group>(null)
  const lookTargetRef = useRef(new THREE.Vector3(0, -0.05, 0))
  const { camera, size } = useThree()

  useFrame((_state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05)
    const p = stageRefs.scrollProgress
    const aspect = size.width / Math.max(1, size.height)
    const isMobile = size.width < 820 || aspect < 0.85
    const pose = getTargetPose(p, isMobile)
    const dampLambda = reducedMotion ? 16 : 4.2

    const px = reducedMotion ? 0 : stageRefs.pointerX
    const py = reducedMotion ? 0 : stageRefs.pointerY

    // Camera choreography + subtle pointer parallax
    camera.position.x = THREE.MathUtils.damp(
      camera.position.x,
      pose.camPos[0] + px * 0.22,
      dampLambda,
      delta
    )
    camera.position.y = THREE.MathUtils.damp(
      camera.position.y,
      pose.camPos[1] + py * 0.14,
      dampLambda,
      delta
    )
    camera.position.z = THREE.MathUtils.damp(
      camera.position.z,
      pose.camPos[2],
      dampLambda,
      delta
    )

    lookTargetRef.current.x = THREE.MathUtils.damp(
      lookTargetRef.current.x,
      pose.lookAt[0],
      dampLambda,
      delta
    )
    lookTargetRef.current.y = THREE.MathUtils.damp(
      lookTargetRef.current.y,
      pose.lookAt[1],
      dampLambda,
      delta
    )
    lookTargetRef.current.z = THREE.MathUtils.damp(
      lookTargetRef.current.z,
      pose.lookAt[2],
      dampLambda,
      delta
    )
    camera.lookAt(lookTargetRef.current)

    // Hardware rig placement & gentle tactile tilt toward pointer
    if (modelGroupRef.current) {
      modelGroupRef.current.position.x = THREE.MathUtils.damp(
        modelGroupRef.current.position.x,
        pose.modelPos[0],
        dampLambda,
        delta
      )
      modelGroupRef.current.position.y = THREE.MathUtils.damp(
        modelGroupRef.current.position.y,
        pose.modelPos[1],
        dampLambda,
        delta
      )
      modelGroupRef.current.position.z = THREE.MathUtils.damp(
        modelGroupRef.current.position.z,
        pose.modelPos[2],
        dampLambda,
        delta
      )

      modelGroupRef.current.rotation.x = THREE.MathUtils.damp(
        modelGroupRef.current.rotation.x,
        pose.modelRot[0] - py * 0.055,
        dampLambda,
        delta
      )
      modelGroupRef.current.rotation.y = THREE.MathUtils.damp(
        modelGroupRef.current.rotation.y,
        pose.modelRot[1] + px * 0.095,
        dampLambda,
        delta
      )
      modelGroupRef.current.rotation.z = THREE.MathUtils.damp(
        modelGroupRef.current.rotation.z,
        pose.modelRot[2],
        dampLambda,
        delta
      )

      // Dynamic portrait width guard guarantees zero horizontal clipping on narrow screens
      let targetScale = pose.scale
      if (isMobile) {
        const dist = Math.hypot(pose.camPos[0], pose.camPos[1], pose.camPos[2])
        const halfVisibleW = dist * Math.tan(THREE.MathUtils.degToRad(17)) * aspect
        const maxFitScale = (halfVisibleW * 0.78) / 2.02
        targetScale = Math.min(targetScale, maxFitScale)
      }

      const s = THREE.MathUtils.damp(
        modelGroupRef.current.scale.x,
        targetScale,
        dampLambda,
        delta
      )
      modelGroupRef.current.scale.setScalar(s)
    }

    // Fade canvas wrapper completely before the Blueprint band (0.70..0.82) so no ghost shows behind Navbar
    if (wrapperRef.current) {
      const fadeOut = p <= 0.70 ? 1 : 1 - smooth01((p - 0.70) / 0.12)
      wrapperRef.current.style.opacity = fadeOut.toFixed(3)
      wrapperRef.current.style.visibility = fadeOut <= 0.005 ? 'hidden' : 'visible'
    }
  })

  return (
    <group ref={modelGroupRef} position={[0.95, -0.35, 0.12]} rotation={[0.05, -0.44, 0]}>
      <KonModel reducedMotion={reducedMotion} />
    </group>
  )
}

function detectWebGLAvailable(): boolean {
  if (typeof window === 'undefined') return true
  try {
    const canvas = document.createElement('canvas')
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    )
  } catch {
    return false
  }
}

export function KonStage() {
  const webglFailed = useStageStore((s) => s.webglFailed)
  const setWebglFailed = useStageStore((s) => s.setWebglFailed)
  const wrapperRef = useRef<HTMLDivElement>(null)
  const canvasElRef = useRef<HTMLCanvasElement | null>(null)
  const cleanupRef = useRef<(() => void) | null>(null)
  const [reducedMotion, setReducedMotion] = useState(false)

  useEffect(() => {
    if (!detectWebGLAvailable()) {
      setWebglFailed(true)
    }

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReducedMotion(mq.matches)
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches)
    mq.addEventListener('change', onChange)

    return () => {
      mq.removeEventListener('change', onChange)
      cleanupRef.current?.()
      cleanupRef.current = null
      canvasElRef.current = null
    }
  }, [setWebglFailed])

  if (webglFailed) {
    return (
      <div className="pointer-events-none relative h-full w-full">
        <HeroFallback />
      </div>
    )
  }

  return (
    <div
      ref={wrapperRef}
      className="pointer-events-none relative h-full w-full will-change-[opacity]"
    >
      <StageErrorBoundary>
        <Suspense fallback={<HeroFallback />}>
          <Canvas
            dpr={[1, 1.75]}
            camera={{ position: [0, 2.65, 5.75], fov: 34, near: 0.1, far: 40 }}
            gl={{
              antialias: true,
              alpha: true,
              powerPreference: 'high-performance',
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.08,
            }}
            className="pointer-events-none h-full w-full"
            onCreated={({ gl }) => {
              gl.setClearColor(0x000000, 0)
              const el = gl.domElement
              canvasElRef.current = el
              const onLost = (e: Event) => {
                e.preventDefault()
                setWebglFailed(true)
              }
              cleanupRef.current?.()
              el.addEventListener('webglcontextlost', onLost, false)
              cleanupRef.current = () => {
                el.removeEventListener('webglcontextlost', onLost, false)
              }
            }}
          >
            <StudioLighting />
            <StageRig reducedMotion={reducedMotion} wrapperRef={wrapperRef} />
          </Canvas>
        </Suspense>
      </StageErrorBoundary>
    </div>
  )
}
