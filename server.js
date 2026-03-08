const express   = require("express");
const http      = require("http");
const WebSocket = require("ws");
const path      = require("path");
const { networkInterfaces } = require("os");

const app    = express();
const server = http.createServer(app);
const wss    = new WebSocket.Server({ server, maxPayload: 4 * 1024 * 1024 });

app.use(express.static(path.join(__dirname, "public")));

// Each phone gets a unique ID and color
const PHONE_COLORS = [
  "#ff6b6b","#ffd93d","#6bcb77","#4d96ff",
  "#ff922b","#cc5de8","#20c997","#f06595",
  "#74c0fc","#a9e34b","#ff8787","#63e6be",
];

let phoneIdCounter = 0;
const phones   = new Map(); // id → { ws, color, name }
const viewers  = new Set();

function broadcast(obj) {
  const str = JSON.stringify(obj);
  for (const vws of viewers) {
    if (vws.readyState === WebSocket.OPEN) {
      try { vws.send(str); } catch {}
    }
  }
}

wss.on("connection", (ws) => {
  let role = null, phoneId = null;

  ws.on("message", (raw) => {
    let msg;
    try { msg = JSON.parse(raw); } catch { return; }

    // Registration
    if (msg.type === "register") {
      role = msg.role;

      if (role === "phone") {
        phoneId = ++phoneIdCounter;
        const color = PHONE_COLORS[(phoneId - 1) % PHONE_COLORS.length];
        const name  = msg.name || ("Phone " + phoneId);
        phones.set(phoneId, { ws, color, name });
        console.log(`📱 Phone ${phoneId} (${name}) connected — ${phones.size} total`);

        // Tell the phone its ID and color
        ws.send(JSON.stringify({ type: "assigned", id: phoneId, color, name }));

        // Tell all viewers about new phone
        broadcast({ type: "phone_join", id: phoneId, color, name });

        // Tell new phone about existing phones
        ws.send(JSON.stringify({ type: "phone_list", phones: [...phones.entries()].map(([id,p]) => ({ id, color: p.color, name: p.name })) }));
      }

      if (role === "viewer") {
        viewers.add(ws);
        console.log("🖥️  Viewer connected, total:", viewers.size);
        // Send current phone list to new viewer
        ws.send(JSON.stringify({ type: "phone_list", phones: [...phones.entries()].map(([id,p]) => ({ id, color: p.color, name: p.name })) }));
      }
      return;
    }

    // Forward gyro/gps/frame — tag with phone id
    if (role === "phone" && phoneId && (msg.type === "gyro" || msg.type === "gps" || msg.type === "frame")) {
      if (msg.type === "frame") console.log(`frame from phone ${phoneId}, size: ${raw.toString().length}, viewers: ${viewers.size}`);
      msg.id = phoneId;
      const out = JSON.stringify(msg);
      for (const vws of viewers) {
        if (vws.readyState === WebSocket.OPEN) {
          try { vws.send(out); } catch(e) { console.warn("Send error:", e.message); }
        }
      }
    }
  });

  ws.on("close", () => {
    if (role === "phone" && phoneId) {
      phones.delete(phoneId);
      broadcast({ type: "phone_leave", id: phoneId });
      console.log(`📱 Phone ${phoneId} disconnected — ${phones.size} remaining`);
    }
    if (role === "viewer") viewers.delete(ws);
  });

  ws.on("error", (err) => console.warn("WS error:", err.message));
});

// Heartbeat
const heartbeat = setInterval(() => {
  for (const ws of wss.clients) {
    if (ws.readyState === WebSocket.OPEN) ws.ping();
  }
}, 25000);
wss.on("close", () => clearInterval(heartbeat));

function getLocalIP() {
  for (const ifaces of Object.values(networkInterfaces())) {
    for (const iface of ifaces) {
      if (iface.family === "IPv4" && !iface.internal) return iface.address;
    }
  }
  return "localhost";
}

const PORT = process.env.PORT || 3000;
server.listen(PORT, "0.0.0.0", () => {
  const ip = getLocalIP();
  console.log("\n===========================================");
  console.log("✅ Server running!");
  console.log(`\n🖥️  Visualizer:  http://localhost:${PORT}/visualizer.html`);
  console.log(`📱 Phone page:   http://${ip}:${PORT}/phone.html`);
  console.log("\n⚠️  For public access, deploy to Railway/Render");
  console.log("===========================================\n");
});