import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, describe, expect, it } from 'vitest'
import ConfirmDialog from './ConfirmDialog'
import { askConfirm, useConfirmStore } from '../store/confirmStore'

describe('ConfirmDialog', () => {
  let container: HTMLDivElement
  let root: Root | null = null

  afterEach(async () => {
    if (root) {
      await act(async () => {
        root!.unmount()
      })
    }
    container.remove()
    useConfirmStore.setState({ request: null })
  })

  function setup() {
    ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
    container = document.createElement('div')
    document.body.appendChild(container)
    root = createRoot(container)
    act(() => {
      root!.render(<ConfirmDialog />)
    })
  }

  it('resuelve true al confirmar y muestra el mensaje pedido', async () => {
    setup()
    let answer: boolean | null = null
    await act(async () => {
      void askConfirm({ title: 'Borrar imagen', message: '¿Borrar esta imagen?' }).then((value) => {
        answer = value
      })
    })

    expect(container.textContent).toContain('¿Borrar esta imagen?')
    const confirmButton = Array.from(container.querySelectorAll('button')).find((b) => b.textContent === 'Borrar')
    expect(confirmButton).toBeDefined()

    await act(async () => {
      confirmButton!.click()
    })

    expect(answer).toBe(true)
    expect(container.querySelector('[role="alertdialog"]')).toBeNull()
  })

  it('resuelve false al pulsar Cancelar', async () => {
    setup()
    let answer: boolean | null = null
    await act(async () => {
      void askConfirm('¿Seguro?').then((value) => {
        answer = value
      })
    })

    const cancelButton = Array.from(container.querySelectorAll('button')).find((b) => b.textContent === 'Cancelar')
    await act(async () => {
      cancelButton!.click()
    })

    expect(answer).toBe(false)
  })

  it('resuelve false con Escape', async () => {
    setup()
    let answer: boolean | null = null
    await act(async () => {
      void askConfirm('¿Seguro?').then((value) => {
        answer = value
      })
    })

    const dialog = container.querySelector('[role="alertdialog"]') as HTMLElement
    await act(async () => {
      dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    })

    expect(answer).toBe(false)
  })
})
