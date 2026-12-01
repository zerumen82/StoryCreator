import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import EntityModal from './EntityModal'

describe('EntityModal', () => {
  let container: HTMLDivElement
  let root: Root | null = null

  afterEach(async () => {
    if (root) {
      await act(async () => {
        root!.unmount()
      })
    }
    container.remove()
  })

  function setup(submitDisabled: boolean, onSubmit = vi.fn()) {
    ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
    container = document.createElement('div')
    document.body.appendChild(container)
    root = createRoot(container)
    act(() => {
      root!.render(
        <EntityModal title="Nuevo grupo" open onClose={() => {}} onSubmit={onSubmit} submitDisabled={submitDisabled}>
          <input aria-label="Nombre" />
        </EntityModal>,
      )
    })
    const saveButton = Array.from(container.querySelectorAll('button')).find((b) => b.textContent === 'Guardar')
    expect(saveButton).toBeDefined()
    return { saveButton: saveButton as HTMLButtonElement, onSubmit }
  }

  it('deshabilita Guardar mientras falte el nombre y lo explica', () => {
    const { saveButton } = setup(true)
    expect(saveButton.disabled).toBe(true)
    expect(saveButton.title).toBe('Escribe un nombre para guardar')
  })

  it('permite guardar cuando el nombre existe', () => {
    const { saveButton, onSubmit } = setup(false)
    expect(saveButton.disabled).toBe(false)
    saveButton.click()
    expect(onSubmit).toHaveBeenCalledTimes(1)
  })
})
