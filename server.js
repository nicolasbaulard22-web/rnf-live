<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>RnF BATTLE - Live</title>
  <link rel="preconnect" href="https://googleapis.com">
  <link rel="preconnect" href="https://gstatic.com" crossorigin>
  <link href="https://googleapis.com" rel="stylesheet">
  <script src="/socket.io/socket.io.js"></script>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background-color: #0b0b0e;
      color: #ffffff;
      font-family: 'Chakra Petch', sans-serif;
      padding: 15px;
      text-align: center;
    }
    h1 {
      font-family: 'Permanent Marker', cursive;
      font-size: 2.6rem;
      color: #ff2a2a;
      letter-spacing: 3px;
      text-shadow: 2px 2px 0px #000;
      margin-bottom: 5px;
    }
    .status-bar {
      font-size: 0.9rem;
      color: #aaa;
      margin-bottom: 15px;
    }
    .join-btn {
      background: #222;
      color: #fff;
      border: 1px solid #ff2a2a;
      padding: 8px 16px;
      border-radius: 6px;
      font-family: 'Chakra Petch', sans-serif;
      font-weight: bold;
      margin-bottom: 15px;
      cursor: pointer;
    }
    .stage {
      display: flex;
      gap: 10px;
      justify-content: center;
      margin-bottom: 15px;
    }
    .rapper-box {
      flex: 1;
      max-width: 300px;
      background: #18181f;
      border: 2px solid #2e2e3a;
      border-radius: 10px;
      padding: 10px;
    }
    .video-slot {
      width: 100%;
      aspect-ratio: 3/4;
      background: #000;
      border-radius: 6px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #666;
      font-weight: bold;
      margin-bottom: 10px;
      overflow: hidden;
    }
    .video-slot.active {
      border: 2px solid #00ff66;
      color: #00ff66;
    }
    .vote-btn {
      width: 100%;
      padding: 12px;
      font-family: 'Permanent Marker', cursive;
      font-size: 1.1rem;
      background: #ff2a2a;
      color: white;
      border: none;
      border-radius: 6px;
      cursor: pointer;
    }
    .vote-btn:active { transform: scale(0.97); }
    .beat-bar {
      background: #18181f;
      padding: 12px;
      border-radius: 10px;
      max-width: 610px;
      margin: 0 auto;
    }
    audio { width: 100%; margin-top: 8px; }
  </style>
</head>
<body>

  <h1>RnF BATTLE</h1>
  <div class="status-bar">Spectateurs en direct : <strong id="viewers">0</strong></div>

  <button class="join-btn" id="joinBtn">🎤 MONTER SUR SCÈNE</button>

  <div class="stage">
    <div class="rapper-box">
      <div class="video-slot" id="slot1">EN ATTENTE R1...</div>
      <button class="vote-btn" onclick="vote('r1')">VOTER R1 (<span id="v1">0</span>)</button>
    </div>

    <div class="rapper-box">
      <div class="video-slot" id="slot2">EN ATTENTE R2...</div>
      <button class="vote-btn" onclick="vote('r2')">VOTER R2 (<span id="v2">0</span>)</button>
    </div>
  </div>

  <div class="beat-bar">
    <div>Instru : <strong>Prod beretta.mp3</strong></div>
    <audio id="beatPlayer" controls src="/Prod%20beretta.mp3"></audio>
  </div>

  <script>
    const socket = io();

    socket.on('stage-update', (data) => {
      document.getElementById('viewers').textContent = data.viewers || 0;
      document.getElementById('v1').textContent = data.v1 || 0;
      document.getElementById('v2').textContent = data.v2 || 0;

      const s1 = document.getElementById('slot1');
      s1.textContent = data.hasR1 ? 'RAPPEUR 1 EN LIVE 🔴' : 'EN ATTENTE R1...';
      s1.className = data.hasR1 ? 'video-slot active' : 'video-slot';

      const s2 = document.getElementById('slot2');
      s2.textContent = data.hasR2 ? 'RAPPEUR 2 EN LIVE 🔴' : 'EN ATTENTE R2...';
      s2.className = data.hasR2 ? 'video-slot active' : 'video-slot';
    });

    document.getElementById('joinBtn').onclick = () => {
      socket.emit('join-rapper');
    };

    socket.on('full', () => alert('La scène est complète (2 rappeurs max) !'));

    function vote(rapper) {
      socket.emit('vote', rapper);
    }
  </script>

</body>
</html>
