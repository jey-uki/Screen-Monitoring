'use client';

import { io, Socket } from 'socket.io-client';

const API_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

let socket: Socket | null = null;

export function getSignalingSocket(): Socket {
  if (!socket) {
    socket = io(API_URL, {
      transports: ['websocket'],
      autoConnect: false,
    });
  }
  return socket;
}

export function connectSignaling(sessionId: string, userId: string, role: string) {
  const socket = getSignalingSocket();
  if (!socket.connected) {
    socket.connect();
  }
  socket.emit('join-session', { sessionId, userId, role });
  return socket;
}

export function disconnectSignaling() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}

