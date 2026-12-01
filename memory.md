# Bitácora de StoryCreator

## 2026-11-18 — Inicio de correcciones

- Petición: corregir uno por uno los bugs y las mejoras comunicados en la revisión de documentación y código.
- Estado inicial: Git sin cambios; no existían `spec/` ni `memory.md`.
- Diagnóstico previo: `npm run build` pasó; `npm test` pasó con 3 pruebas fuera del sandbox anterior. No existía script de lint.
- Orden: chat en la nube, persistencia, PDF, referencias visuales, Markdown, acceso al chat, documentación y calidad.

## 2026-11-18 — Corrección 1: transporte de IA

- Reproducción previa: 2 pruebas fallaron por SSE ignorado y `/v1` duplicado; una tercera falló porque un error SSE HTTP 200 se descartaba.
- Cambio: `src/services/ai.ts` normaliza la URL de chat, visión e imágenes; procesa SSE y NDJSON; propaga `json.error`.
- Evidencia: `npm test -- src/services/ai.test.ts` pasó (5/5), incluida una petición HTTP real a un servidor local que emitió SSE; `npm run build` pasó.
- Reviewer: APPROVE para el transporte y sus regresiones. Falta una prueba con un proveedor externo configurado.

## 2026-11-18 — Corrección 2: persistencia

- Reproducción previa: cuatro pruebas fallaron por éxitos falsos al rechazar `localStorage`/IndexedDB. El reviewer detectó además limpieza prematura del formulario, confirmación antes del commit y escrituras fuera de orden.
- Cambio: `saveTable` informa y propaga el error; `imageStore` devuelve promesas, serializa operaciones y actualiza la UI tras el commit; `idb.ts` espera `transaction.oncomplete`; los paneles esperan el guardado y muestran errores.
- Evidencia: `npm test` pasó (14/14), incluida una prueba de aborto tardío de transacción; `npm run build` pasó.
- Reviewer: APPROVE. Pendiente prueba con IndexedDB real en Electron.

## 2026-11-18 — Corrección 3: PDF en Electron

- Reproducción previa: la prueba `exportPDF.test.js` falló porque se intentaba `window.open` pese a la política de ventanas de Electron.
- Cambio: puente IPC `pdf:export`; proceso principal crea una ventana oculta, llama a `printToPDF` y guarda mediante diálogo. El navegador conserva la impresión como alternativa.
- Evidencia: pruebas PDF (3/3) y build verdes. `electron.cmd diagnostics/probe_pdf.cjs` generó un PDF real de 30.104 bytes con cabecera `%PDF-` en TEMP.
- Reviewer: APPROVE.

## 2026-11-19 — Correcciones 4 a 7 y cierre de persistencia

- Referencias visuales: el modo local de `GenerateImagePanel` selecciona fotos asociadas a personajes, lugares y grupos y las dibuja en `composeCaptionImage`; informa solo las fotos realmente cargadas. Prueba Electron: `usedReferences=1`, píxel rojo `[255,0,0,255]`, PNG de 14.657 bytes. Reviewer: APPROVE. Casos extremos anotados en `spec/03-PENDIENTES.md`.
- Markdown: el fallo reproducido mostraba `&lt;strong...&gt;` en párrafos y citas. `MarkdownRenderer` ahora devuelve nodos React y las listas dejan de usar `dangerouslySetInnerHTML`. Prueba inicialmente roja y después verde. Electron sirvió ChatPanel y mostró `strong=Negrita`, `em=cursiva` y `code=código`. Reviewer: APPROVE.
- Acceso al chat: `App.tsx` monta `ChatPanel` y `Sidebar.tsx` lo abre. Prueba Electron: botón presente y título `💬 Chat & Historias`. Reviewer: APPROVE.
- Documentación y lint: `agents.md` se sustituyó por una guía UTF-8 con 0 bytes NUL; README y guía describen versión 1.0.25, `localStorage` e IndexedDB sin SQLite activo. `npm run lint` comprueba TypeScript y declaraciones sin usar, sin paquetes nuevos. Reviewer: APPROVE.
- Persistencia real: `diagnostics/probe_idb_electron.cjs` escribió, leyó y borró su propio registro en IndexedDB de una sesión temporal de Electron: `stored=true`, `remains=false`.
- Verificación conjunta: `npm run lint` PASS; `npm test` PASS (21/21); `npm run build` PASS; `git diff --check` PASS. La prueba con proveedor externo real sigue pendiente por no disponer de sus credenciales.
- Veredicto independiente de `sd-tester`: PASS para los siete criterios con el límite externo documentado; repitió lint, 21 pruebas, build y las comprobaciones Electron de composición, ChatPanel/Markdown e IndexedDB. El PDF real se verificó en la sesión anterior.
- La revisión final de la guía detectó dos frases que atribuían al chat más contexto del que recibe. Se precisó el uso de feedback y notas; la consulta global de notas del chat queda declarada en `spec/03-PENDIENTES.md`. Segunda revisión del reviewer: APPROVE.

## 2026-12-01 — Revisión de estado y resolución de pendientes internos

- Revisión inicial: `npm run lint` verde, `npm test` verde (21/21 en 9 archivos), `npm run build` verde; working tree con cambios sin confirmar de nov-2026 y desfase menor en `spec/01-ARQUITECTURA.md` (indicaba `ChatPanel` no montado pese a estar montado en `src/App.tsx`).
- Reproducción previa (tests inicialmente rojos):
  - `src/utils/composeCaptionImage.test.js`: fallaron la carga de una 13.ª foto válida tras 12 errores y el ajuste/truncamiento de una palabra única más ancha que el lienzo (`'A'.repeat(250)`).
  - `src/store/memoryStore.test.ts`: faltaba `getCharacterNotes` y el filtrado estricto por personaje con compatibilidad heredada.
- Cambios:
  - `src/utils/composeCaptionImage.ts`: `loadReferencePhotos` carga candidatas en lotes de `maxPhotos` hasta reunir 4 válidas o agotar todas las referencias; `splitLongWord` parte palabras que superan `maxWidth` para respetar los límites del lienzo y activar `captionTruncated` cuando exceden 3 líneas.
  - `src/db/repositories.ts` y `src/store/memoryStore.ts`: `MemoryRow`/`Memory` admiten `character_id`/`characterId` opcional; `getCharacterMemories` y `getCharacterNotes` filtran estrictamente por `characterId` (o `[Ficha de Nombre]` en notas previas sin `characterId`).
  - `src/components/InterviewPanel.tsx` y `src/components/ChatPanel.tsx`: las entrevistas guardan `character.id` al añadir `character_note` y leen mediante `getCharacterMemories`; `ChatPanel` usa `getCharacterNotes` via `buildChatSystemPrompt` para no mezclar notas de otros personajes.
  - `spec/01-ARQUITECTURA.md`, `spec/02-REQUISITOS.md` y `spec/03-PENDIENTES.md`: actualizados para reflejar `ChatPanel` montado, los dos requisitos resueltos y dejar únicamente las verificaciones dependientes de servicios externos/GPU.
- Verificación final: `npm run lint` PASS; `npm test` PASS (10 archivos, 26/26 pruebas); `npm run build` PASS; `git diff --check` PASS.
- Pendiente por entorno: verificación real contra proveedor cloud con clave (SSE) y generación en GPU con ComfyUI.

## 2026-12-01 — Cierre del selector de modelos Ollama (continuación)

- Contexto: la sesión anterior dejó implementados el selector de modelos instalados y los nuevos modelos por defecto, pero `agents.md` y `memory.md` aún describían `llama3`/`llava`.
- Cambio documental: `agents.md` describe los modelos por defecto actuales, la consulta a `/api/tags` y `/api/show`, el modo manual y la migración de versión 2; `spec/01-ARQUITECTURA.md` recoge el flujo de `ollamaModels.ts` y `AISettingsModal.tsx`; `spec/02-REQUISITOS.md` añade el requisito 10.
- Verificación real: `npm run lint` PASS; `npm test` PASS (13 archivos, 32/32 pruebas, incluidas `aiConfigStore.test.ts`, `ollamaModels.test.ts` y `AISettingsModal.test.tsx`); `npm run build` PASS; `git diff --check` PASS.
- Pendiente por entorno (sin cambios): verificación contra un proveedor cloud real con SSE y generación en GPU con ComfyUI.

## 2026-12-01 — Selector de modelos solo por lista

- Petición del usuario: el selector debe listar los modelos y que el usuario elija; no debe escribirlos.
- Cambio: `AISettingsModal.tsx` muestra para Ollama un `<select>` con los modelos instalados; se elimina el modo de escritura manual y el botón «Escribir otro». Si el modelo guardado no está instalado se muestra como «(no instalado)», y si Ollama no responde el campo queda deshabilitado con un aviso. Los proveedores cloud conservan la entrada de texto porque no exponen un catálogo común.
- Prueba ajustada: `AISettingsModal.test.tsx` ya no busca el campo manual; comprueba que no existe, que el modelo ausente se marca como «(no instalado)» y que al elegir `hermes3:8b` se guarda.
- Verificación: `npm run lint` PASS; `npm test` PASS (13 archivos, 32/32); `npm run build` PASS.

## 2026-12-01 — Mejoras de usabilidad de la revisión

- Petición del usuario: empezar por la primera mejora propuesta y seguir hasta el final de la lista.
- Cambios:
  - `src/hooks/useModalA11y.ts`: foco inicial, trampa de Tab, Escape y restauración del foco; aplicado a `AISettingsModal`, `EntityModal`, `ConfirmDialog` e `ImageLightbox`.
  - `src/store/confirmStore.ts` y `src/components/ConfirmDialog.tsx`: confirmaciones propias con promesa, montadas en `App.tsx`; sustituyen los cuatro `window.confirm` de personajes, localizaciones, grupos e imágenes.
  - `Sidebar.tsx`: el estado de Ollama es un botón que abre Configuración IA, admite `aria-current` en la navegación y arranca en «Comprobando IA…» en vez de «Usando cloud».
  - `AISettingsModal.tsx`: oculta la API key con Ollama, avisa de que se guarda localmente sin cifrar y muestra «Actualizando…» con `aria-busy` al refrescar modelos.
  - `index.css`: contraste corregido en tema claro para textos secundarios y marcadores de posición.
  - `ImagesPanel.tsx` + `ImageLightbox.tsx`: contador de imágenes y visor ampliado accesible.
  - `ConsolePanel.tsx`/`ChatPanel.tsx`/`App.tsx`: enlaces cruzados entre ambos paneles mediante `onNavigate`; no se fusionan sus motores, anotado en `spec/03-PENDIENTES.md`.
- Pruebas: `ConfirmDialog.test.tsx` (confirmar, cancelar, Escape) y un tercer caso en `AISettingsModal.test.tsx` (API key oculta con Ollama y visible con OpenAI).
- Verificación: `npm run lint` PASS; `npm test` PASS (14 archivos, 36/36); `npm run build` PASS; `git diff --check` PASS. No se hizo revisión visual en navegador/Electron: el comportamiento de foco y teclado se comprobó en jsdom.
- Límite aceptado: la API key sigue en `localStorage` sin cifrar (solo se advierte en la interfaz).

## 2026-12-01 — Continuación de mejoras de interfaz

- Petición del usuario: «continua con mejoras» tras cerrar la lista de usabilidad. Se eligen mejoras internas y reversibles; las deudas de cifrado y fusión de chats siguen siendo decisiones de producto y no se tocan.
- Cambios:
  - `GroupsPanel.tsx`: buscador por nombre, temática, propósito, descripción y nombres de miembros, con aviso de «sin resultados»; antes era el único listado principal sin búsqueda.
  - `LocationsPanel.tsx`: aviso de «sin resultados» cuando la búsqueda no coincide, en lugar de dejar la cuadrícula vacía.
  - `CharactersPanel.tsx`, `LocationsPanel.tsx`, `GroupsPanel.tsx`: las acciones de las tarjetas (Editar, Borrar, Relaciones) se muestran también con `focus-within`, de modo que son visibles al navegar con teclado y no solo con ratón.
  - `EntityModal.tsx`: nueva prop opcional `submitDisabled`; «Guardar» queda deshabilitado con explicación (`title`) mientras el nombre esté vacío. Los tres paneles anteriores la pasan con `!form.name.trim()`.
- Prueba nueva: `src/components/EntityModal.test.tsx` (2 casos: deshabilitado con nombre vacío y habilitado con nombre).
- Verificación: `npm run lint` PASS; `npm test` PASS (15 archivos, 38/38); `npm run build` PASS; `git diff --check` PASS.
- Límite: no se hizo revisión visual en navegador/Electron; el foco y el estado deshabilitado se comprobaron en jsdom.

## 2026-12-01 — Versión visible e instalador

- Petición del usuario: ver el número de versión en la ventana y compilar un instalable.
- Cambios:
  - `vite.config.ts` inyecta `__APP_VERSION__` desde `package.json`; `src/types/globals.d.ts` lo declara.
  - `src/App.tsx` fija `document.title = "StoryCreator v<versión>"`, que sustituye el título de la página y por tanto el de la ventana de Electron; `Sidebar.tsx` muestra también `v<versión>` bajo el nombre.
- Instalador: `npm run electron:build` (ya existía con `electron-builder`) generó `release/StoryCreator Setup 1.0.25.exe` (116.032.061 bytes) y `release/win-unpacked`. El script empaqueta `dist/` y `electron/`, y `release/` está en `.gitignore`.
- Verificación: `npm run lint` PASS; `npm test` PASS (15 archivos, 38/38); `npm run build` PASS; el bundle contiene `StoryCreator v1.0.25`; el instalador NSIS se generó con código de salida 0.
- Límite inicial (resuelto después): no se instaló ni abrió el instalador generado y electron-builder usaba el icono por defecto de Electron.

## 2026-12-01 — Icono propio y verificación empaquetada

- Icono: `build.win.icon = electron/icon.png` (PNG 256×256 ya existente, morado/violeta). Al reconstruir, electron-builder deja de avisar de icono por defecto; el icono extraído del `.exe` instalado con `System.Drawing.Icon` es el propio.
- Instalador reconstruido: metadatos `ProductName=StoryCreator`, `ProductVersion=1.0.25`, `FileDescription` y `CompanyName=PillSoftware`.
- Prueba de instalación real: `release/StoryCreator Setup 1.0.25.exe /S` terminó con código 0 e instaló en `%LOCALAPPDATA%\Programs\StoryCreator`; la app instalada arrancó y, vía CDP (`--remote-debugging-port=9223`), su `document.title` fue `StoryCreator v1.0.25` y el Sidebar mostró `v1.0.25`.
- Revisión visual de Grupos en `release/win-unpacked` con CDP y capturas: buscar «familia» deja la tarjeta «Familia»; buscar «zzz» muestra «Sin resultados para "zzz"»; al tabular desde el buscador el foco llega a «Editar» y el contenedor de acciones pasa de `opacity: 0` a `opacity: 1` por `focus-within`.
- Verificación: generación del instalador exit 0, arranque de las versiones empaquetada e instalada correcto. No hubo cambios de código tras el último `npm run lint` / `npm test` / `npm run build` en verde; solo cambió la configuración `build.win.icon` de `package.json`.
- Límite: el `.exe` expone el icono a 32×32; no se añadió un `.ico` multirresolución específico. La instalación de prueba permanece en el perfil del usuario.

## 2026-12-01 — Icono multirresolución y icono de ventana en desarrollo

- Petición: generar un `.ico` multirresolución para mejorar el icono del instalador y del escritorio, y usar el icono propio también en la ventana durante el desarrollo con Electron.
- Generación: `scripts/make-icon.mjs` (nuevo, `npm run icon:build`) usa `sharp` (ya en devDependencies, sin paquetes nuevos) y escribe `electron/icon.ico` con entradas BMP de 16, 24, 32, 48, 64 y 128 px y una entrada PNG de 256 px. Comprobación del contenedor: tipo 1, 7 entradas con los tamaños y offsets esperados (122.847 bytes).
- Empaquetado: `build.win.icon` pasa a `electron/icon.ico`; `electron-builder` regeneró `release/StoryCreator Setup 1.0.25.exe` sin avisos de icono.
- Ventana: `electron/main.js` añade `icon: path.join(__dirname, 'icon.ico')` a `BrowserWindow`, de modo que la ventana de desarrollo también muestra el icono propio.
- Verificación del `.exe`: `diagnostics/probe_exe_icon.ps1` extrajo con `PrivateExtractIcons` el icono de `release/win-unpacked/StoryCreator.exe` a 16, 24, 32, 48, 64, 128 y 256 px; los siete archivos existen con su tamaño real y una hoja de contactos con 16/32/48/256 mostró el icono morado nítido.
- Verificación de la ventana en desarrollo: con `vite` en 5173 y `NODE_ENV=development electron . --remote-debugging-port=9333`, CDP confirmó el título `StoryCreator v1.0.25`; `diagnostics/probe_window_icon.ps1` leyó `WM_GETICON` de esa ventana y el PNG de 32 px resultante coincidió byte a byte (SHA-256) con el icono de 32 px del `.ico`; la hoja ampliada de 32 y 16 px mostró el icono morado.
- Verificación: `npm run lint` PASS; `npm test` PASS (15 archivos, 38/38); `npm run build` PASS; `npm run electron:build` exit 0. Las instancias de prueba de Electron y Vite se cerraron.
- Límite: el icono de 256 px se reescala desde el PNG de origen de 256×256; no hay arte vectorial distinto para cada tamaño.

## 2026-12-01 — Instalador regenerado con el icono multirresolución

- Petición: confirmar los cambios en Git y volver a generar el instalable.
- Git: árbol limpio y `main` en `05ec2ed`, ya subido a `origin/main`; no había cambios de código pendientes.
- Primer intento de `npm run electron:build` fallido con `EPERM: operation not permitted, rename 'release\win-unpacked.tmp' -> 'release\win-unpacked'`, también con un directorio de salida alternativo. Causa localizada: un `vite` de desarrollo había quedado vivo (el cierre anterior mató el wrapper de npm, no el proceso hijo) y mantenía abierta la carpeta del proyecto, impidiendo el renombrado en Windows. Tras cerrarlo, el renombrado manual funcionó.
- Reconstrucción: `npm run electron:build` exit 0 sin avisos de icono; `release/StoryCreator Setup 1.0.25.exe` regenerado (116.217.829 bytes, 13:34) con `ProductName=StoryCreator`, `ProductVersion=1.0.25`, `CompanyName=PillSoftware`.
- Icono verificado en ambos ejecutables: `diagnostics/probe_exe_icon.ps1` extrajo 16, 24, 32, 48, 64, 128 y 256 px tanto del `Setup 1.0.25.exe` como de `release/win-unpacked/StoryCreator.exe`, todos con su tamaño real.
- Nota operativa: mientras haya un `vite` de desarrollo activo, el empaquetado puede fallar con `EPERM` al renombrar `win-unpacked`; hay que detener Vite antes de `npm run electron:build`.
