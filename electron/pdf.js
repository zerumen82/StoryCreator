const path = require('path')

async function exportPdf({ html, title, owner, BrowserWindow, dialog, fs }) {
  if (typeof html !== 'string' || !html.trim()) {
    return { error: 'El documento está vacío' }
  }

  const safeTitle = String(title || 'Historia').replace(/[\\/:*?"<>|]/g, '_').trim() || 'Historia'
  const dialogOptions = {
    title: 'Guardar conversación como PDF',
    defaultPath: `${safeTitle}.pdf`,
    filters: [{ name: 'PDF', extensions: ['pdf'] }],
  }
  const selection = owner
    ? await dialog.showSaveDialog(owner, dialogOptions)
    : await dialog.showSaveDialog(dialogOptions)
  if (selection.canceled || !selection.filePath) return { canceled: true }

  const outputPath = selection.filePath.toLowerCase().endsWith('.pdf')
    ? selection.filePath
    : `${selection.filePath}.pdf`
  const printWindow = new BrowserWindow({
    show: false,
    webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false },
  })
  try {
    await printWindow.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(html)}`)
    const pdf = await printWindow.webContents.printToPDF({ printBackground: true, pageSize: 'A4' })
    await fs.promises.writeFile(outputPath, pdf)
    return { ok: true, path: path.resolve(outputPath) }
  } finally {
    printWindow.destroy()
  }
}

module.exports = { exportPdf }
