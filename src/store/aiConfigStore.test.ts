import { describe, expect, it } from 'vitest'
import { migratePersistedAIConfig, useAIConfigStore } from './aiConfigStore'

describe('aiConfigStore', () => {
  it('defaults to local Ollama with uncensored text and vision models', () => {
    const { config } = useAIConfigStore.getState()
    expect(config.provider).toBe('ollama')
    expect(config.endpoint).toBe('http://localhost:11434')
    expect(config.model).toBe('fluffy/l3-8b-stheno-v3.2:latest')
    expect(config.visionModel).toBe('huihui_ai/qwen3.5-abliterated:4B')
  })

  it('migrates legacy censored defaults (llama3/llava) on v0/v1 upgrade without overwriting custom choices', () => {
    const upgraded = migratePersistedAIConfig({
      provider: 'ollama',
      model: 'llama3',
      visionModel: 'llava',
      sdEndpoint: '',
      sdCheckpoint: '',
    }, 0)
    expect(upgraded.model).toBe('fluffy/l3-8b-stheno-v3.2:latest')
    expect(upgraded.visionModel).toBe('huihui_ai/qwen3.5-abliterated:4B')
    expect(upgraded.sdEndpoint).toBe('http://127.0.0.1:8189')

    const preserved = migratePersistedAIConfig({
      provider: 'ollama',
      model: 'huihui_ai/dolphin3-abliterated:latest',
      visionModel: 'huihui_ai/qwen3.5-abliterated:2B',
    }, 0)
    expect(preserved.model).toBe('huihui_ai/dolphin3-abliterated:latest')
    expect(preserved.visionModel).toBe('huihui_ai/qwen3.5-abliterated:2B')

    const v2Explicit = migratePersistedAIConfig({
      provider: 'ollama',
      model: 'llama3',
      visionModel: 'llava',
    }, 2)
    expect(v2Explicit.model).toBe('llama3')
    expect(v2Explicit.visionModel).toBe('llava')
  })
})
