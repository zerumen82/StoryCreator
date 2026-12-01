# StoryCreator — guía del proyecto para agentes

Lee y cumple `C:\Users\INdaHouse\.agents\AGENTS.md`. El usuario decide el alcance, el diseño, las dependencias y las prioridades. Usa `spec/` antes de implementar y registra decisiones y pruebas en `memory.md`. No instales paquetes, modelos ni skills sin aprobación explícita.

## Estado verificable

- Versión del paquete: **1.0.25** (`package.json`).
- Interfaz: React, TypeScript y Vite; aplicación de escritorio Electron.
- Almacenamiento: `src/db/repositories.ts` usa `localStorage` mediante `src/db/database.ts`. Las imágenes nuevas se guardan en IndexedDB mediante `src/db/idb.ts`. No hay SQLite activo.
- `src/App.tsx` monta los paneles, incluido `ChatPanel`; `Sidebar.tsx` permite abrirlos.
- `src/services/ai.ts` conecta Ollama, proveedores compatibles con OpenAI y ComfyUI según la configuración guardada. La disponibilidad de modelos y servicios externos depende del entorno.
- Caption Studio analiza fotos con un modelo de visión configurado. La generación inversa usa ComfyUI o un proveedor de imágenes configurado; su alternativa local compone fotos asociadas y, si no hay fotos cargables, crea una tarjeta de texto. Esta alternativa no genera una escena nueva mediante IA.
- Relaciones entre personajes: tipos y campos en `src/types/index.ts`; gestión en `src/store/relationshipStore.ts` y `src/components/RelationshipsModal.tsx`.

## Criterios de experiencia conservados

- La aplicación y los prompts creativos usan español de España; el tema inicial es oscuro con tonos violetas y grises.
- El usuario puede marcar su personaje principal con «Este soy yo»; `characterStore.ts` impide eliminarlo mientras tenga esa marca.
- Las valoraciones se guardan en memoria y se usan como contexto en historias cuando se envía contexto de mundo. El chat con un personaje usa notas guardadas y los mensajes de la conversación actual.

## Configuración y datos

La configuración de IA se edita en **Configuración IA**. Por defecto, `src/store/aiConfigStore.ts` apunta a Ollama local (`http://localhost:11434`) con los modelos `fluffy/l3-8b-stheno-v3.2:latest` (texto) y `huihui_ai/qwen3.5-abliterated:4B` (visión); el usuario debe disponer de esos modelos o elegir otros. El modal lista los modelos instalados consultando `/api/tags` y `/api/show` (marca los de visión) y el usuario elige siempre de esa lista, sin escribir nombres; las configuraciones guardadas con `llama3`/`llava` se migran a los nuevos valores por defecto sin sobrescribir elecciones propias. Los servicios en la nube necesitan endpoint y clave propios. ComfyUI necesita servidor y checkpoint disponibles.

Los datos de `localStorage` e IndexedDB pertenecen al origen o perfil de la aplicación. El navegador de desarrollo y Electron pueden conservar datos distintos. No prometas una ruta `.db` ni una migración automática entre perfiles.

## Verificación

```bash
npm test
npm run lint
npm run build
```

`npm run lint` aplica las comprobaciones de TypeScript y detecta declaraciones y parámetros sin usar. Para declarar una corrección terminada, exige la revisión APPROVE, la verificación real y la evidencia registrada en `memory.md`; los límites pendientes van a `spec/03-PENDIENTES.md`.
