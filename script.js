const NAME = 'Meu amor'; // <- troque pelo nome dela
const $ = s => document.querySelector(s), rnd = (a, b) => a + Math.random() * (b - a);
$('#pname').textContent = NAME;
const go = id => document.querySelectorAll('.scr').forEach(e => e.classList.toggle('on', e.id === id));

/* sons (gerados no navegador) */
let ac;
const audio = () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch (e) {} return ac; };
function tone(f, t = 0, d = .5, type = 'sine', v = .1) {
  const a = audio(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain(), n = a.currentTime + t;
  o.type = type; o.frequency.setValueAtTime(f, n);
  g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v, n + .02); g.gain.exponentialRampToValueAtTime(.0001, n + d);
  o.connect(g).connect(a.destination); o.start(n); o.stop(n + d + .05);
}
const tudum = () => { tone(98, 0, 1, 'triangle', .3); tone(147, .4, 1.6, 'triangle', .3); };
const chime = () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * .11, .6));

/* perfil -> abertura -> pergunta */
$('#start').onclick = () => { audio(); go('intro'); tudum(); setTimeout(() => go('title'), 2800); };

/* botão NÃO: foge só quando ela clica ou toca */
const yes = $('#yes'), no = $('#no'), slot = $('#slot');
const LABELS = ['🙈 NÃO', 'Tem certeza? 🥺', 'Pensa de novo...', 'Não vale! 😤', 'Clica no SIM 💖', 'Tá difícil, hein 😂', 'Haha, fugi! 🏃'];
let tries = 0, last = 0, done = false;
function flee(e) {
  if (done) return; if (e.cancelable) e.preventDefault();
  const t = Date.now(); if (t - last < 180) return; last = t; tries++;
  const r = no.getBoundingClientRect();
  if (!no.classList.contains('free')) {
    slot.style.width = r.width + 'px'; slot.style.height = r.height + 'px'; slot.style.display = 'inline-block';
    document.body.appendChild(no); no.style.left = r.left + 'px'; no.style.top = r.top + 'px'; no.classList.add('free'); void no.offsetWidth;
  }
  no.textContent = LABELS[tries % LABELS.length];
  const w = no.offsetWidth, h = no.offsetHeight, m = 12, vw = innerWidth, vh = innerHeight, y = yes.getBoundingClientRect(), c = no.getBoundingClientRect();
  let px, py, n = 0, ok;
  do {
    px = rnd(m, Math.max(m, vw - w - m)); py = rnd(m + 30, Math.max(m + 30, vh - h - m)); n++;
    ok = !(px < y.right + 10 && px + w > y.left - 10 && py < y.bottom + 10 && py + h > y.top - 10) && Math.hypot(px - c.left, py - c.top) > 110;
  } while (!ok && n < 40);
  no.style.left = Math.min(px, vw - w - m) + 'px'; no.style.top = Math.min(py, vh - h - m) + 'px';
  no.style.transform = `rotate(${rnd(-12, 12)}deg)`;
  yes.style.setProperty('--s', Math.min(1 + tries * .05, 1.35));
}
['pointerdown', 'click'].forEach(ev => no.addEventListener(ev, flee));
no.addEventListener('touchstart', flee, { passive: false });

/* confetes de corações + fogos */
const cv = $('#fx'), ctx = cv.getContext('2d'), COL = ['#e50914', '#ff6b81', '#ffffff', '#ffd166', '#b388ff'];
let W, H, hearts = [], sparks = [], run = false, fwT;
function size() { const d = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); }
size(); addEventListener('resize', size);
function burst() {
  const x = rnd(W * .1, W * .9), y = rnd(H * .1, H * .5), c = COL[Math.floor(rnd(0, COL.length))];
  for (let i = 0; i < 56; i++) { const a = Math.PI * 2 * i / 56, s = rnd(1.5, 4.5); sparks.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, l: 0, m: rnd(50, 85), c }); }
  tone(260, 0, .25, 'sine', .04);
}
function loop() {
  if (!run) return; ctx.clearRect(0, 0, W, H);
  hearts.forEach(p => { p.y += p.v; p.x += Math.sin(p.y / 40); p.r += p.vr; if (p.y > H + 30) { p.y = -30; p.x = rnd(0, W); }
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.font = p.s + 'px serif'; ctx.fillText(p.c, 0, 0); ctx.restore(); });
  sparks = sparks.filter(p => { p.x += p.vx; p.y += p.vy; p.vy += .05; p.vx *= .985; if (++p.l > p.m) return false;
    ctx.globalAlpha = 1 - p.l / p.m; ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, 2.2, 0, 7); ctx.fill(); ctx.globalAlpha = 1; return true; });
  requestAnimationFrame(loop);
}
function celebrate() {
  hearts = Array.from({ length: 70 }, (_, i) => ({ x: rnd(0, W), y: rnd(-H, 0), v: rnd(1.5, 3.5), s: rnd(14, 28), r: rnd(0, 6), vr: rnd(-.05, .05), c: ['❤️', '💖', '💕', '✨'][i % 4] }));
  run = true; loop(); burst(); fwT = setInterval(burst, 900);
}
function stopFx() { run = false; clearInterval(fwT); hearts = []; sparks = []; ctx.clearRect(0, 0, W, H); }

/* SIM! -> beijo na tela -> gatos abraçados */
yes.addEventListener('click', () => {
  if (done) return; done = true; no.style.display = 'none'; chime(); go('loading');
  setTimeout(() => { tone(700, 0, .1); tone(1050, .09, .14); }, 3000);
  setTimeout(() => { go('final'); chime(); celebrate(); }, 3900);
});

/* reiniciar */
$('#again').addEventListener('click', () => {
  stopFx(); done = false; tries = 0; go('title');
  no.classList.remove('free'); no.removeAttribute('style'); no.textContent = LABELS[0];
  slot.style.cssText = ''; slot.appendChild(no); yes.removeAttribute('style');
});
