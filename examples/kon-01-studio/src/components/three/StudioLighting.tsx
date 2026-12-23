import { useEffect, useMemo } from 'react'
import { Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'

export function StudioLighting() {
  return (
    <>
      {/* Primary soft studio key aligned with Visual Bible: top-left 45° */}
      <directionalLight
        position={[-5.5, 7.8, 4.8]}
        intensity={1.75}
        color="#fffaf2"
      />
      {/* Subtle cool cyan-grey rim from back-right to trace hardware bevels */}
      <directionalLight
        position={[6.2, 3.4, -5.2]}
        intensity={0.95}
        color="#cfe8f6"
      />
      {/* Gentle stone-surface ambient bounce */}
      <hemisphereLight args={['#f4f5f2', '#c8cdc9', 0.55]} />
      <ambientLight intensity={0.28} color="#f0f1ee" />

      {/* Virtual photography studio softboxes — baked once (frames={1}) */}
      <Environment resolution={256} frames={1}>
        {/* Oversized top-left main softbox for crisp architectural reflections */}
        <Lightformer
          form="rect"
          intensity={2.4}
          position={[-4.5, 6.2, 3.2]}
          rotation={[Math.PI * 0.36, 0.35, -0.18]}
          scale={[11, 5.2, 1]}
          color="#fffdf8"
        />
        {/* Clean overhead strip softbox to trace top chamfers & smoked glass */}
        <Lightformer
          form="rect"
          intensity={1.6}
          position={[0.6, 7.5, -1.0]}
          rotation={[Math.PI / 2, 0, 0.2]}
          scale={[10, 2.2, 1]}
          color="#f7f9fb"
        />
        {/* Soft front-left neutral fill */}
        <Lightformer
          form="circle"
          intensity={1.15}
          position={[-6.5, 1.8, 5.2]}
          rotation={[0, Math.PI * 0.38, 0]}
          scale={5.5}
          color="#eef0ec"
        />
        {/* Cool ice-blue back-right contour ring (separates dark obsidian edges) */}
        <Lightformer
          form="ring"
          intensity={1.9}
          position={[6.5, 2.2, -4.8]}
          rotation={[0, -Math.PI * 0.62, 0]}
          scale={7}
          color="#9ad4f2"
        />
        {/* Subtle stone floor bounce so exploded undersides keep readable detail */}
        <Lightformer
          form="rect"
          intensity={0.9}
          position={[0, -4.5, 0.5]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[16, 16, 1]}
          color="#e2e5df"
        />
      </Environment>
    </>
  )
}

function createSoftShadowTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null
  const size = 512
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  ctx.clearRect(0, 0, size, size)
  const cx = size / 2
  const cy = size / 2

  // Smooth rounded-ellipse falloff reaching strictly 0 alpha before canvas edges
  const grad = ctx.createRadialGradient(cx, cy, size * 0.06, cx, cy, size * 0.44)
  grad.addColorStop(0.0, 'rgba(24, 27, 30, 0.92)')
  grad.addColorStop(0.32, 'rgba(26, 29, 32, 0.62)')
  grad.addColorStop(0.62, 'rgba(30, 33, 36, 0.24)')
  grad.addColorStop(0.84, 'rgba(34, 38, 42, 0.05)')
  grad.addColorStop(1.0, 'rgba(34, 38, 42, 0.0)')

  ctx.save()
  ctx.translate(cx, cy)
  ctx.scale(1.04, 0.88)
  ctx.translate(-cx, -cy)
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, size, size)
  ctx.restore()

  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.ClampToEdgeWrapping
  tex.wrapT = THREE.ClampToEdgeWrapping
  tex.minFilter = THREE.LinearMipmapLinearFilter
  tex.magFilter = THREE.LinearFilter
  tex.needsUpdate = true
  return tex
}

export function StudioContactShadow() {
  const shadowTex = useMemo(() => createSoftShadowTexture(), [])

  useEffect(() => {
    return () => {
      shadowTex?.dispose()
    }
  }, [shadowTex])

  if (!shadowTex) return null

  return (
    <group renderOrder={-1}>
      {/* Tight ambient-occlusion contact shadow directly under base_plate (3.36 × 2.11 footprint) */}
      <mesh position={[0.02, -0.008, 0.02]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4.45, 3.05]} />
        <meshBasicMaterial
          map={shadowTex}
          transparent
          opacity={0.34}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      {/* Diffused softbox shadow cast slightly down-right opposite top-left 45° key light */}
      <mesh position={[0.32, -0.014, 0.24]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[5.9, 4.35]} />
        <meshBasicMaterial
          map={shadowTex}
          transparent
          opacity={0.18}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </group>
  )
}
