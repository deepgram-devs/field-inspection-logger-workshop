// One connection to our own server, which passes everything on to Deepgram.
export function openStream({ engine, onMessage, onClose }) {
  const scheme = location.protocol === "https:" ? "wss" : "ws";
  const socket = new WebSocket(`${scheme}://${location.host}/stream?engine=${engine}`);
  socket.binaryType = "arraybuffer";
  socket.onmessage = (event) => onMessage(JSON.parse(event.data));
  socket.onclose = () => onClose?.();

  return {
    ready: new Promise((resolve, reject) => {
      socket.onopen = resolve;
      socket.onerror = () => reject(new Error("Could not open the stream. If you just switched steps, restart the app."));
    }),
    sendAudio: (chunk) => socket.readyState === WebSocket.OPEN && socket.send(chunk),
    send: (message) => socket.readyState === WebSocket.OPEN && socket.send(JSON.stringify(message)),
    close() {
      if (socket.readyState === WebSocket.OPEN) socket.send(JSON.stringify({ type: "CloseStream" }));
      socket.close();
    },
  };
}
