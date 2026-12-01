import { useRef } from 'react'
import { useConfirmStore } from '../store/confirmStore'
import { useModalA11y } from '../hooks/useModalA11y'

export default function ConfirmDialog() {
  const request = useConfirmStore((s) => s.request)
  const resolve = useConfirmStore((s) => s.resolve)
  const panelRef = useRef<HTMLDivElement>(null)
  useModalA11y(panelRef, () => resolve(false), !!request)

  if (!request) return null

  const danger = request.danger ?? true

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-[90] p-4">
      <div
        ref={panelRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        aria-describedby="confirm-dialog-message"
        tabIndex={-1}
        className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-sm p-6 space-y-4 shadow-2xl"
      >
        <h2 id="confirm-dialog-title" className="text-lg font-bold">
          {request.title || 'Confirmar acción'}
        </h2>
        <p id="confirm-dialog-message" className="text-sm text-gray-300">
          {request.message}
        </p>
        <div className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={() => resolve(false)}
            className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-sm"
          >
            {request.cancelLabel || 'Cancelar'}
          </button>
          <button
            type="button"
            onClick={() => resolve(true)}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${
              danger ? 'bg-red-600 hover:bg-red-500' : 'bg-indigo-600 hover:bg-indigo-500'
            }`}
          >
            {request.confirmLabel || 'Borrar'}
          </button>
        </div>
      </div>
    </div>
  )
}
