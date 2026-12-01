import { beforeEach, describe, expect, it } from 'vitest'
import { useMemoryStore } from './memoryStore'
import { buildChatSystemPrompt } from '../components/ChatPanel'
import type { Character } from '../types'

const sampleCharacter = (id: string, name: string): Character => ({
  id, name, description: 'Exploradora', image: null, traits: ['valiente'], backstory: 'Viajera',
  role: 'protagonist', age: '28', gender: 'Mujer', height: '', weight: '', build: '',
  skinColor: '', hairColor: '', eyeColor: '', marks: '', occupation: '', createdAt: 1, updatedAt: 1,
})

describe('memoryStore character note scoping', () => {
  beforeEach(() => {
    localStorage.clear()
    useMemoryStore.setState({ memories: [], loading: false })
  })

  it('returns only notes belonging to the selected character and preserves legacy [Ficha de Name] notes', () => {
    const store = useMemoryStore.getState()
    store.addMemory('character_note', '[Ficha de Ana] P: ¿Pelo? | R: Rubio', 1.0, 'char-ana')
    store.addMemory('character_note', '[Ficha de Luis] P: ¿Trabajo? | R: Piloto', 1.0, 'char-luis')
    store.addMemory('character_note', '[Ficha de Ana] P: ¿Edad? | R: 28', 0.9)
    store.addMemory('character_note', '[Ficha de Otro] Nota suelta', 1.0)

    const anaNotes = useMemoryStore.getState().getCharacterNotes('char-ana', 'Ana', 3)
    expect(anaNotes).toHaveLength(2)
    expect(anaNotes.every((note) => note.includes('Ana'))).toBe(true)
    expect(anaNotes.some((note) => note.includes('Luis') || note.includes('Otro'))).toBe(false)
  })

  it('keeps characterId association across store reload and character rename', () => {
    const store = useMemoryStore.getState()
    store.addMemory('character_note', '[Ficha de Ana] P: ¿Rasgo? | R: Valiente', 1.0, 'char-ana')
    store.addMemory('character_note', '[Ficha de Luis] P: ¿Rasgo? | R: Serio', 1.0, 'char-luis')

    useMemoryStore.setState({ memories: [] })
    useMemoryStore.getState().init()

    const renamedAnaNotes = useMemoryStore.getState().getCharacterNotes('char-ana', 'Ana María', 3)
    expect(renamedAnaNotes).toEqual(['[Ficha de Ana] P: ¿Rasgo? | R: Valiente'])
  })

  it('builds ChatPanel character system prompt with only the selected character notes', () => {
    const store = useMemoryStore.getState()
    store.addMemory('character_note', '[Ficha de Ana] P: ¿Miedo? | R: Alturas', 1.0, 'char-ana')
    store.addMemory('character_note', '[Ficha de Luis] P: ¿Miedo? | R: Oscuridad', 1.0, 'char-luis')

    const ana = sampleCharacter('char-ana', 'Ana')
    const notes = useMemoryStore.getState().getCharacterNotes(ana.id, ana.name, 3)
    const prompt = buildChatSystemPrompt({ mode: 'chat', character: ana, notes })

    expect(prompt).toContain('Alturas')
    expect(prompt).not.toContain('Oscuridad')
    expect(prompt).not.toContain('Luis')
  })
})
