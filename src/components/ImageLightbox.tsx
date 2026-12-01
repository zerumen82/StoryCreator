import { useRef } from 'react'
import { useModalA11y } from '../hooks/useModalA11y'

export default function ImageLightbox({ image, onClose }: { image: { dataUrl: string; caption: string }; onClose: () => void }) {
  const panelRef = useRef<HTMLDivElement>(null)
  useModalA11y(panelRef, onClose)

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Imagen ampliada"
        tabIndex={-1}
        className="max-w-5xl w-full max-h-[90vh] flex flex-col items-center gap-3"
        onClick={(e) => e.stopPropagation()}
      >
        <img src={image.dataUrl} alt={image.caption || 'Imagen de la galería'} className="max-h-[75vh] w-auto max-w-full object-contain rounded-xl shadow-2xl" />
        {image.caption && <p className="text-sm text-gray-300 text-center max-w-2xl">{image.caption}</p>}
        <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-sm">
          Cerrar
        </button>
      </div>
    </div>
  )
}
