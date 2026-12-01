const config = { provider: 'ollama', endpoint: 'http://localhost:11434', apiKey: '', model: 'fluffy/l3-8b-stheno-v3.2:latest' };
const messages = [{ role: 'system', content: 'Eres un escritor. Haz una pregunta. Termina con ?. SOLO la pregunta.' }];
async function* streamChat(messages, config) {
  const url = config.endpoint + '/api/chat';
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: config.model, messages: messages.map(m=>({role:m.role,content:m.content})), stream: true }),
  });
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      const json = JSON.parse(trimmed);
      const content = json.message?.content;
      if (typeof content === 'string') yield content;
    }
  }
}
(async () => {
  let full = '';
  for await (const c of streamChat(messages, config)) { full += c; process.stdout.write(c); }
  console.log('\nFULL LEN:', full.length);
})();
