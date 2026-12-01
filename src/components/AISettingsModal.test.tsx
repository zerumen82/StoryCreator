import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import AISettingsModal from './AISettingsModal'
import { useAIConfigStore } from '../store/aiConfigStore'

describe('AISettingsModal model selector', () => {
  let container: HTMLDivElement

  beforeEach(() => {
    container = document.createElement('div')
    document.body.appendChild(container)
    useAIConfigStore.getState().resetConfig()
  })

  afterEach(() => {
    vi.restoreAllMocks()
    container.remove()
  })

  it('populates text and vision dropdowns with installed Ollama models and saves selection', async () => {
    ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = String(input)
      if (url.endsWith('/api/tags')) {
        return new Response(JSON.stringify({
          models: [
            { name: 'fluffy/l3-8b-stheno-v3.2:latest', size: 4900000000, modified_at: '2026-12-01' },
            { name: 'huihui_ai/dolphin3-abliterated:latest', size: 4900000000, modified_at: '2026-12-01' },
            { name: 'huihui_ai/qwen3.5-abliterated:4B', size: 3300000000, modified_at: '2026-12-01' },
          ],
        }), { status: 200 })
      }
      if (url.endsWith('/api/show')) {
        const body = JSON.parse(String(init?.body || '{}'))
        const isVision = String(body.model || '').includes('qwen3.5')
        return new Response(JSON.stringify({
          capabilities: isVision ? ['completion', 'vision'] : ['completion'],
        }), { status: 200 })
      }
      return new Response('{}', { status: 200 })
    })

    const onClose = vi.fn()
    const root = createRoot(container)
    await act(async () => {
      root.render(<AISettingsModal onClose={onClose} />)
    })
    await act(async () => {
      await new Promise((r) => setTimeout(r, 20))
    })

    const textSelect = container.querySelector('select[aria-label="Modelo de texto"]') as HTMLSelectElement | null
    const visionSelect = container.querySelector('select[aria-label="Modelo de visión (para fotos)"]') as HTMLSelectElement | null
    expect(textSelect).not.toBeNull()
    expect(visionSelect).not.toBeNull()
    expect(Array.from(textSelect!.options).map((o) => o.value)).toContain('huihui_ai/dolphin3-abliterated:latest')
    expect(Array.from(visionSelect!.options)[0].textContent).toContain('👁️ huihui_ai/qwen3.5-abliterated:4B')

    await act(async () => {
      textSelect!.value = 'huihui_ai/dolphin3-abliterated:latest'
      textSelect!.dispatchEvent(new Event('change', { bubbles: true }))
    })

    const saveButton = Array.from(container.querySelectorAll('button')).find((b) => b.textContent === 'Guardar')
    expect(saveButton).toBeDefined()
    await act(async () => {
      saveButton!.click()
    })

    expect(useAIConfigStore.getState().config.model).toBe('huihui_ai/dolphin3-abliterated:latest')
    expect(onClose).toHaveBeenCalledOnce()

    await act(async () => {
      root.unmount()
    })
  })

  it('only offers installed models, marks a missing configured model and saves the picked one', async () => {
    ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input)
      if (url.endsWith('/api/tags')) {
        return new Response(JSON.stringify({
          models: [{ name: 'hermes3:8b', size: 4661227243, modified_at: '2026-12-01' }],
        }), { status: 200 })
      }
      return new Response(JSON.stringify({ capabilities: ['completion'] }), { status: 200 })
    })

    const root = createRoot(container)
    await act(async () => {
      root.render(<AISettingsModal onClose={vi.fn()} />)
    })
    await act(async () => {
      await new Promise((r) => setTimeout(r, 20))
    })

    const textSelect = container.querySelector('select[aria-label="Modelo de texto"]') as HTMLSelectElement | null
    expect(textSelect).not.toBeNull()
    expect(container.querySelector('input[aria-label="Modelo de texto"]')).toBeNull()
    expect(Array.from(textSelect!.options).map((o) => o.textContent).join(' ')).toContain('(no instalado)')

    await act(async () => {
      textSelect!.value = 'hermes3:8b'
      textSelect!.dispatchEvent(new Event('change', { bubbles: true }))
    })

    const saveButton = Array.from(container.querySelectorAll('button')).find((b) => b.textContent === 'Guardar')
    await act(async () => {
      saveButton!.click()
    })

    expect(useAIConfigStore.getState().config.model).toBe('hermes3:8b')
    expect(container.querySelector('input[aria-label="Modelo de texto"]')).toBeNull()

    await act(async () => {
      root.unmount()
    })
  })

  it('hides the API key field for the local provider and shows it for cloud providers', async () => {
    ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input)
      if (url.endsWith('/api/tags')) return new Response(JSON.stringify({ models: [] }), { status: 200 })
      return new Response(JSON.stringify({ capabilities: ['completion'] }), { status: 200 })
    })

    const root = createRoot(container)
    await act(async () => {
      root.render(<AISettingsModal onClose={vi.fn()} />)
    })
    await act(async () => {
      await new Promise((r) => setTimeout(r, 20))
    })

    expect(container.textContent).not.toContain('API Key (opcional)')

    const providerSelect = container.querySelector('select') as HTMLSelectElement
    await act(async () => {
      providerSelect.value = 'openai'
      providerSelect.dispatchEvent(new Event('change', { bubbles: true }))
    })

    expect(container.textContent).toContain('API Key (opcional)')
    expect(container.textContent).toContain('sin cifrar')

    await act(async () => {
      root.unmount()
    })
  })
})
