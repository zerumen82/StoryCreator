// Loads the real Vite module in hidden Electron Chromium and checks a pixel
// from a linked reference photo in the resulting composition.
const { app, BrowserWindow } = require('electron')

app.whenReady().then(async () => {
  const window = new BrowserWindow({ show: false, webPreferences: { contextIsolation: true, nodeIntegration: false } })
  try {
    await window.loadURL('http://127.0.0.1:5173')
    const result = await window.webContents.executeJavaScript(`(async () => {
      const { composeCaptionImage } = await import('/src/utils/composeCaptionImage.ts')
      const reference = document.createElement('canvas')
      reference.width = 20
      reference.height = 20
      const referenceContext = reference.getContext('2d')
      referenceContext.fillStyle = '#ff0000'
      referenceContext.fillRect(0, 0, 20, 20)
      const composed = await composeCaptionImage({
        caption: 'Prueba real', entityNames: ['Ana'],
        references: [{ dataUrl: reference.toDataURL('image/png') }],
      })
      const output = new Image()
      output.src = composed.dataUrl
      await output.decode()
      const check = document.createElement('canvas')
      check.width = 800
      check.height = 500
      const context = check.getContext('2d')
      context.drawImage(output, 0, 0)
      const pixel = Array.from(context.getImageData(400, 100, 1, 1).data)
      return { usedReferences: composed.usedReferences, pixel, pngBytes: Math.round(composed.dataUrl.length * 0.75) }
    })()`)
    console.log(JSON.stringify(result))
    if (result.usedReferences !== 1 || result.pixel[0] < 240 || result.pixel[1] > 20 || result.pixel[2] > 20) {
      throw new Error('La foto de referencia no aparece en el lienzo')
    }
    window.destroy()
    app.quit()
  } catch (error) {
    console.error(error)
    window.destroy()
    app.exit(1)
  }
}).catch((error) => {
  console.error(error)
  app.exit(1)
})
