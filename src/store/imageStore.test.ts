import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useImageStore } from './imageStore'
import { useToastStore } from './toastStore'
import * as idb from '../db/idb'
import type { ImageAsset } from '../types'

vi.mock('../db/idb', () => ({
  idbPutImage: vi.fn(),
  idbDeleteImage: vi.fn(),
  idbGetAllImages: vi.fn(),
}))

const sample: ImageAsset = {
  id: 'saved-image', dataUrl: 'data:image/png;base64,AA==', caption: 'Anterior',
  prompt: '', characterIds: [], locationIds: [], groupIds: [], tags: [],
  createdAt: 1, updatedAt: 1,
}

beforeEach(() => {
  useImageStore.setState({ images: [] })
  useToastStore.setState({ toasts: [] })
  vi.mocked(idb.idbPutImage).mockReset()
  vi.mocked(idb.idbDeleteImage).mockReset()
})

describe('image persistence failure', () => {
  it('rolls back an image that could not be saved', async () => {
    vi.mocked(idb.idbPutImage).mockRejectedValue(new Error('disk full'))
    const operation = useImageStore.getState().addImage({ dataUrl: sample.dataUrl, caption: 'Nueva', prompt: '', characterIds: [], locationIds: [], groupIds: [], tags: [] })
    await expect(operation).rejects.toThrow('disk full')
    expect(useImageStore.getState().images).toHaveLength(0)
    expect(useToastStore.getState().toasts.some((toast) => toast.type === 'error')).toBe(true)
  })

  it('restores the prior image when an update fails', async () => {
    vi.mocked(idb.idbPutImage).mockRejectedValue(new Error('disk full'))
    useImageStore.setState({ images: [sample] })
    await expect(useImageStore.getState().updateImage(sample.id, { caption: 'Cambio' })).rejects.toThrow('disk full')
    expect(useImageStore.getState().images[0].caption).toBe('Anterior')
  })

  it('restores an image when deletion fails', async () => {
    vi.mocked(idb.idbDeleteImage).mockRejectedValue(new Error('disk full'))
    useImageStore.setState({ images: [sample] })
    await expect(useImageStore.getState().deleteImage(sample.id)).rejects.toThrow('disk full')
    expect(useImageStore.getState().images).toHaveLength(1)
  })

  it('serializes writes so a later update cannot be overwritten by an earlier save', async () => {
    let releaseFirst!: () => void
    const firstWrite = new Promise<void>((resolve) => { releaseFirst = resolve })
    vi.mocked(idb.idbPutImage).mockReturnValueOnce(firstWrite).mockResolvedValue(undefined)
    const added = useImageStore.getState().addImage({ dataUrl: sample.dataUrl, caption: 'Nueva', prompt: '', characterIds: [], locationIds: [], groupIds: [], tags: [] })
    await vi.waitFor(() => expect(vi.mocked(idb.idbPutImage).mock.calls).toHaveLength(1))
    const imageId = (vi.mocked(idb.idbPutImage).mock.calls[0][0] as ImageAsset).id
    const update = useImageStore.getState().updateImage(imageId, { caption: 'Final' })
    expect(vi.mocked(idb.idbPutImage).mock.calls).toHaveLength(1)
    releaseFirst()
    await Promise.all([added, update])
    expect(vi.mocked(idb.idbPutImage).mock.calls).toHaveLength(2)
    expect(useImageStore.getState().images[0].caption).toBe('Final')
  })
})
