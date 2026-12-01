# 📖 StoryCreator v1.0.26

![StoryCreator](https://img.shields.io/badge/StoryCreator-v1.0.26-7c3aed?style=for-the-badge&logo=electron&logoColor=white)
![Electron](https://img.shields.io/badge/Electron-Desktop-47848f?style=flat-square&logo=electron)
![React](https://img.shields.io/badge/React-TypeScript-61dafb?style=flat-square&logo=react)
![Vite](https://img.shields.io/badge/Vite-8-646cff?style=flat-square&logo=vite)
![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)

> Aplicación de escritorio para crear personajes, lugares, grupos e historias con IA.
> Incluye Caption Studio, generación de imágenes desde captions, relaciones entre personajes, chat y exportación a PDF.

---

## ✨ Características

- 🎭 **Personajes** con ficha completa, rasgos y trasfondo
- 🗺️ **Lugares** y 👥 **Grupos** por temática
- 🎤 **Entrevistas** donde la IA pregunta y aprende de tu personaje
- 💬 **Chat** con personajes e historias interactivas
- 🖼️ **Caption Studio** y **Generación de imágenes** (ComfyUI / composición local)
- 🧠 **Memoria** que alimenta tus historias
- 🔗 **Relaciones** entre personajes
- 📄 **Exportación a PDF**
- 📋 **Consola** de registros

---

## 🏗️ Arquitectura

```
src/
├── components/   # Paneles de la interfaz
├── store/        # Zustand (personajes, lugares, grupos, imágenes, memoria, IA)
├── services/     # ai.ts (Ollama / OpenAI-compat / ComfyUI)
├── db/           # localStorage + IndexedDB
├── utils/        # composición de imágenes, exportación PDF, control SD
└── types/        # Tipos TypeScript
electron/         # Proceso principal, IPC, PDF, SD
spec/             # Especificaciones y pendientes
```

---

## 💾 Datos y proveedores

- Personajes, lugares, grupos, historias, conversaciones, relaciones y preferencias → `localStorage`
- Imágenes nuevas → IndexedDB (`storycreator`, almacén `images`)
- **Ollama**: modelos locales de texto y visión (por defecto `fluffy/l3-8b-stheno-v3.2` y `huihui_ai/qwen3.5-abliterated:4B`)
- **OpenAI / compatibles**: endpoint y clave configurados por el usuario
- **ComfyUI**: usa un servidor disponible (por defecto `http://127.0.0.1:8188`); si no hay, compone fotos asociadas o crea una tarjeta de texto

---

## 🚀 Desarrollo

Requiere Node.js `^20.19.0` o `>=22.12.0`.

```bash
npm run electron:dev   # desarrollo
npm test               # pruebas
npm run lint           # TypeScript + no-unused
npm run build          # build web
npm run electron:build # instalador Windows (release/)
```

---

## ⚙️ Configuración de IA

La configuración está en **Configuración IA** dentro de la app.
Las especificaciones y el estado de las correcciones están en `spec/` y `memory.md`.

---

## 📦 Instalador

El instalador de Windows se genera con `npm run electron:build` en `release/`.

---

<div align="center">
  <sub>Hecho con 💜 por PillSoftware</sub>
</div>
