# StoryCreator 1.0.25

Aplicación de escritorio para crear personajes, lugares, grupos e historias con IA. Incluye Caption Studio, generación de imágenes desde captions, relaciones entre personajes, chat y exportación a PDF.

## Datos y proveedores

- Los personajes, lugares, grupos, historias, conversaciones, relaciones y preferencias se guardan en `localStorage` del origen de la aplicación.
- Las imágenes nuevas se guardan en IndexedDB (`storycreator`, almacén `images`). La aplicación migra imágenes antiguas desde `localStorage` cuando inicia el almacén de imágenes.
- El navegador y Electron pueden usar orígenes y perfiles distintos; sus datos no se comparten automáticamente. No hay una base SQLite activa ni un archivo `storycreator.db`.
- Ollama permite usar modelos locales de texto y visión. OpenAI y proveedores compatibles requieren endpoint y clave configurados. La generación por ComfyUI requiere un servidor y checkpoint disponibles; el modo local compone fotos asociadas o crea una tarjeta de texto.

## Desarrollo

Requiere Node.js `^20.19.0` o `>=22.12.0`, según el paquete Vite 8 instalado. Para instalar dependencias o modelos, solicita antes la aprobación del usuario según `agents.md`.

```bash
npm run electron:dev
npm test
npm run lint
npm run build
```

El instalador de Windows se genera con `npm run electron:build` en `release/`.

La configuración de IA está en **Configuración IA** dentro de la aplicación. Las especificaciones y el estado de las correcciones se encuentran en `spec/` y `memory.md`.
