const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const app = express();
const server = http.createServer(app);
const io = new Server(server);
app.use(express.static('public'));

let stage = { r1: null, r2: null, v1: 0, v2: 0 };

function broadcastStage() {
  io.emit('stage-update', {
    hasR1: !!stage.r1,
    hasR2: !!stage.r2,
    v1: stage.v1,
    v2: stage.v2,
    viewers: io.engine.clientsCount
  });
}

io.on('connection', (s) => {
  broadcastStage();

  s.on('join-rapper', () => {
    if (!stage.r1) { stage.r1 = s.id; stage.v1 = 0; s.role = 'r1'; s.emit('role', 'r1'); }
    else if (!stage.r2 && stage.r1 !== s.id) { stage.r2 = s.id; stage.v2 = 0; s.role = 'r2'; s.emit('role', 'r2'); }
    else { s.emit('full'); return; }

    if (stage.r1 && stage.r2) {
      io.to(stage.r1).emit('start-duel', { target: stage.r2, initiator: true });
      io.to(stage.r2).emit('start-duel', { target: stage.r1, initiator: false });
    }
    broadcastStage();
  });

  s.on('join-viewer', () => {
    s.role = 'viewer';
    if (stage.r1) io.to(stage.r1).emit('viewer-join', s.id);
    if (stage.r2) io.to(stage.r2).emit('viewer-join', s.id);
    broadcastStage();
  });

  s.on('signal', ({ to, data }) => io.to(to).emit('signal', { from: s.id, data }));
  s.on('beat', (b) => io.emit('beat', b));
  s.on('vote', (who) => {
    if (who === 1 && !s.voted) { stage.v1++; s.voted = true; }
    if (who === 2 && !s.voted) { stage.v2++; s.voted = true; }
    broadcastStage();
  });

  s.on('disconnect', () => {
    if (stage.r1 === s.id) { stage.r1 = null; stage.v1 = 0; io.emit('rapper-left', 'r1'); }
    if (stage.r2 === s.id) { stage.r2 = null; stage.v2 = 0; io.emit('rapper-left', 'r2'); }
    broadcastStage();
  });
});

server.listen(process.env.PORT || 3000, () => console.log('RnF Battle Live pret'));
