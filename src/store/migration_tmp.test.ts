import { describe, it, expect } from 'vitest'
import { migratePersistedAIConfig } from './aiConfigStore'

describe('migration', () => {
  it('migrates llama3', () => {
    const stored = { provider: 'ollama', endpoint: 'http://localhost:11434', apiKey: '', model: 'llama3', visionModel: 'llava', sdEndpoint: 'http://127.0.0.1:8189', sdCheckpoint: 'juggernautXL_ragnarok.safetensors' }
    const res = migratePersistedAIConfig(stored as any, 0)
    console.log(JSON.stringify(res))
    expect(res.model).toBe('fluffy/l3-8b-stheno-v3.2:latest')
  })
})
