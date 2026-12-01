// Genera electron/icon.ico multirresolución desde electron/icon.png.
// Uso: npm run icon:build
import fs from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const ROOT = path.resolve(import.meta.dirname, '..')
const SOURCE = path.join(ROOT, 'electron', 'icon.png')
const TARGET = path.join(ROOT, 'electron', 'icon.ico')
const SIZES = [16, 24, 32, 48, 64, 128, 256]

const pngCache = new Map()

async function pngEntry(size) {
  if (!pngCache.has(size)) {
    pngCache.set(size, await sharp(SOURCE).resize(size, size, { fit: 'cover' }).png().toBuffer())
  }
  return pngCache.get(size)
}

// Entrada BMP (DIB) con 32 bits por píxel y máscara AND opaca.
async function dibEntry(size) {
  const { data } = await sharp(SOURCE)
    .resize(size, size, { fit: 'cover' })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })

  const header = Buffer.alloc(40)
  header.writeUInt32LE(40, 0)
  header.writeInt32LE(size, 4)
  header.writeInt32LE(size * 2, 8) // XOR + AND
  header.writeUInt16LE(1, 12)
  header.writeUInt16LE(32, 14)
  header.writeUInt32LE(size * size * 4, 20)

  const pixels = Buffer.alloc(size * size * 4)
  for (let y = 0; y < size; y++) {
    const srcRow = (size - 1 - y) * size * 4 // BMP se guarda de abajo arriba
    for (let x = 0; x < size; x++) {
      const src = srcRow + x * 4
      const dst = (y * size + x) * 4
      pixels[dst] = data[src + 2] // B
      pixels[dst + 1] = data[src + 1] // G
      pixels[dst + 2] = data[src] // R
      pixels[dst + 3] = data[src + 3] // A
    }
  }

  const maskRowBytes = Math.ceil(size / 8 / 4) * 4
  const mask = Buffer.alloc(maskRowBytes * size)
  return Buffer.concat([header, pixels, mask])
}

const images = []
for (const size of SIZES) {
  images.push({ size, data: await dibEntry(size) })
}
// 256 px se guarda como PNG, como hacen los .ico de Windows Vista en adelante.
images[images.length - 1].data = await pngEntry(256)

const header = Buffer.alloc(6)
header.writeUInt16LE(0, 0)
header.writeUInt16LE(1, 2)
header.writeUInt16LE(images.length, 4)

const directory = Buffer.alloc(16 * images.length)
let offset = header.length + directory.length
images.forEach((image, index) => {
  const entry = index * 16
  directory.writeUInt8(image.size >= 256 ? 0 : image.size, entry)
  directory.writeUInt8(image.size >= 256 ? 0 : image.size, entry + 1)
  directory.writeUInt8(0, entry + 2)
  directory.writeUInt8(0, entry + 3)
  directory.writeUInt16LE(1, entry + 4)
  directory.writeUInt16LE(32, entry + 6)
  directory.writeUInt32LE(image.data.length, entry + 8)
  directory.writeUInt32LE(offset, entry + 12)
  offset += image.data.length
})

const ico = Buffer.concat([header, directory, ...images.map((image) => image.data)])
await fs.writeFile(TARGET, ico)
console.log(`icon.ico: ${SIZES.join(', ')} px (${ico.length} bytes)`)
