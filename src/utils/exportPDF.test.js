import { afterEach, describe, expect, it, vi } from 'vitest'
import { exportConversationToPDF } from './exportPDF.ts'

afterEach(() => {
  delete window.electronAPI
  vi.restoreAllMocks()
})

describe('PDF export in Electron', () => {
  it('uses the Electron PDF bridge without opening a popup', async () => {
    const exportFile = vi.fn().mockResolvedValue({ ok: true, path: 'story.pdf' })
    window.electronAPI = { pdf: { export: exportFile } }
    const open = vi.spyOn(window, 'open').mockImplementation(() => null)
    const result = await exportConversationToPDF({
      title: 'Historia',
      messages: [{ id: '1', role: 'assistant', content: '<prueba>', timestamp: 1 }],
    })
    expect(result).toBe(true)
    expect(open).not.toHaveBeenCalled()
    expect(exportFile).toHaveBeenCalledOnce()
    expect(exportFile.mock.calls[0][0]).toContain('&lt;prueba&gt;')
  })
})
