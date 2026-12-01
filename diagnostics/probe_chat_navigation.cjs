const { app, BrowserWindow } = require('electron')

app.whenReady().then(async () => {
  const window = new BrowserWindow({ show: false, webPreferences: { contextIsolation: true, nodeIntegration: false } })
  try {
    await window.loadURL('http://127.0.0.1:5173')
    const result = await window.webContents.executeJavaScript(`(async () => {
      const { useConversationStore } = await import('/src/store/conversationStore.ts')
      useConversationStore.setState({
        currentConversationId: 'probe-only',
        messages: [{
          id: 'probe-message', role: 'assistant',
          content: '**Negrita** *cursiva* ' + String.fromCharCode(96) + 'código' + String.fromCharCode(96), timestamp: Date.now(),
        }],
      })
      const buttons = Array.from(document.querySelectorAll('aside nav button'))
      const chat = buttons.find((button) => button.textContent.includes('Chat con personajes'))
      if (!chat) return { found: false }
      chat.click()
      await new Promise((resolve) => setTimeout(resolve, 100))
      return {
        found: true,
        heading: document.querySelector('main h2')?.textContent?.trim(),
        bold: document.querySelector('main strong')?.textContent,
        italic: document.querySelector('main em')?.textContent,
        code: document.querySelector('main code')?.textContent,
      }
    })()`)
    console.log(JSON.stringify(result))
    if (!result.found || !result.heading?.includes('Chat & Historias') ||
        result.bold !== 'Negrita' || result.italic !== 'cursiva' || result.code !== 'código') {
      throw new Error('El panel de chat o el Markdown no se renderizó correctamente')
    }
    window.destroy()
    app.quit()
  } catch (error) {
    console.error(error)
    window.destroy()
    app.exit(1)
  }
}).catch((error) => {
  console.error(error)
  app.exit(1)
})
