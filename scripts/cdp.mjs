const ws = new WebSocket("ws://127.0.0.1:9222/devtools/page/5985EC6C943E5769122E5BD2D9328ADF");
ws.onopen = () => {
  ws.send(JSON.stringify({id:1, method:"Runtime.evaluate", params:{expression:"Array.from(document.querySelectorAll(\"button\")).map(b=>b.textContent.trim()).filter(t=>/nuevo|crear|añadir/i.test(t))"}}));
};
ws.onmessage = (m) => { console.log(m.data); ws.close(); };
ws.onerror = (e) => console.error("err", e);
