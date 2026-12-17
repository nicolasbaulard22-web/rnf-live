<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1.0,maximum-scale=1.0,user-scalable=no">
<title>RnF LIVE — Freestyle & Beat Roulette</title>
<script src="/socket.io/socket.io.js"></script>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: #070709; color: #fff; font-family: -apple-system, BlinkMacSystemFont, sans-serif; height: 100dvh; display: flex; flex-direction: column; overflow: hidden; }
  .topbar { position: absolute; top: 0; left: 0; right: 0; z-index: 20; padding: 14px 16px; display: flex; justify-content: space-between; align-items: center; background: linear-gradient(to bottom, rgba(0,0,0,0.85), transparent); }
  .brand { font-weight: 900; font-size: 1.1rem; letter-spacing: 1px; display: flex; align-items: center; gap: 6px; }
  .brand span { background: #ff0033; padding: 2px 7px; border-radius: 6px; font-size: 0.75rem; }
  #status { background: rgba(20,20,25,0.75); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.12); padding: 6px 12px; border-radius: 20px; font-size: 0.8rem; color: #f59e0b; font-weight: 700; }
  .stage { flex: 1; position: relative; background: #0d0d12; display: flex; flex-direction: column; }
  #rv { width: 100%; height: 100%; object-fit: cover; background: radial-gradient(circle, #1a1a24, #070709); }
  #lv { position: absolute; bottom: 145px; right: 14px; width: 105px; height: 145px; object-fit: cover; border-radius: 16px; border: 2px solid rgba(255,255,255,0.25); box-shadow: 0 8px 25px rgba(0,0,0,0.6); z-index: 15; background: #18181f; transform: scaleX(-1); }
  #timer { position: absolute; top: 56px; left: 16px; z-index: 15; background: rgba(255,0,51,0.2); border: 1px solid #ff0033; color: #fff; padding: 4px 10px; border-radius: 10px; font-weight: 800; font-size: 0.85rem; display: none; }
  .dock { position: absolute; bottom: 0; left: 0; right: 0; z-index: 20; padding: 12px 14px 22px; background: linear-gradient(to top, rgba(0,0,0,0.96) 75%, transparent); display: flex; flex-direction: column; gap: 10px; }
  .beat-bar { display: flex; gap: 8px; align-items: center; background: rgba(255,255,255,0.08); padding: 8px 12px; border-radius: 14px; border: 1px solid rgba(255,255,255,0.12); }
  select { flex: 1; background: transparent; color: #fff; border: none; font-weight: 700; font-size: 0.88rem; outline: none; }
  select option { background: #141418; color: #fff; }
  .btns { display: flex; gap: 10px; }
  button { border: none; border-radius: 14px; font-weight: 800; font-size: 0.95rem; padding: 14px; cursor: pointer; }
  #btnStart { flex: 2; background: linear-gradient(135deg, #22c55e, #16a34a); color: #000; }
  #btnNext { flex: 2; background: linear-gradient(135deg, #f59e0b, #d97706); color: #000; display: none; }
  #btnMute { flex: 0.6; background: rgba(255,255,255,0.12); color: #fff; }
  #btnRep { flex: 0.6; background: rgba(239,68,68,0.2); color: #ef4444; border: 1px solid rgba(239,68,68,0.4); }
</style>
</head>
<body>
  <div class="topbar">
    <div class="brand">RnF <span>LIVE</span></div>
    <div id="status">Prêt à lancer</div>
  </div>
  <div class="stage">
    <div id="timer">⏱ 60s</div>
    <video id="rv" autoplay playsinline></video>
    <video id="lv" autoplay muted playsinline></video>
  </div>
  <div class="dock">
    <div class="beat-bar" id="beatBox" style="display:none">
      <span>🎵</span>
      <select id="beatSelect" onchange="changeBeat(this.value, true)">
        <option value="">-- Choisir une instru RnF --</option>
        <option value="Prod beretta.mp3">Prod Beretta — RnF</option>
      </select>
      <button onclick="stopBeat()" style="padding:6px 10px;background:#333;color:#fff;border-radius:8px;font-size:0.8rem">⏹</button>
    </div>
    <audio id="player" loop></audio>
    <div class="btns">
      <button id="btnStart" onclick="start()">▶ Démarrer (18+)</button>
      <button id="btnNext" onclick="next()">Suivant ⏭</button>
      <button id="btnMute" onclick="toggleMute()" style="display:none">🎙️</button>
      <button id="btnRep" onclick="alert('Signalé et bloqué.');next()" style="display:none">⚠️</button>
    </div>
  </div>
<script>
const socket = io();
let ls, pc, muted = false, tInt;
const cfg = { iceServers: [{ urls: 'stun:google.com' }] };
const player = document.getElementById('player');
player.volume = 0.55;

function changeBeat(file, notify) {
  document.getElementById('beatSelect').value = file;
  if (!file) { player.pause(); player.src = ''; }
  else { player.src = '/' + encodeURIComponent(file); player.play(); }
  if (notify) socket.emit('beat', file);
}
function stopBeat() { changeBeat('', true); }

async function start() {
  if (!confirm('Confirmes-tu avoir 18 ans ou plus ?')) return;
  ls = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
  document.getElementById('lv').srcObject = ls;
  document.getElementById('btnStart').style.display = 'none';
  document.getElementById('btnNext').style.display = 'block';
  document.getElementById('btnMute').style.display = 'block';
  document.getElementById('btnRep').style.display = 'block';
  document.getElementById('beatBox').style.display = 'flex';
  next();
}
function toggleMute() {
  muted = !muted;
  ls.getAudioTracks()[0].enabled = !muted;
  document.getElementById('btnMute').innerText = muted ? '🔇' : '🎙️';
}
function startTimer() {
  clearInterval(tInt);
  let s = 60;
  const el = document.getElementById('timer');
  el.style.display = 'block';
  el.innerText = '⏱ ' + s + 's';
  tInt = setInterval(() => {
    s--;
    el.innerText = s > 0 ? '⏱ ' + s + 's' : '🔥 Temps écoulé !';
    if (s <= 0) clearInterval(tInt);
  }, 1000);
}
function next() {
  clearInterval(tInt);
  stopBeat();
  document.getElementById('timer').style.display = 'none';
  if (pc) { pc.close(); pc = null; }
  document.getElementById('rv').srcObject = null;
  document.getElementById('status').innerText = '🔍 Recherche...';
  socket.emit('next');
  socket.emit('find-partner');
}
socket.on('waiting', () => document.getElementById('status').innerText = '⏳ En attente...');
socket.on('beat', file => changeBeat(file, false));
socket.on('matched', async ({ initiator }) => {
  document.getElementById('status').innerText = '🔴 EN DIRECT';
  startTimer();
  pc = new RTCPeerConnection(cfg);
  ls.getTracks().forEach(t => pc.addTrack(t, ls));
  pc.ontrack = e => document.getElementById('rv').srcObject = e.streams[0];
  pc.onicecandidate = e => e.candidate && socket.emit('signal', { candidate: e.candidate });
  if (initiator) {
    const o = await pc.createOffer();
    await pc.setLocalDescription(o);
    socket.emit('signal', { offer: o });
  }
});
socket.on('signal', async d => {
  if (d.offer) {
    await pc.setRemoteDescription(d.offer);
    const a = await pc.createAnswer();
    await pc.setLocalDescription(a);
    socket.emit('signal', { answer: a });
  } else if (d.answer) await pc.setRemoteDescription(d.answer);
  else if (d.candidate) await pc.addIceCandidate(d.candidate);
});
socket.on('partner-left', () => {
  clearInterval(tInt);
  stopBeat();
  document.getElementById('status').innerText = '👋 Artiste déconnecté';
  if (pc) pc.close();
});
</script>
</body>
</html>


