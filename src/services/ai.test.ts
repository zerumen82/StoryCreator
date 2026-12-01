import { afterEach, describe, expect, it, vi } from 'vitest'
import { analyzeImage, generateImage, streamChat } from './ai'
import type { AIConfig, ChatMessage } from '../types'

const messages: ChatMessage[] = [
  { id: '1', role: 'user', content: 'Hola', timestamp: 1 },
]

function config(provider: AIConfig['provider'], endpoint: string): AIConfig {
  return {
    provider, endpoint, apiKey: 'test-key', model: 'test-model',
    visionModel: 'test-vision', sdEndpoint: '', sdCheckpoint: '',
  }
}

function streamedResponse(parts: string[]): Response {
  const encoder = new TextEncoder()
  return new Response(new ReadableStream({
    start(controller) {
      for (const part of parts) controller.enqueue(encoder.encode(part))
      controller.close()
    },
  }))
}

afterEach(() => vi.unstubAllGlobals())

describe('AI provider transport', () => {
  it('reads SSE split across network chunks and preserves an endpoint ending in /v1', async () => {
    const fetchMock = vi.fn().mockResolvedValue(streamedResponse([
      'data: {"choices":[{"delta":{"content":"Ho',
      'la"}}]}\n\ndata: {"choices":[{"delta":{"content":" mundo"}}]}\n\n',
      'data: [DONE]\n\n',
    ]))
    vi.stubGlobal('fetch', fetchMock)

    const chunks: string[] = []
    for await (const chunk of streamChat(messages, config('custom', 'https://example.test/openai/v1'))) {
      chunks.push(chunk)
    }

    expect(chunks.join('')).toBe('Hola mundo')
    expect(fetchMock).toHaveBeenCalledWith('https://example.test/openai/v1/chat/completions', expect.any(Object))
  })

  it('continues reading Ollama NDJSON', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(streamedResponse([
      '{"message":{"content":"Hola"}}\n',
      '{"message":{"content":" local"}}\n',
    ])))
    const chunks: string[] = []
    for await (const chunk of streamChat(messages, config('ollama', 'http://localhost:11434'))) chunks.push(chunk)
    expect(chunks.join('')).toBe('Hola local')
  })

  it('reports provider errors delivered inside an HTTP 200 stream', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(streamedResponse([
      'data: {"error":{"message":"Modelo no disponible"}}\n\n',
    ])))
    const consume = async () => {
      for await (const _chunk of streamChat(messages, config('custom', 'https://example.test'))) {
        // The stream should throw before yielding an answer.
      }
    }
    await expect(consume()).rejects.toThrow('Modelo no disponible')
  })

  it('uses one /v1 prefix for image and vision requests', async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({ data: [{ url: 'https://example.test/image.png' }] }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ choices: [{ message: { content: 'Una foto' } }] }), { status: 200 }))
    vi.stubGlobal('fetch', fetchMock)
    const cloud = config('custom', 'https://example.test/api/v1/')

    expect(await generateImage('paisaje', cloud)).toBe('https://example.test/image.png')
    expect(await analyzeImage('data:image/png;base64,AA==', 'Describe', cloud)).toBe('Una foto')
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
      'https://example.test/api/v1/images/generations',
      'https://example.test/api/v1/chat/completions',
    ])
  })
})
