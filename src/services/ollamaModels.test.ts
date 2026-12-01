import { afterEach, describe, expect, it, vi } from 'vitest'
import { formatModelSize, listOllamaModelsWithCapabilities } from './ollamaModels'

afterEach(() => vi.restoreAllMocks())

describe('ollamaModels', () => {
  it('formats sizes in MB and GB', () => {
    expect(formatModelSize(undefined)).toBe('?')
    expect(formatModelSize(512 * 1024 * 1024)).toBe('512 MB')
    expect(formatModelSize(4.9 * 1024 * 1024 * 1024)).toBe('4.9 GB')
  })

  it('loads installed models with capabilities and survives /api/show failure', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input)
      if (url.endsWith('/api/tags')) {
        return new Response(JSON.stringify({
          models: [
            { name: 'fluffy/l3-8b-stheno-v3.2:latest', size: 4900000000, modified_at: '2026-12-01' },
            { name: 'huihui_ai/qwen3.5-abliterated:4B', size: 3300000000, modified_at: '2026-12-01' },
          ],
        }), { status: 200 })
      }
      if (url.endsWith('/api/show')) {
        return new Response(JSON.stringify({ capabilities: ['completion', 'vision'] }), { status: 200 })
      }
      return new Response('not found', { status: 404 })
    })

    const models = await listOllamaModelsWithCapabilities('http://localhost:11434')
    expect(fetchMock).toHaveBeenCalledTimes(3)
    expect(models[1].capabilities).toEqual(['completion', 'vision'])
  })
})
