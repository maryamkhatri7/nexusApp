module.exports = (io) => {
  const rooms = {};

  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id}`);

    socket.on('join-room', ({ roomId, userId, userName }) => {
      socket.join(roomId);
      if (!rooms[roomId]) rooms[roomId] = [];
      rooms[roomId].push({ socketId: socket.id, userId, userName });
      socket.to(roomId).emit('user-joined', { socketId: socket.id, userId, userName });
      const others = rooms[roomId].filter(p => p.socketId !== socket.id);
      socket.emit('existing-participants', others);
    });

    socket.on('offer', ({ to, offer }) => {
      io.to(to).emit('offer', { from: socket.id, offer });
    });

    socket.on('answer', ({ to, answer }) => {
      io.to(to).emit('answer', { from: socket.id, answer });
    });

    socket.on('ice-candidate', ({ to, candidate }) => {
      io.to(to).emit('ice-candidate', { from: socket.id, candidate });
    });

    socket.on('leave-room', (roomId) => {
      socket.leave(roomId);
      if (rooms[roomId]) {
        rooms[roomId] = rooms[roomId].filter(p => p.socketId !== socket.id);
        if (rooms[roomId].length === 0) delete rooms[roomId];
      }
      socket.to(roomId).emit('user-left', socket.id);
    });

    // ── In-call chat ──────────────────────────────────────────────────────
    socket.on('chat-message', ({ roomId, id, senderId, senderName, text, time }) => {
      // Broadcast to everyone else in the room
      socket.to(roomId).emit('chat-message', { id, senderId, senderName, text, time });
    });

    // ── Raise hand ────────────────────────────────────────────────────────
    socket.on('raise-hand', ({ roomId, raised }) => {
      socket.to(roomId).emit('hand-raised', { socketId: socket.id, raised });
    });

    socket.on('disconnect', () => {
      Object.keys(rooms).forEach((roomId) => {
        if (rooms[roomId]) {
          const wasIn = rooms[roomId].some(p => p.socketId === socket.id);
          if (wasIn) {
            rooms[roomId] = rooms[roomId].filter(p => p.socketId !== socket.id);
            socket.to(roomId).emit('user-left', socket.id);
            if (rooms[roomId].length === 0) delete rooms[roomId];
          }
        }
      });
      console.log(`Socket disconnected: ${socket.id}`);
    });
  });
};
