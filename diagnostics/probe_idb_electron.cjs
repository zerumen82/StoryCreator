const { app, BrowserWindow } = require('electron')

app.whenReady().then(async () => {
  const window = new BrowserWindow({
    show: false,
    webPreferences: {
      partition: `probe-idb-${process.pid}`,
      contextIsolation: true,
      nodeIntegration: false,
    },
  })
  try {
    await window.loadURL('http://127.0.0.1:5173')
    const result = await window.webContents.executeJavaScript(`(async () => {
      const { idbPutImage, idbGetAllImages, idbDeleteImage } = await import('/src/db/idb.ts')
      const id = 'probe-' + crypto.randomUUID()
      const image = { id, dataUrl: 'data:image/png;base64,AA==', caption: 'Prueba IndexedDB real' }
      await idbPutImage(image)
      const stored = (await idbGetAllImages()).find((entry) => entry.id === id)
      await idbDeleteImage(id)
      const remains = (await idbGetAllImages()).some((entry) => entry.id === id)
      return { stored: !!stored, caption: stored?.caption, remains }
    })()`)
    console.log(JSON.stringify(result))
    if (!result.stored || result.caption !== 'Prueba IndexedDB real' || result.remains) {
      throw new Error('La escritura, lectura o limpieza de IndexedDB falló')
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
