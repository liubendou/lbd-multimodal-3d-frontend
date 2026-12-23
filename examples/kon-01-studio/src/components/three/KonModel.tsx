import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF, useTexture } from '@react-three/drei'
import * as THREE from 'three'
import type { GLTF } from 'three-stdlib'
import { stageRefs, useStageStore, type FinishId } from '@/lib/stage-store'
import { StudioContactShadow } from './StudioLighting'

const MODEL_PATH = '/models/kon01.glb'
const MODEL_SCALE = 24

interface FinishSpec {
  chassisColor: string
  chassisMetalness: number
  chassisRoughness: number
  baseColor: string
  bumpScale: number
  envMapIntensity: number
}

// metal-roughness.webp mean luminance is ~0.80, so scalar roughness is divided
// by 0.80 to land right on each physical target roughness.
const FINISH_SPECS: Record<FinishId, FinishSpec> = {
  titanium: {
    chassisColor: '#AEB3B8',
    chassisMetalness: 0.86,
    chassisRoughness: 0.30,
    baseColor: '#22262A',
    bumpScale: 0.00045,
    envMapIntensity: 1.18,
  },
  obsidian: {
    chassisColor: '#23262A',
    chassisMetalness: 0.82,
    chassisRoughness: 0.28,
    baseColor: '#141618',
    bumpScale: 0.00042,
    envMapIntensity: 1.32,
  },
  silver: {
    chassisColor: '#D9DCDF',
    chassisMetalness: 0.92,
    chassisRoughness: 0.20,
    baseColor: '#363B40',
    bumpScale: 0.00032,
    envMapIntensity: 1.24,
  },
}

const ROUGHNESS_MAP_MEAN = 0.8

type KonGLTF = GLTF & {
  nodes: Record<string, THREE.Object3D>
  materials: Record<string, THREE.Material>
}

interface NodeSnapshot {
  obj: THREE.Object3D
  basePos: THREE.Vector3
  baseRotY: number
}

function getMesh(obj: THREE.Object3D | undefined): THREE.Mesh | null {
  return obj && (obj as THREE.Mesh).isMesh ? (obj as THREE.Mesh) : null
}

export function KonModel({ reducedMotion }: { reducedMotion: boolean }) {
  const gltf = useGLTF(MODEL_PATH) as unknown as KonGLTF
  const [roughnessTex, bumpTex] = useTexture([
    '/assets/metal-roughness.webp',
    '/assets/metal-bump.webp',
  ])

  const explodeRef = useRef(0)
  const dialAngleRef = useRef(
    THREE.MathUtils.degToRad(135 - (useStageStore.getState().dialValue / 100) * 270)
  )
  const targetChassisColor = useMemo(() => new THREE.Color(), [])
  const targetBaseColor = useMemo(() => new THREE.Color(), [])

  // Clone scene graph safely so StrictMode remounts or hot reloads stay clean
  const sceneClone = useMemo(() => gltf.scene.clone(true), [gltf.scene])

  // Configure repeating linear PBR textures
  useEffect(() => {
    const maps = [roughnessTex, bumpTex]
    maps.forEach((tex) => {
      tex.wrapS = THREE.RepeatWrapping
      tex.wrapT = THREE.RepeatWrapping
      tex.repeat.set(2.5, 2.5)
      tex.anisotropy = 4
      tex.colorSpace = THREE.NoColorSpace
      tex.flipY = false
      tex.needsUpdate = true
    })
  }, [roughnessTex, bumpTex])

  // Build dedicated studio PBR materials and bind to exact glTF nodes
  const rigs = useMemo(() => {
    const initial = FINISH_SPECS[useStageStore.getState().finish]
    const chassisNode = sceneClone.getObjectByName('chassis')
    const baseNode = sceneClone.getObjectByName('base_plate')
    const screenNode = sceneClone.getObjectByName('screen_glass')
    const dialNode = sceneClone.getObjectByName('main_dial')
    const indicatorNode = sceneClone.getObjectByName('dial_indicator')
    const keysGroup = sceneClone.getObjectByName('keys')
    const grillesGroup = sceneClone.getObjectByName('side_grilles')

    const chassisMesh = getMesh(chassisNode)
    const hasChassisVertexColors = Boolean(chassisMesh?.geometry.getAttribute('color'))

    const chassisMat = new THREE.MeshPhysicalMaterial({
      name: 'kon_chassis',
      color: new THREE.Color(initial.chassisColor),
      metalness: initial.chassisMetalness,
      roughness: initial.chassisRoughness / ROUGHNESS_MAP_MEAN,
      roughnessMap: roughnessTex,
      bumpMap: bumpTex,
      bumpScale: initial.bumpScale,
      clearcoat: 0.14,
      clearcoatRoughness: 0.34,
      vertexColors: hasChassisVertexColors,
      envMapIntensity: initial.envMapIntensity,
    })

    const baseMat = new THREE.MeshPhysicalMaterial({
      name: 'kon_base_plate',
      color: new THREE.Color(initial.baseColor),
      metalness: 0.78,
      roughness: 0.36 / ROUGHNESS_MAP_MEAN,
      roughnessMap: roughnessTex,
      bumpMap: bumpTex,
      bumpScale: initial.bumpScale * 0.85,
      envMapIntensity: 0.95,
    })

    const screenMat = new THREE.MeshPhysicalMaterial({
      name: 'kon_screen_glass',
      color: new THREE.Color('#0c1015'),
      metalness: 0.08,
      roughness: 0.06,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      reflectivity: 0.95,
      ior: 1.52,
      transparent: true,
      opacity: 0.91,
      envMapIntensity: 1.55,
    })

    // Radial TANGENT exported from Sculta powers real lathe-turned anisotropic brass
    const dialMat = new THREE.MeshPhysicalMaterial({
      name: 'kon_brushed_brass',
      color: new THREE.Color('#caa868'),
      metalness: 0.92,
      roughness: 0.23,
      anisotropy: 0.68,
      anisotropyRotation: 0,
      clearcoat: 0.12,
      clearcoatRoughness: 0.26,
      envMapIntensity: 1.38,
    })

    const indicatorMat = new THREE.MeshPhysicalMaterial({
      name: 'kon_signal_orange',
      color: new THREE.Color('#D84A1B'),
      emissive: new THREE.Color('#D84A1B'),
      emissiveIntensity: 0.08,
      metalness: 0.1,
      roughness: 0.32,
      clearcoat: 0.22,
      clearcoatRoughness: 0.28,
      envMapIntensity: 0.85,
    })

    const keyMat = new THREE.MeshPhysicalMaterial({
      name: 'kon_graphite_key',
      color: new THREE.Color('#25292d'),
      metalness: 0.18,
      roughness: 0.44,
      clearcoat: 0.08,
      clearcoatRoughness: 0.48,
      envMapIntensity: 0.85,
    })

    const grilleMat = new THREE.MeshPhysicalMaterial({
      name: 'kon_grille_dark',
      color: new THREE.Color('#1a1e22'),
      metalness: 0.82,
      roughness: 0.34,
      envMapIntensity: 1.0,
    })

    const assignMat = (obj: THREE.Object3D | undefined, mat: THREE.Material) => {
      const m = getMesh(obj)
      if (m) m.material = mat
    }

    assignMat(baseNode, baseMat)
    assignMat(chassisNode, chassisMat)
    assignMat(screenNode, screenMat)
    assignMat(dialNode, dialMat)
    assignMat(indicatorNode, indicatorMat)

    const keySnapshots: NodeSnapshot[] = []
    if (keysGroup) {
      for (const name of ['key_1', 'key_2', 'key_3', 'key_4']) {
        const k = keysGroup.getObjectByName(name)
        if (k) {
          assignMat(k, keyMat)
          keySnapshots.push({ obj: k, basePos: k.position.clone(), baseRotY: k.rotation.y })
        }
      }
    }

    const finSnapshots: Array<NodeSnapshot & { side: number }> = []
    if (grillesGroup) {
      grillesGroup.children.forEach((child) => {
        assignMat(child, grilleMat)
        finSnapshots.push({
          obj: child,
          basePos: child.position.clone(),
          baseRotY: child.rotation.y,
          side: child.position.x < 0 ? -1 : 1,
        })
      })
    }

    const snap = (obj: THREE.Object3D | undefined): NodeSnapshot | null =>
      obj ? { obj, basePos: obj.position.clone(), baseRotY: obj.rotation.y } : null

    const materials = [
      chassisMat,
      baseMat,
      screenMat,
      dialMat,
      indicatorMat,
      keyMat,
      grilleMat,
    ]

    return {
      materials,
      chassisMat,
      baseMat,
      basePlate: snap(baseNode),
      chassis: snap(chassisNode),
      screenGlass: snap(screenNode),
      mainDial: snap(dialNode),
      dialIndicator: snap(indicatorNode),
      keys: keySnapshots,
      fins: finSnapshots,
    }
  }, [sceneClone, roughnessTex, bumpTex])

  // Explicitly dispose generated materials on unmount
  useEffect(() => {
    return () => {
      rigs.materials.forEach((mat) => mat.dispose())
    }
  }, [rigs])

  useFrame((_state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05)
    const store = useStageStore.getState()
    const spec = FINISH_SPECS[store.finish]
    const dampSpeed = reducedMotion ? 18 : 6.2

    // 1. Smoothly transition chassis & base plate finish parameters
    targetChassisColor.set(spec.chassisColor)
    targetBaseColor.set(spec.baseColor)

    rigs.chassisMat.color.lerp(targetChassisColor, 1 - Math.exp(-dampSpeed * delta))
    rigs.chassisMat.metalness = THREE.MathUtils.damp(
      rigs.chassisMat.metalness,
      spec.chassisMetalness,
      dampSpeed,
      delta
    )
    rigs.chassisMat.roughness = THREE.MathUtils.damp(
      rigs.chassisMat.roughness,
      spec.chassisRoughness / ROUGHNESS_MAP_MEAN,
      dampSpeed,
      delta
    )
    rigs.chassisMat.bumpScale = THREE.MathUtils.damp(
      rigs.chassisMat.bumpScale,
      spec.bumpScale,
      dampSpeed,
      delta
    )
    rigs.chassisMat.envMapIntensity = THREE.MathUtils.damp(
      rigs.chassisMat.envMapIntensity,
      spec.envMapIntensity,
      dampSpeed,
      delta
    )
    rigs.baseMat.color.lerp(targetBaseColor, 1 - Math.exp(-dampSpeed * delta))

    // 2. Merged exploded-architecture progress (zero React setState)
    // Ensure scroll-driven explode cleanly retracts outside #architecture
    const p = stageRefs.scrollProgress
    const scrollExp = p > 0.52 ? 0 : stageRefs.explodeProgress
    const targetExp = store.explodedManual ? 1 : scrollExp
    explodeRef.current = THREE.MathUtils.damp(
      explodeRef.current,
      targetExp,
      reducedMotion ? 20 : 5.6,
      delta
    )
    const exp = explodeRef.current

    if (rigs.basePlate) {
      rigs.basePlate.obj.position.y = rigs.basePlate.basePos.y - exp * 0.024
    }
    if (rigs.chassis) {
      rigs.chassis.obj.position.y = rigs.chassis.basePos.y
    }
    if (rigs.screenGlass) {
      rigs.screenGlass.obj.position.y = rigs.screenGlass.basePos.y + exp * 0.029
    }

    // 3. Synchronized brass dial & signal-orange indicator rotation (270° sweep)
    // Pointer starts at -Z (12 o'clock): +135° (0 dB) -> 0° (50 dB) -> -135° (100 dB)
    const targetDialRad = THREE.MathUtils.degToRad(135 - (store.dialValue / 100) * 270)
    dialAngleRef.current = THREE.MathUtils.damp(
      dialAngleRef.current,
      targetDialRad,
      reducedMotion ? 20 : 7.5,
      delta
    )
    const expSpin = reducedMotion ? 0 : exp * 0.24

    if (rigs.mainDial) {
      rigs.mainDial.obj.position.y = rigs.mainDial.basePos.y + exp * 0.040
      rigs.mainDial.obj.rotation.y = rigs.mainDial.baseRotY + dialAngleRef.current + expSpin
    }
    if (rigs.dialIndicator) {
      rigs.dialIndicator.obj.position.y = rigs.dialIndicator.basePos.y + exp * 0.049
      rigs.dialIndicator.obj.rotation.y =
        rigs.dialIndicator.baseRotY + dialAngleRef.current + expSpin
    }

    // 4. Staggered mechanical keys & subtle outward grille fan during explode
    rigs.keys.forEach((k, idx) => {
      k.obj.position.y = k.basePos.y + exp * (0.017 + idx * 0.0032)
    })
    rigs.fins.forEach((fin) => {
      fin.obj.position.x = fin.basePos.x + fin.side * exp * 0.012
    })
  })

  return (
    <group>
      <primitive object={sceneClone} scale={MODEL_SCALE} />
      <StudioContactShadow />
    </group>
  )
}

useGLTF.preload(MODEL_PATH)
