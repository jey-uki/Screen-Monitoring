// Custom Next.js server with Socket.io support
// Run this instead of 'next start' for WebSocket support
// Usage: node server.js

const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');
const { Server } = require('socket.io');

const dev = process.env.NODE_ENV !== 'production';
const hostname = 'localhost';
const port = parseInt(process.env.PORT || '3000', 10);

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

// Store active peer connections
const sessions = new Map(); // sessionId -> Set of socketIds
const peerConnections = new Map(); // socketId -> { sessionId, userId, role, peerConnection }

app.prepare().then(() => {
  const httpServer = createServer(async (req, res) => {
    try {
      const parsedUrl = parse(req.url, true);
      await handle(req, res, parsedUrl);
    } catch (err) {
      console.error('Error occurred handling', req.url, err);
      res.statusCode = 500;
      res.end('internal server error');
    }
  });

  const io = new Server(httpServer, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
  });

  io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);

    socket.on('join-session', ({ sessionId, userId, role }) => {
      socket.join(sessionId);
      if (!sessions.has(sessionId)) {
        sessions.set(sessionId, new Set());
      }
      sessions.get(sessionId).add(socket.id);
      peerConnections.set(socket.id, { sessionId, userId, role, peerConnection: null });

      // Notify others in the session
      socket.to(sessionId).emit('user-joined', { userId, role });
    });

    socket.on('webrtc-offer', ({ offer, sessionId, targetUserId }) => {
      // Forward offer to target user
      socket.to(sessionId).emit('webrtc-offer', {
        offer,
        fromUserId: peerConnections.get(socket.id)?.userId,
        targetUserId,
      });
    });

    socket.on('webrtc-answer', ({ answer, sessionId, targetUserId }) => {
      // Forward answer to target user
      socket.to(sessionId).emit('webrtc-answer', {
        answer,
        fromUserId: peerConnections.get(socket.id)?.userId,
        targetUserId,
      });
    });

    socket.on('ice-candidate', ({ candidate, sessionId, targetUserId }) => {
      // Forward ICE candidate to target user
      socket.to(sessionId).emit('ice-candidate', {
        candidate,
        fromUserId: peerConnections.get(socket.id)?.userId,
        targetUserId,
      });
    });

    socket.on('disconnect', () => {
      const connection = peerConnections.get(socket.id);
      if (connection) {
        const { sessionId, userId } = connection;
        if (sessions.has(sessionId)) {
          sessions.get(sessionId).delete(socket.id);
          socket.to(sessionId).emit('user-left', { userId });
        }
        peerConnections.delete(socket.id);
      }
      console.log('Client disconnected:', socket.id);
    });
  });

  httpServer
    .once('error', (err) => {
      console.error(err);
      process.exit(1);
    })
    .listen(port, () => {
      console.log(`> Ready on http://${hostname}:${port}`);
    });
});

