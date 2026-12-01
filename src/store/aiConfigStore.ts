import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AIConfig } from '../types'

interface AIConfigState {
  config: AIConfig
  updateConfig: (data: Partial<AIConfig>) => void
  resetConfig: () => void
}

const defaultConfig: AIConfig = {
  provider: 'ollama',
  endpoint: 'http://localhost:11434',
  apiKey: '',
  model: 'fluffy/l3-8b-stheno-v3.2:latest',
  visionModel: 'huihui_ai/qwen3.5-abliterated:4B',
  sdEndpoint: 'http://127.0.0.1:8188',
  sdCheckpoint: 'juggernautXL_ragnarok.safetensors',
}

export function migratePersistedAIConfig(stored: Partial<AIConfig> | undefined, version: number): AIConfig {
  const sdEndpoint =
    !stored?.sdEndpoint || stored.sdEndpoint === 'http://127.0.0.1:8189'
      ? defaultConfig.sdEndpoint
      : stored.sdEndpoint
  const merged: AIConfig = {
    ...defaultConfig,
    ...(stored || {}),
    sdEndpoint,
    sdCheckpoint: stored?.sdCheckpoint || defaultConfig.sdCheckpoint,
  }
  if (version < 3 && merged.provider === 'ollama') {
    if (!stored?.model || stored.model === 'llama3') {
      merged.model = defaultConfig.model
    }
    if (!stored?.visionModel || stored.visionModel === 'llava') {
      merged.visionModel = defaultConfig.visionModel
    }
  }
  return merged
}

export const useAIConfigStore = create<AIConfigState>()(
  persist(
    (set, get) => ({
      config: defaultConfig,
      updateConfig: (data) =>
        set({
          config: { ...get().config, ...data },
        }),
      resetConfig: () => set({ config: defaultConfig }),
    }),
    {
      name: 'storycreator-ai-config',
      version: 3,
      migrate: (persisted, version) => {
        const state = persisted as { config?: Partial<AIConfig> } | undefined
        return { config: migratePersistedAIConfig(state?.config, version) }
      },
    }
  )
)
