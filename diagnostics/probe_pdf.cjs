// Real Electron PDF smoke test. It creates a hidden print window and writes
// the resulting PDF to the operating system's temporary directory.
const { app, BrowserWindow } = require('electron')
const fs = require('fs')
const os = require('os')
const path = require('path')
const { exportPdf } = require('../electron/pdf')

app.whenReady().then(async () => {
  const outputPath = path.join(os.tmpdir(), `storycreator-pdf-probe-${process.pid}.pdf`)
  const result = await exportPdf({
    html: '<!doctype html><html><body><h1>StoryCreator PDF</h1><p>Prueba real.</p></body></html>',
    title: 'StoryCreator PDF',
    owner: null,
    BrowserWindow,
    dialog: { showSaveDialog: async () => ({ canceled: false, filePath: outputPath }) },
    fs,
  })
  const bytes = fs.readFileSync(outputPath)
  const evidence = { ...result, bytes: bytes.length, header: bytes.subarray(0, 5).toString() }
  console.log(JSON.stringify(evidence))
  app.quit()
}).catch((error) => {
  console.error(error)
  app.exit(1)
})
