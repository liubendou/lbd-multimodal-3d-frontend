import { create } from 'zustand'

export type FinishId = 'titanium' | 'obsidian' | 'silver'
export type CameraPreset = 'hero' | 'exploded' | 'dial' | 'blueprint'

export const stageRefs = {
  scrollProgress: 0,
  pointerX: 0,
  pointerY: 0,
  explodeProgress: 0,
  sectionIndex: 0,
}

export interface StageStore {
  finish: FinishId
  setFinish: (f: FinishId) => void
  preset: CameraPreset
  setPreset: (p: CameraPreset) => void
  dialValue: number
  setDialValue: (v: number) => void
  explodedManual: boolean
  setExplodedManual: (v: boolean) => void
  webglFailed: boolean
  setWebglFailed: (v: boolean) => void
}

export const useStageStore = create<StageStore>((set) => ({
  finish: 'titanium',
  setFinish: (finish) => set({ finish }),
  preset: 'hero',
  setPreset: (preset) => set({ preset }),
  dialValue: 64,
  setDialValue: (v) => set({ dialValue: Math.max(0, Math.min(100, Math.round(v))) }),
  explodedManual: false,
  setExplodedManual: (explodedManual) => set({ explodedManual }),
  webglFailed: false,
  setWebglFailed: (webglFailed) => set({ webglFailed }),
}))
