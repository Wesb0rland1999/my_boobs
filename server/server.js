const express = require('express');
const http = require('http');
const socketIO = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIO(server);

let videoLink = '';
let videoStartTime = null;
let usersOnline = [];

app.use(express.static(path.join(__dirname, '../public')));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

app.get('/room', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/room.html'));
});

io.on('connection', socket => {
  socket.on('join', username => {
    socket.username = username;
    usersOnline.push(username);
    io.emit('updateUsers', usersOnline);
    io.emit('chat', `${username} joined`);

    if (videoStartTime && videoLink) {
      const now = Date.now();
      const offset = Math.floor((now - videoStartTime) / 1000);
      socket.emit('syncVideo', { link: videoLink, offset });
    }
  });

  socket.on('chat', msg => {
    io.emit('chat', `${socket.username}: ${msg}`);
  });

  socket.on('setVideo', link => {
    videoLink = link;
    videoStartTime = Date.now() + 30000;
    io.emit('startCountdown', videoLink);
    setTimeout(() => {
      io.emit('playVideo', videoLink);
    }, 30000);
  });

  socket.on('disconnect', () => {
    usersOnline = usersOnline.filter(u => u !== socket.username);
    io.emit('updateUsers', usersOnline);
    io.emit('chat', `${socket.username} left`);
  });
});

server.listen(3000, () => {
  console.log('Server running on http://localhost:3000');
});