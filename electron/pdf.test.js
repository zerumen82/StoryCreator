import { describe, expect, it, vi } from 'vitest'
import pdfModule from './pdf.js'

const { exportPdf } = pdfModule

describe('Electron PDF export', () => {
  it('renders a hidden window and writes its PDF after the save dialog', async () => {
    const windows = []
    class PrintWindow {
      constructor(options) {
        this.options = options
        this.webContents = { printToPDF: vi.fn().mockResolvedValue(Buffer.from('%PDF-1.4')) }
        this.loadURL = vi.fn().mockResolvedValue(undefined)
        this.destroy = vi.fn()
        windows.push(this)
      }
    }
    const writeFile = vi.fn().mockResolvedValue(undefined)
    const result = await exportPdf({
      html: '<!doctype html><p>Historia</p>', title: 'Historia', owner: {},
      BrowserWindow: PrintWindow,
      dialog: { showSaveDialog: vi.fn().mockResolvedValue({ canceled: false, filePath: 'historia.pdf' }) },
      fs: { promises: { writeFile } },
    })
    expect(result.ok).toBe(true)
    expect(windows).toHaveLength(1)
    expect(windows[0].options.show).toBe(false)
    expect(windows[0].loadURL.mock.calls[0][0]).toMatch(/^data:text\/html/)
    expect(windows[0].webContents.printToPDF).toHaveBeenCalledOnce()
    expect(writeFile).toHaveBeenCalledOnce()
    expect(writeFile.mock.calls[0][0]).toBe('historia.pdf')
    expect(Buffer.from(writeFile.mock.calls[0][1]).toString()).toBe('%PDF-1.4')
    expect(windows[0].destroy).toHaveBeenCalledOnce()
  })

  it('does not create a print window when the user cancels', async () => {
    const BrowserWindow = vi.fn()
    const result = await exportPdf({
      html: '<p>Historia</p>', title: 'Historia', owner: {}, BrowserWindow,
      dialog: { showSaveDialog: vi.fn().mockResolvedValue({ canceled: true }) },
      fs: { promises: { writeFile: vi.fn() } },
    })
    expect(result).toEqual({ canceled: true })
    expect(BrowserWindow).not.toHaveBeenCalled()
  })
})
