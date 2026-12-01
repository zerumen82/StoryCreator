import { afterEach, describe, expect, it, vi } from 'vitest'
import { composeCaptionImage, selectReferenceImages } from './composeCaptionImage.ts'

afterEach(() => vi.restoreAllMocks())

describe('caption image composition', () => {
  it('selects references linked through characters, locations and groups', () => {
    const images = [
      { id: 'character', characterIds: ['c1'], locationIds: [], groupIds: [] },
      { id: 'location', characterIds: [], locationIds: ['l1'], groupIds: [] },
      { id: 'group', characterIds: [], locationIds: [], groupIds: ['g1'] },
      { id: 'other', characterIds: ['c2'], locationIds: [], groupIds: [] },
    ]
    expect(selectReferenceImages(images, ['c1'], 'l1', 'g1').map((image) => image.id)).toEqual([
      'character', 'location', 'group',
    ])
  })

  it('draws the associated photo instead of only its count', async () => {
    const drawImage = vi.fn()
    const context = {
      fillRect: vi.fn(), fillText: vi.fn(), drawImage,
      measureText: vi.fn().mockReturnValue({ width: 100 }),
      save: vi.fn(), restore: vi.fn(), beginPath: vi.fn(), rect: vi.fn(), clip: vi.fn(),
    }
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context)
    vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue('data:image/png;base64,AA==')
    const OriginalImage = window.Image
    class LoadedImage {
      width = 100
      height = 100
      set src(_value) { queueMicrotask(() => this.onload?.()) }
    }
    window.Image = LoadedImage
    try {
      const result = await composeCaptionImage({
        caption: 'Un encuentro', entityNames: ['Ana'],
        references: [{ id: 'photo', dataUrl: 'data:image/png;base64,AA==' }],
      })
      expect(result.usedReferences).toBe(1)
      expect(drawImage).toHaveBeenCalledOnce()
      expect(result.dataUrl).toMatch(/^data:image\/png/)
    } finally {
      window.Image = OriginalImage
    }
  })

  it('marks a long caption as truncated instead of silently losing text', async () => {
    const context = {
      fillRect: vi.fn(), fillText: vi.fn(), drawImage: vi.fn(),
      measureText: vi.fn((text) => ({ width: text.length * 12 })),
    }
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context)
    vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue('data:image/png;base64,AA==')
    const result = await composeCaptionImage({
      caption: 'Esta frase es demasiado larga para una sola línea. '.repeat(20),
      entityNames: [], references: [],
    })
    expect(result.captionTruncated).toBe(true)
    expect(context.fillText.mock.calls.some(([text]) => String(text).endsWith('…'))).toBe(true)
  })

  it('keeps trying valid references even when the first 12 candidates fail to load', async () => {
    const drawImage = vi.fn()
    const context = {
      fillRect: vi.fn(), fillText: vi.fn(), drawImage,
      measureText: vi.fn().mockReturnValue({ width: 100 }),
    }
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context)
    vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue('data:image/png;base64,AA==')
    const OriginalImage = window.Image
    class SelectiveImage {
      width = 100
      height = 100
      set src(value) {
        queueMicrotask(() => {
          if (value.includes('valid')) this.onload?.()
          else this.onerror?.()
        })
      }
    }
    window.Image = SelectiveImage
    try {
      const broken = Array.from({ length: 12 }, (_, index) => ({
        id: `broken-${index}`,
        dataUrl: `data:image/png;base64,broken-${index}`,
      }))
      const result = await composeCaptionImage({
        caption: 'Foto válida después de 12 fallos',
        entityNames: [],
        references: [...broken, { id: 'valid-13', dataUrl: 'data:image/png;base64,valid' }],
      })
      expect(result.usedReferences).toBe(1)
      expect(drawImage).toHaveBeenCalledOnce()
    } finally {
      window.Image = OriginalImage
    }
  })

  it('wraps and truncates a single ultra-long word without overflowing the canvas', async () => {
    const context = {
      fillRect: vi.fn(), fillText: vi.fn(), drawImage: vi.fn(),
      measureText: vi.fn((text) => ({ width: text.length * 12 })),
    }
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context)
    vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue('data:image/png;base64,AA==')
    const result = await composeCaptionImage({
      caption: 'A'.repeat(250),
      entityNames: [],
      references: [],
    })
    expect(result.captionTruncated).toBe(true)
    const drawnLines = context.fillText.mock.calls.map(([text]) => String(text))
    expect(drawnLines.length).toBe(3)
    expect(drawnLines.every((line) => line.length * 12 <= 740)).toBe(true)
    expect(drawnLines[2].endsWith('…')).toBe(true)
  })
})
