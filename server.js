const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const app = express();
const server = http.createServer(app);
const io = new Server(server);
app.use(express.static('public'));
let waiting = null;

io.on('connection', (s) => {
  s.on('find-partner', () => {
    if (waiting && waiting.id !== s.id) {
      const p = waiting; waiting = null;
      s.partner = p.id; p.partner = s.id;
      s.emit('matched', { initiator: true });
      p.emit('matched', { initiator: false });
    } else { waiting = s; s.emit('waiting'); }
  });
  s.on('signal', d => s.partner && io.to(s.partner).emit('signal', d));
  s.on('beat', b => s.partner && io.to(s.partner).emit('beat', b));
  s.on('next', () => {
    if (waiting && waiting.id === s.id) waiting = null;
    if (s.partner) {
      io.to(s.partner).emit('partner-left');
      const ps = io.sockets.sockets.get(s.partner);
      if (ps) ps.partner = null;
      s.partner = null;
    }
  });
  s.on('disconnect', () => {
    if (waiting && waiting.id === s.id) waiting = null;
    if (s.partner) io.to(s.partner).emit('partner-left');
  });
});
server.listen(process.env.PORT || 3000, () => console.log('RnF Live pret'));
