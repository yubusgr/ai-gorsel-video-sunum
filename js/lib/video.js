// SAHİBİ: şef. Görünür olunca oyna / çıkınca dur. Aynı anda tek video oynar. Ses kapısı.
// Kullanım (sahne içinde):
//   const v = ctx.video.create({ src: ctx.asset('video/hamam-bocegi.mp4'), poster: ctx.asset('img/poster-hamam.webp'), sound: true });
//   kap.appendChild(v);  ctx.video.watch(v);   // ya da elle: ctx.video.play(v) / ctx.video.pause(v)
let audioUnlocked = false;
let soundOn = true;           // kullanıcı ses düğmesi
let current = null;           // şu an oynayan
const watched = new Set();

// --- Video kilidi: sesli/tek seferlik video oynarken tekerlek/dokunma kaydırması videoyu kesmesin.
// Kilit: video bitene kadar ya da kullanıcı → / PageDown / Space / Esc basana kadar (main.js release() çağırır).
let lenisRef = null;
let locked = null;            // kilitli video
export function configure({ lenis } = {}) { lenisRef = lenis || null; }
export const isLocked = () => !!locked;
function lockFor(v) {
  return; // 2026-12-02 Yusuf: kaydırma kilidi kapalı, kaydırma her zaman serbest
  locked = v; lenisRef?.stop(); document.documentElement.classList.add('is-video-locked');
  v.addEventListener('ended', release, { once: true });
}
export function release() {
  if (!locked) return;
  locked = null; document.documentElement.classList.remove('is-video-locked');
  if (!document.body.classList.contains('is-locked')) lenisRef?.start();
}
const block = (e) => { if (locked) e.preventDefault(); };
addEventListener('wheel', block, { passive: false, capture: true });
addEventListener('touchmove', block, { passive: false, capture: true });

// --- Ses reddedilirse küçük "sesi aç" ikonu
function unmuteBtn() { return document.getElementById('sound-unmute'); }
function showUnmute(v) {
  const b = unmuteBtn(); if (!b) return;
  b.hidden = false;
  b.onclick = () => { b.hidden = true; audioUnlocked = true; soundOn = true; v.muted = false; v.play().catch(() => {}); };
}

export function unlockAudio() {
  audioUnlocked = true;
  // Kullanıcı hareketi içinde sessiz bir oynat-durdur: Chrome etkinleştirmesini kalıcılaştırır.
  for (const v of watched) { try { v.muted = true; const p = v.play(); p?.then(() => v.pause()).catch(() => {}); } catch (_) {} }
  if (current) applySound(current);
}
export const isSoundOn = () => audioUnlocked && soundOn;
export function setSound(on) { soundOn = on; if (current) applySound(current); }

function applySound(v) { v.muted = !(audioUnlocked && soundOn && v.dataset.sound === '1'); }

export function create({ src, poster, sound = false, loop = false, className = '' } = {}) {
  const v = document.createElement('video');
  v.src = src; if (poster) v.poster = poster;
  v.muted = true; v.playsInline = true; v.preload = 'none'; v.loop = loop;
  v.setAttribute('playsinline', ''); v.setAttribute('muted', '');
  v.dataset.sound = sound ? '1' : '0';
  if (className) v.className = className;
  return v;
}

export function play(v) {
  if (current && current !== v) { if (locked === current) release(); current.pause(); }
  current = v;
  applySound(v);
  if (v.preload === 'none') v.preload = 'auto';
  const p = v.play();
  if (v.dataset.sound === '1') lockFor(v);
  p?.catch(() => {                                   // sesli reddedilirse sessiz dene + ikon göster
    const wantedSound = !v.muted;
    v.muted = true; v.play().catch(() => {});
    if (wantedSound) showUnmute(v);
  });
}
export function pause(v) {
  v.pause(); if (current === v) current = null;
  if (locked === v) release();
  const b = unmuteBtn(); if (b) b.hidden = true;
}

const io = new IntersectionObserver((entries) => {
  for (const e of entries) {
    const v = e.target;
    if (e.isIntersecting && e.intersectionRatio >= 0.5) { if (!document.body.classList.contains('is-locked')) play(v); }
    else if (!v.paused && locked !== v) pause(v);   // kilitli video görünürlükten çıksa da biter
  }
}, { threshold: [0, 0.5] });

export function watch(v) { watched.add(v); io.observe(v); return v; }
export function unwatch(v) { watched.delete(v); io.unobserve(v); }

// Sekme gizlenince durdur
document.addEventListener('visibilitychange', () => { if (document.hidden && current) current.pause(); });
