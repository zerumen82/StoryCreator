import type { ImageAsset } from '../types'

const LAYOUT = {
  width: 800,
  height: 500,
  imageAreaHeight: 360,
  maxPhotos: 4,
  loadTimeoutMs: 10000,
} as const

export function selectReferenceImages(
  images: ImageAsset[], characterIds: string[], locationId: string, groupId: string
): ImageAsset[] {
  return images.filter((image) =>
    characterIds.some((id) => image.characterIds?.includes(id)) ||
    (locationId && image.locationIds?.includes(locationId)) ||
    (groupId && image.groupIds?.includes(groupId))
  )
}

function loadPhoto(source: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const photo = new Image()
    let settled = false
    const finish = (result: HTMLImageElement | null) => {
      if (settled) return
      settled = true
      clearTimeout(timeout)
      resolve(result)
    }
    const timeout = setTimeout(() => finish(null), LAYOUT.loadTimeoutMs)
    photo.crossOrigin = 'anonymous'
    photo.onload = () => finish(photo)
    photo.onerror = () => finish(null)
    photo.src = source
  })
}

function drawCover(
  ctx: CanvasRenderingContext2D, photo: HTMLImageElement,
  x: number, y: number, width: number, height: number
): void {
  const ratio = Math.max(width / photo.width, height / photo.height)
  const sourceWidth = width / ratio
  const sourceHeight = height / ratio
  ctx.drawImage(
    photo, (photo.width - sourceWidth) / 2, (photo.height - sourceHeight) / 2,
    sourceWidth, sourceHeight, x, y, width, height
  )
}

function splitLongWord(ctx: CanvasRenderingContext2D, word: string, maxWidth: number): string[] {
  if (ctx.measureText(word).width <= maxWidth) return [word]
  const chunks: string[] = []
  let current = ''
  for (const ch of word) {
    const candidate = current + ch
    if (current && ctx.measureText(candidate).width > maxWidth) {
      chunks.push(current)
      current = ch
    } else {
      current = candidate
    }
  }
  if (current) chunks.push(current)
  return chunks
}

function captionLines(
  ctx: CanvasRenderingContext2D, caption: string, maxWidth: number, maxLines: number
): { lines: string[]; truncated: boolean } {
  const words = caption.trim().split(/\s+/).filter(Boolean).flatMap((w) => splitLongWord(ctx, w, maxWidth))
  const allLines: string[] = []
  let line = ''
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word
    if (line && ctx.measureText(candidate).width > maxWidth) {
      allLines.push(line)
      line = word
    } else {
      line = candidate
    }
  }
  if (line) allLines.push(line)
  const truncated = allLines.length > maxLines
  const lines = allLines.slice(0, maxLines)
  if (truncated && lines.length > 0) {
    let last = lines[lines.length - 1]
    while (last && ctx.measureText(`${last}…`).width > maxWidth) last = last.slice(0, -1)
    lines[lines.length - 1] = `${last.trimEnd()}…`
  }
  return { lines, truncated }
}

async function loadReferencePhotos(
  references: Pick<ImageAsset, 'dataUrl'>[],
  maxPhotos: number
): Promise<HTMLImageElement[]> {
  const sorted = references
    .filter((image) => image.dataUrl)
    .sort((a, b) => Number(b.dataUrl.startsWith('data:')) - Number(a.dataUrl.startsWith('data:')))
  const loaded: HTMLImageElement[] = []
  let index = 0
  while (index < sorted.length && loaded.length < maxPhotos) {
    const batch = sorted.slice(index, index + (maxPhotos - loaded.length))
    index += batch.length
    const results = await Promise.all(batch.map((image) => loadPhoto(image.dataUrl)))
    for (const photo of results) {
      if (photo) loaded.push(photo)
    }
  }
  return loaded.slice(0, maxPhotos)
}

export async function composeCaptionImage(input: {
  caption: string
  entityNames: string[]
  references: Pick<ImageAsset, 'dataUrl'>[]
}): Promise<{ dataUrl: string; usedReferences: number; captionTruncated: boolean }> {
  const canvas = document.createElement('canvas')
  canvas.width = LAYOUT.width
  canvas.height = LAYOUT.height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('No se pudo crear el lienzo de composición')

  ctx.fillStyle = '#1a1033'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  const loaded = await loadReferencePhotos(input.references, LAYOUT.maxPhotos)

  if (loaded.length > 0) {
    const columns = loaded.length === 1 ? 1 : 2
    const rows = Math.ceil(loaded.length / columns)
    const tileWidth = canvas.width / columns
    const tileHeight = LAYOUT.imageAreaHeight / rows
    loaded.forEach((photo, index) => {
      drawCover(ctx, photo, (index % columns) * tileWidth, Math.floor(index / columns) * tileHeight, tileWidth, tileHeight)
    })
    ctx.fillStyle = '#120c25'
    ctx.fillRect(0, LAYOUT.imageAreaHeight, canvas.width, canvas.height - LAYOUT.imageAreaHeight)
  }

  ctx.fillStyle = '#ffffff'
  ctx.textAlign = 'center'
  ctx.font = 'bold 24px Georgia, serif'
  const caption = captionLines(ctx, input.caption, canvas.width - 60, 3)
  const firstLineY = loaded.length > 0 ? 395 : 200
  caption.lines.forEach((line, index) => {
    ctx.fillText(line, canvas.width / 2, firstLineY + index * 28)
  })
  if (input.entityNames.length > 0) {
    ctx.fillStyle = '#c4b5fd'
    ctx.font = '16px Arial, sans-serif'
    ctx.fillText(input.entityNames.join(', '), canvas.width / 2, loaded.length > 0 ? 485 : 295, canvas.width - 60)
  }

  return { dataUrl: canvas.toDataURL('image/png'), usedReferences: loaded.length, captionTruncated: caption.truncated }
}
