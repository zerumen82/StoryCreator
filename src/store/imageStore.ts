import { create } from 'zustand'
import type { ImageAsset } from '../types'
import { generateId } from '../db/database'
import * as db from '../db/repositories'
import * as idb from '../db/idb'
import { useToastStore } from './toastStore'

function reportImageWriteError(error: unknown): void {
  console.error('[images] No se pudo guardar el cambio', error)
  useToastStore.getState().show('No se pudo guardar la imagen. Revisa el espacio disponible.', 'error')
}

export interface ImageState {
  images: ImageAsset[]
  loading: boolean
  init: () => Promise<void>
  addImage: (image: Omit<ImageAsset, 'id' | 'createdAt' | 'updatedAt'>) => Promise<ImageAsset>
  updateImage: (id: string, data: Partial<Pick<ImageAsset, 'dataUrl' | 'caption' | 'prompt' | 'characterIds' | 'locationIds' | 'groupIds' | 'tags'>>) => Promise<void>
  deleteImage: (id: string) => Promise<void>
  getImage: (id: string) => ImageAsset | undefined
}

let imageWriteTail: Promise<void> = Promise.resolve()

function queueImageWrite<T>(work: () => Promise<T>): Promise<T> {
  const operation = imageWriteTail.then(work, work)
  imageWriteTail = operation.then(() => undefined, () => undefined)
  return operation
}

export const useImageStore = create<ImageState>((set, get) => ({
  images: [],
  loading: false,

  init: async () => {
    set({ loading: true })
    try {
      await imageWriteTail
      const rows = (await idb.idbGetAllImages()) as ImageAsset[]
      if (rows && rows.length > 0) {
        set({ images: [...rows].sort((a, b) => b.createdAt - a.createdAt), loading: false })
        return
      }
      // Migracion: si IDB vacio pero localStorage tiene imagenes, migrarlas.
      const legacy = db.getAllImages()
      if (legacy.length > 0) {
        for (const img of legacy) await idb.idbPutImage(img)
        set({ images: legacy, loading: false })
        try { localStorage.removeItem('storycreator:images') } catch { /* ignore */ }
        return
      }
      set({ images: [], loading: false })
    } catch {
      const images = db.getAllImages()
      set({ images, loading: false })
    }
  },

  addImage: (data) => {
    const now = Date.now()
    const image: ImageAsset = {
      id: generateId(),
      dataUrl: data.dataUrl,
      caption: data.caption || '',
      prompt: data.prompt || '',
      characterIds: data.characterIds || [],
      locationIds: data.locationIds || [],
      groupIds: data.groupIds || [],
      tags: data.tags || [],
      createdAt: now,
      updatedAt: now,
    }
    return queueImageWrite(async () => {
      try {
        await idb.idbPutImage(image)
        set((state) => ({ images: [image, ...state.images] }))
        return image
      } catch (error) {
        reportImageWriteError(error)
        throw error
      }
    })
  },

  updateImage: (id, data) => {
    return queueImageWrite(async () => {
      const previous = get().images.find((img) => img.id === id)
      if (!previous) return
      const updated = { ...previous, ...data, updatedAt: Date.now() }
      try {
        await idb.idbPutImage(updated)
        set((state) => ({ images: state.images.map((img) => img.id === id ? updated : img) }))
      } catch (error) {
        reportImageWriteError(error)
        throw error
      }
    })
  },

  deleteImage: (id) => {
    return queueImageWrite(async () => {
      if (!get().images.some((img) => img.id === id)) return
      try {
        await idb.idbDeleteImage(id)
        set((state) => ({ images: state.images.filter((img) => img.id !== id) }))
      } catch (error) {
        reportImageWriteError(error)
        throw error
      }
    })
  },

  getImage: (id) => {
    return get().images.find((img) => img.id === id)
  },
}))
