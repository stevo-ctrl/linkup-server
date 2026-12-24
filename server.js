// Linkup server
// Keeps track of rooms, passes chat messages around, and helps friends'
// apps connect directly to each other for screen sharing (WebRTC signaling).

const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const PORT = process.env.PORT || 3000;
const MAX_HISTORY = 100; // chat messages remembered per room

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" },
  maxHttpBufferSize: 1e6,
});

// rooms: code -> { users: Map<socketId, {name, color}>, sharer: socketId|null, history: [] }
const rooms = new Map();

// The Linkup website itself (the same screens as the desktop app)
app.use(express.static(require("path").join(__dirname, "public")));
app.get("/health", (_req, res) => {
  res.send(`Linkup server is running. Active rooms: ${rooms.size}`);
});

function clean(text, max) {
  return String(text || "").trim().slice(0, max);
}

function userList(room) {
  return [...room.users.entries()].map(([id, u]) => ({
    id,
    name: u.name,
    color: u.color,
    sharing: room.sharer === id,
  }));
}

function pickColor(name) {
  const colors = ["#f97316", "#22c55e", "#3b82f6", "#a855f7", "#ec4899", "#eab308", "#14b8a6", "#ef4444"];
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return colors[h % colors.length];
}

io.on("connection", (socket) => {
  let roomCode = null;

  socket.on("join", ({ room, name }, reply) => {
    room = clean(room, 24).toUpperCase().replace(/[^A-Z0-9-]/g, "");
    name = clean(name, 24);
    if (!room || !name) return reply?.({ ok: false, error: "Room code and name are required." });

    if (!rooms.has(room)) rooms.set(room, { users: new Map(), sharer: null, history: [] });
    const r = rooms.get(room);

    const taken = [...r.users.values()].some((u) => u.name.toLowerCase() === name.toLowerCase());
    if (taken) return reply?.({ ok: false, error: "That name is already used in this room." });

    roomCode = room;
    r.users.set(socket.id, { name, color: pickColor(name) });
    socket.join(room);

    reply?.({ ok: true, room, you: socket.id, history: r.history, sharer: r.sharer });
    io.to(room).emit("users", userList(r));
    systemMessage(room, `${name} joined the room`);

    // If someone is already sharing, ask them to connect to the newcomer.
    if (r.sharer) io.to(r.sharer).emit("viewer-joined", { viewerId: socket.id });
  });

  socket.on("chat", ({ text, replyTo }) => {
    const r = rooms.get(roomCode);
    const user = r?.users.get(socket.id);
    text = clean(text, 2000);
    if (!user || !text) return;
    const msg = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      from: socket.id,
      name: user.name,
      color: user.color,
      text,
      replyTo: replyTo ? clean(replyTo, 200) : null,
      time: Date.now(),
      reactions: {},
    };
    r.history.push(msg);
    if (r.history.length > MAX_HISTORY) r.history.shift();
    io.to(roomCode).emit("chat", msg);
  });

  socket.on("react", ({ messageId, emoji }) => {
    const r = rooms.get(roomCode);
    const user = r?.users.get(socket.id);
    const msg = r?.history.find((m) => m.id === messageId);
    emoji = clean(emoji, 8);
    if (!user || !msg || !emoji) return;
    const list = msg.reactions[emoji] || [];
    msg.reactions[emoji] = list.includes(user.name) ? list.filter((n) => n !== user.name) : [...list, user.name];
    if (msg.reactions[emoji].length === 0) delete msg.reactions[emoji];
    io.to(roomCode).emit("reactions", { messageId, reactions: msg.reactions });
  });

  // Private messages (DMs) between two people in the same room
  socket.on("dm", ({ to, text }) => {
    const r = rooms.get(roomCode);
    const user = r?.users.get(socket.id);
    text = clean(text, 2000);
    if (!user || !text || !r.users.has(to)) return;
    const msg = { from: socket.id, to, name: user.name, color: user.color, text, time: Date.now() };
    io.to(to).emit("dm", msg);
    socket.emit("dm", msg);
  });

  socket.on("typing", (isTyping) => {
    const r = rooms.get(roomCode);
    const user = r?.users.get(socket.id);
    if (user) socket.to(roomCode).emit("typing", { name: user.name, isTyping: !!isTyping });
  });

  // Floating emoji reactions over the video
  socket.on("burst", (emoji) => {
    const r = rooms.get(roomCode);
    if (r?.users.has(socket.id)) io.to(roomCode).emit("burst", clean(emoji, 8));
  });

  // ---- Screen sharing ----
  socket.on("start-share", (reply) => {
    const r = rooms.get(roomCode);
    if (!r) return;
    if (r.sharer && r.sharer !== socket.id) {
      const name = r.users.get(r.sharer)?.name || "Someone";
      return reply?.({ ok: false, error: `${name} is already sharing. Only one person can share at a time.` });
    }
    r.sharer = socket.id;
    const viewers = [...r.users.keys()].filter((id) => id !== socket.id);
    reply?.({ ok: true, viewers });
    io.to(roomCode).emit("users", userList(r));
    io.to(roomCode).emit("sharer", socket.id);
    systemMessage(roomCode, `${r.users.get(socket.id).name} started sharing their screen`);
  });

  socket.on("stop-share", () => stopShare());

  // WebRTC messages are just passed between the two people
  socket.on("signal", ({ to, data }) => {
    const r = rooms.get(roomCode);
    if (r?.users.has(to)) io.to(to).emit("signal", { from: socket.id, data });
  });

  socket.on("disconnect", () => {
    const r = rooms.get(roomCode);
    if (!r) return;
    stopShare();
    const user = r.users.get(socket.id);
    r.users.delete(socket.id);
    if (r.users.size === 0) {
      rooms.delete(roomCode);
      return;
    }
    io.to(roomCode).emit("users", userList(r));
    io.to(roomCode).emit("peer-left", socket.id);
    if (user) systemMessage(roomCode, `${user.name} left the room`);
  });

  function stopShare() {
    const r = rooms.get(roomCode);
    if (!r || r.sharer !== socket.id) return;
    r.sharer = null;
    io.to(roomCode).emit("sharer", null);
    io.to(roomCode).emit("users", userList(r));
    systemMessage(roomCode, `${r.users.get(socket.id)?.name || "Someone"} stopped sharing`);
  }

  function systemMessage(room, text) {
    io.to(room).emit("system", { text, time: Date.now() });
  }
});

server.listen(PORT, () => {
  console.log(`Linkup server running on port ${PORT}`);
  console.log(`Local address: http://localhost:${PORT}`);
});
