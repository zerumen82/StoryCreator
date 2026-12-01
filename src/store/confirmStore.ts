import { create } from 'zustand'

export interface ConfirmOptions {
  title?: string
  message: string
  confirmLabel?: string
  cancelLabel?: string
  danger?: boolean
}

interface ConfirmRequest extends ConfirmOptions {
  resolve: (value: boolean) => void
}

interface ConfirmState {
  request: ConfirmRequest | null
  ask: (options: ConfirmOptions | string) => Promise<boolean>
  resolve: (value: boolean) => void
}

export const useConfirmStore = create<ConfirmState>((set, get) => ({
  request: null,
  ask: (options) => {
    const normalized: ConfirmOptions = typeof options === 'string' ? { message: options } : options
    // Si ya habia una confirmacion abierta, se cancela para no dejar promesas colgadas.
    get().request?.resolve(false)
    return new Promise<boolean>((resolve) => {
      set({ request: { ...normalized, resolve } })
    })
  },
  resolve: (value) => {
    const current = get().request
    if (!current) return
    set({ request: null })
    current.resolve(value)
  },
}))

/** Pide confirmación sin bloquear el hilo con window.confirm. */
export function askConfirm(options: ConfirmOptions | string): Promise<boolean> {
  return useConfirmStore.getState().ask(options)
}
