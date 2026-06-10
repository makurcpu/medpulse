import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { config } from 'dotenv';

config();

const app = express();
const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:3000'],
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', connections: io.engine.clientsCount });
});

// Ambulance tracking namespace
const ambulanceNamespace = io.of('/ambulance');

ambulanceNamespace.on('connection', (socket) => {
  console.log('Ambulance connected:', socket.id);

  // Join ambulance room
  socket.on('join-ambulance', (ambulanceId: string) => {
    socket.join(`ambulance:${ambulanceId}`);
    console.log(`Ambulance ${ambulanceId} joined tracking`);
  });

  // Update ambulance location
  socket.on('update-location', ({ ambulanceId, latitude, longitude }: any) => {
    ambulanceNamespace.to(`ambulance:${ambulanceId}`).emit('location-update', {
      ambulanceId,
      latitude,
      longitude,
      timestamp: new Date().toISOString(),
    });
  });

  // Track ambulance (for users)
  socket.on('track-ambulance', (ambulanceId: string) => {
    socket.join(`ambulance:${ambulanceId}`);
    console.log(`User tracking ambulance ${ambulanceId}`);
  });

  socket.on('disconnect', () => {
    console.log('Ambulance disconnected:', socket.id);
  });
});

// Live chat namespace
const chatNamespace = io.of('/chat');

chatNamespace.on('connection', (socket) => {
  console.log('Chat user connected:', socket.id);

  // Join chat session
  socket.on('join-session', (sessionId: string) => {
    socket.join(`session:${sessionId}`);
    console.log(`User joined chat session ${sessionId}`);
  });

  // Send message
  socket.on('send-message', ({ sessionId, message, role }: any) => {
    chatNamespace.to(`session:${sessionId}`).emit('new-message', {
      sessionId,
      message,
      role,
      timestamp: new Date().toISOString(),
    });
  });

  // Typing indicator
  socket.on('typing', ({ sessionId, isTyping }: any) => {
    socket.to(`session:${sessionId}`).emit('typing-status', { sessionId, isTyping });
  });

  // Escalate to human agent
  socket.on('escalate', (sessionId: string) => {
    chatNamespace.to(`session:${sessionId}`).emit('escalated', {
      sessionId,
      timestamp: new Date().toISOString(),
    });
    console.log(`Session ${sessionId} escalated to human agent`);
  });

  socket.on('disconnect', () => {
    console.log('Chat user disconnected:', socket.id);
  });
});

// Start server
const PORT = process.env.REALTIME_PORT || 3002;

httpServer.listen(PORT, () => {
  console.log(`\n🔌 MedPulse Real-time Server running!`);
  console.log(`📍 Port: ${PORT}`);
  console.log(`🚑 Ambulance tracking: ws://localhost:${PORT}/ambulance`);
  console.log(`💬 Live chat: ws://localhost:${PORT}/chat`);
  console.log(`🔗 Health check: http://localhost:${PORT}/health\n`);
});
