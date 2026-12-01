# Arquitectura actual

- Electron (`electron/main.js`, `electron/preload.js`) crea la ventana y expone IPC limitado.
- React/Vite (`src/App.tsx`) monta los paneles, incluidos `ConsolePanel` y `ChatPanel` (accesible desde `Sidebar.tsx`).
- Zustand mantiene el estado de la interfaz. Los repositorios (`src/db/repositories.ts`) usan `localStorage`; las imágenes nuevas se escriben en IndexedDB (`src/db/idb.ts`). No hay SQLite activo. Las notas de personaje (`character_note`) admiten `character_id` opcional y compatibilidad con el prefijo `[Ficha de Nombre]`.
- `src/services/ai.ts` llama a Ollama, proveedores compatibles con OpenAI y ComfyUI según la configuración persistida en `aiConfigStore`.
- `src/services/ollamaModels.ts` lista los modelos instalados (`/api/tags`) y consulta sus capacidades (`/api/show`); `AISettingsModal.tsx` ofrece esos modelos en desplegables (con marca 👁️ para visión) y el usuario elige de la lista; no hay entrada manual para Ollama. `aiConfigStore.ts` migra (versión 2) los valores antiguos `llama3`/`llava` sin sobrescribir modelos personalizados.
- La exportación PDF se solicita desde el renderer y Electron controla las ventanas nuevas.
- Componentes de interfaz compartidos: `src/hooks/useModalA11y.ts` gestiona foco, Tab y Escape en modales; `src/store/confirmStore.ts` + `src/components/ConfirmDialog.tsx` sustituyen `window.confirm` con una promesa; `src/components/ImageLightbox.tsx` amplía imágenes de la galería. `App.tsx` monta `ConfirmDialog` y pasa `onNavigate` a `ConsolePanel`/`ChatPanel` para enlazarlos.

## Contratos que deben conservarse

- Ollama emite NDJSON; las API compatibles con OpenAI emiten SSE para chat en streaming.
- Un fallo de persistencia debe llegar a la interfaz y no presentarse como guardado correcto.
- Las rutas de API se construyen a partir de un endpoint configurado sin duplicar la versión.
