const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());

const server = http.createServer(app);

// CORS හදලා තියෙන්නේ Phone එකටයි PC එකටයි දෙකටම කතා කරන්න පුළුවන් වෙන්න
const io = new Server(server, {
  cors: {
    origin: "*", 
    methods: ["GET", "POST"]
  }
});

io.on('connection', (socket) => {
  console.log(`🔌 New device connected! ID: ${socket.id}`);

  // Phone එකෙන් PC එකට 'offer' එකක් යවද්දී
  socket.on('send-offer', (data) => {
    console.log(`Sending offer to: ${data.targetId}`);
    // අදාළ PC එකට විතරක් යවනවා
    socket.to(data.targetId).emit('receive-offer', {
      offer: data.offer,
      senderId: socket.id
    });
  });

  // PC එකෙන් Phone එකට 'answer' එකක් යවද්දී
  socket.on('send-answer', (data) => {
    console.log(`Sending answer back to: ${data.targetId}`);
    socket.to(data.targetId).emit('receive-answer', {
      answer: data.answer
    });
  });

  // IP Addresses (ICE Candidates) මාරු කරගනිද්දී
  socket.on('send-ice-candidate', (data) => {
    socket.to(data.targetId).emit('receive-ice-candidate', {
      candidate: data.candidate
    });
  });

  socket.on('disconnect', () => {
    console.log(`❌ Device disconnected: ${socket.id}`);
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`🚀 Signaling Server is running on port ${PORT}`);
});