import { defineConfig } from "vite";
import { WebSocketServer, WebSocket } from "ws";
import { randomBytes } from "node:crypto";

function wireless(server) {
  const ws = new WebSocketServer({ noServer: true, maxPayload: 65536 });
  const rooms = new Map();
  const send = (socket, message) => {
    if (socket?.readyState === WebSocket.OPEN)
      socket.send(JSON.stringify(message));
  };
  server.httpServer?.on("upgrade", (req, socket, head) => {
    if (req.url !== "/studio-pair") return;
    let origin;
    try {
      origin = new URL(req.headers.origin);
    } catch {
      socket.destroy();
      return;
    }
    if (origin.host !== req.headers.host) {
      socket.destroy();
      return;
    }
    ws.handleUpgrade(req, socket, head, (client) =>
      ws.emit("connection", client),
    );
  });
  ws.on("connection", (client) => {
    let room, role;
    client.on("message", (data) => {
      let msg;
      try {
        msg = JSON.parse(data);
      } catch {
        client.close(1003);
        return;
      }
      if (!msg || typeof msg !== "object") return;
      if (!role && msg.type === "display") {
        const code = randomBytes(4).toString("hex").toUpperCase();
        room = { code, display: client, phone: null, state: null };
        role = "display";
        rooms.set(code, room);
        send(client, { type: "pair", code });
        return;
      }
      if (!role && msg.type === "join") {
        room = rooms.get(msg.code);
        if (!room) {
          send(client, { type: "unavailable" });
          return;
        }
        role = "phone";
        room.phone?.close(1000, "replaced");
        room.phone = client;
        send(client, { type: "joined" });
        if (room.state) send(client, room.state);
        return;
      }
      if (role === "display" && msg.type === "state") {
        room.state = msg;
        send(room.phone, msg);
      } else if (
        role === "phone" &&
        client === room.phone &&
        msg.type === "control"
      ) {
        send(room.display, msg);
      }
    });
    client.on("error", () => client.terminate());
    client.on("close", () => {
      if (role === "display") {
        rooms.delete(room.code);
        send(room.phone, { type: "unavailable" });
        room.phone?.close();
      }
      if (role === "phone" && room.phone === client) room.phone = null;
    });
  });
  server.httpServer?.on("close", () => ws.close());
}
export default defineConfig({
  plugins: [
    {
      name: "studio-wireless",
      configureServer: wireless,
      configurePreviewServer: wireless,
    },
  ],
});
