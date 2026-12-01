import { createServer } from 'node:http'
import { describe, expect, it } from 'vitest'
import { streamChat } from './ai.ts'

describe('AI transport over HTTP', () => {
  it('receives SSE from a local server using a real fetch request', async () => {
    let requestedPath = ''
    const server = createServer((request, response) => {
      requestedPath = request.url || ''
      response.writeHead(200, { 'Content-Type': 'text/event-stream' })
      response.write('data: {"choices":[{"delta":{"content":"Respuesta "}}]}\n\n')
      response.end('data: {"choices":[{"delta":{"content":"real"}}]}\n\ndata: [DONE]\n\n')
    })
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
    try {
      const port = server.address().port
      const chunks = []
      for await (const chunk of streamChat(
        [{ id: '1', role: 'user', content: 'Hola', timestamp: 1 }],
        { provider: 'custom', endpoint: `http://127.0.0.1:${port}/v1`, apiKey: '', model: 'test', visionModel: 'test', sdEndpoint: '', sdCheckpoint: '' },
      )) chunks.push(chunk)
      expect(chunks.join('')).toBe('Respuesta real')
      expect(requestedPath).toBe('/v1/chat/completions')
    } finally {
      await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()))
    }
  })
})
