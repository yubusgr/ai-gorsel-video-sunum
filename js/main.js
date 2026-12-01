// Ortak giriş noktası. SAHİBİ: şef. Sahne işçileri bu dosyaya dokunmaz.
// Sahne sözleşmesi: js/scenes/sNN.js →
//   export default async function init(el, ctx) { ... }
//   (opsiyonel) init bir cleanup fonksiyonu döndürebilir → window.__sceneCleanup[id]
//   ctx = { gsap, ScrollTrigger, SplitText, lenis, reduced, video, sequence, loadCSS, loadThree, asset, sunum }
// Global bayraklar (sahneler okur): window.__sunum = { fare, hafif, beats }
//   fare  : false → fare/imleç tepkisi kapalı (?fare=1 ile açılır)
//   hafif : ?hafif=1 → ağır efektleri azalt
//   beats : { sNN: [0.2, 0.5, ...] } → kumanda durakları (pin ilerlemesinin 0-1 kesirleri).
//           Alternatif: <section data-beats="0.2,0.5">. Sahne init içinde doldurabilir.
// Kumanda/klavye: → PageDown Space = sonraki durak, ← PageUp = önceki, Home/End, F = tam ekran, H = sunum modu.
import * as video from './lib/video.js';
import * as sequence from './lib/sequence.js';

const { gsap, ScrollTrigger, SplitText, DrawSVGPlugin, ScrollToPlugin } = window;
gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin, ScrollToPlugin);

const params = new URLSearchParams(location.search);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const sunum = (window.__sunum = {
  fare: params.get('fare') === '1',
  hafif: params.get('hafif') === '1',
  beats: {},
});
if (params.get('sunum') === '1') document.body.classList.add('is-sunum');

// Lenis opsiyonel: ?lenis=0 ya da reduced-motion ise kapalı.
let lenis = null;
if (window.Lenis && params.get('lenis') !== '0' && !reduced) {
  lenis = new window.Lenis({ lerp: 0.12, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop(); // Başla'ya kadar
}
video.configure({ lenis });

// Yardımcılar
const asset = (p) => new URL(`../assets/${p}`, import.meta.url).href;
const loadCSS = (href) => new Promise((res) => {
  const l = document.createElement('link');
  l.rel = 'stylesheet'; l.href = new URL(href, import.meta.url).href;
  l.onload = l.onerror = () => res();
  document.head.appendChild(l);
});
let threeP;
const loadThree = () => (threeP ||= import('three')); // importmap → js/vendor/three (yerel)

// Üst ilerleme çubuğu
gsap.to('#progress', {
  scaleX: 1, ease: 'none',
  // end fonksiyon + düşük öncelik: pin-spacer'lar eklendikten SONRA ölçülsün (yoksa çubuk ~%28'de doluyordu)
  scrollTrigger: { start: 0, end: () => ScrollTrigger.maxScroll(window), scrub: 0.3, refreshPriority: -100, invalidateOnRefresh: true },
});

// Başla kapısı → ses izni
const gate = document.getElementById('gate');
const soundBtn = document.getElementById('sound-toggle');
let gateOpen = false;
function openGate() {
  if (gateOpen) return; gateOpen = true;
  video.unlockAudio();
  gate.classList.add('is-hidden');
  document.body.classList.remove('is-locked');
  soundBtn.hidden = false;
  syncSoundBtn();
  lenis?.start();
  ScrollTrigger.refresh();
  setTimeout(() => gate.remove(), 900);
}
document.getElementById('gate-start').addEventListener('click', openGate, { once: true });
function syncSoundBtn() {
  const on = video.isSoundOn();
  soundBtn.setAttribute('aria-pressed', String(on));
  soundBtn.textContent = on ? 'Ses açık' : 'Ses kapalı';
}
soundBtn.addEventListener('click', () => { video.setSound(!video.isSoundOn()); syncSoundBtn(); });

// ---- Kumanda / klavye durakları ----
function stops() {
  const out = [0];
  for (const el of document.querySelectorAll('section[data-scene]')) {
    if (el.hidden) continue;
    const st = ScrollTrigger.getAll().find((t) => t.pin && (t.pin === el || el.contains(t.pin)));
    const box = el.parentElement?.classList.contains('pin-spacer') ? el.parentElement : el;
    const start = st ? st.start : box.getBoundingClientRect().top + scrollY;
    out.push(start);
    if (st) {
      const list = sunum.beats[el.dataset.scene] || (el.dataset.beats ? el.dataset.beats.split(',').map(Number) : []);
      for (const f of list) if (f > 0 && f <= 1) out.push(st.start + f * (st.end - st.start));
    }
  }
  const max = ScrollTrigger.maxScroll(window);
  return [...new Set(out.map((y) => Math.round(Math.min(Math.max(y, 0), max))))].sort((a, b) => a - b)
    .filter((y, i, arr) => i === 0 || y - arr[i - 1] > 8);
}
let navTween = null, navTarget = null;
function goTo(y) {
  navTarget = y;
  video.release();
  const dist = Math.abs(y - scrollY);
  const dur = reduced ? 0 : Math.min(2.2, Math.max(0.8, dist / innerHeight * 0.45));
  navTween?.kill();
  lenis?.stop();
  navTween = gsap.to(window, {
    scrollTo: { y, autoKill: false }, duration: dur, ease: 'power2.inOut',
    onComplete: () => {
      navTween = null; navTarget = null;
      if (lenis) { lenis.scrollTo(y, { immediate: true, force: true }); if (!video.isLocked()) lenis.start(); }
    },
  });
}
function step(dir) {
  const s = stops();
  const cur = navTarget ?? scrollY;
  const y = dir > 0 ? s.find((v) => v > cur + 4) : [...s].reverse().find((v) => v < cur - 4);
  if (y !== undefined) goTo(y);
}
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName) || e.target?.isContentEditable) return;
  const k = e.key;
  const next = k === 'ArrowRight' || k === 'PageDown' || k === ' ' || k === 'ArrowDown';
  const prev = k === 'ArrowLeft' || k === 'PageUp' || k === 'ArrowUp';
  if (!gateOpen) { if (next || k === 'Enter') { e.preventDefault(); openGate(); } return; }
  if (next) { e.preventDefault(); step(1); }
  else if (prev) { e.preventDefault(); step(-1); }
  else if (k === 'Home') { e.preventDefault(); goTo(0); }
  else if (k === 'End') { e.preventDefault(); goTo(ScrollTrigger.maxScroll(window)); }
  else if (k === 'Escape') video.release();
  else if (k === 'f' || k === 'F') {
    e.preventDefault();
    if (document.fullscreenElement) document.exitFullscreen?.(); else document.documentElement.requestFullscreen?.().catch(() => {});
  } else if (k === 'h' || k === 'H') document.body.classList.toggle('is-sunum');
}, { capture: true });
window.__sunumNav = { stops, step, goTo };

// SplitText ölçümleri doğru olsun diye önce fontları bekle (en fazla 2,5 sn) — A6/4
try {
  await Promise.race([
    Promise.all([
      document.fonts.load('400 100px "Instrument Serif"'),
      document.fonts.load('italic 400 100px "Instrument Serif"'),
      document.fonts.load('300 20px Inter'),
      document.fonts.load('500 20px Inter'),
      document.fonts.load('400 13px "JetBrains Mono"'),
      document.fonts.load('400 100px "Instrument Serif"', 'ğşıİöüç'),
      document.fonts.load('400 20px Inter', 'ğşıİöüç'),
    ]).then(() => document.fonts.ready),
    new Promise((r) => setTimeout(r, 2500)),
  ]);
} catch (_) { /* yedek fontla devam */ }

const ctx = { gsap, ScrollTrigger, SplitText, lenis, reduced, video, sequence, loadCSS, loadThree, asset, sunum };

// Sahneler paralel yüklenir; biri hata verirse diğerleri çalışır.
const sections = [...document.querySelectorAll('section[data-scene]')];
const only = params.get('sahne'); // ?sahne=s06 → yalnız o sahneyi çalıştır (işçi testi)
if (only) document.getElementById('gate-start').click(); // test modunda kapı otomatik açılır
// Cleanup kancası: init bir fonksiyon döndürürse window.__sceneCleanup[id] altında saklanır.
const cleanups = (window.__sceneCleanup = {});
await Promise.all(sections.map(async (el) => {
  const id = el.dataset.scene;
  if (only && only !== id) { el.hidden = true; return; }
  try {
    const mod = await import(`./scenes/${id}.js`);
    const c = await mod.default(el, ctx);
    if (typeof c === 'function') cleanups[id] = c;
  } catch (err) {
    console.error(`[${id}] sahne yüklenemedi:`, err);
    el.classList.add('scene--broken');
    el.innerHTML = `<div class="wrap center"><div><p class="eyebrow">${id}</p><p class="h2 muted">Sahne yüklenemedi</p></div></div>`;
  }
}));
ScrollTrigger.sort?.();
ScrollTrigger.refresh();

// Pencere boyu değişince yeniden yükleme YOK: kaydırma oranını koruyup ScrollTrigger.refresh().
history.scrollRestoration = 'manual';
let lastW = innerWidth, lastH = innerHeight, resizeTimer;
addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    if (Math.abs(innerWidth - lastW) < 40 && Math.abs(innerHeight - lastH) < 40) return;
    lastW = innerWidth; lastH = innerHeight;
    const max0 = ScrollTrigger.maxScroll(window);
    const ratio = max0 > 0 ? scrollY / max0 : 0;
    ScrollTrigger.refresh();
    const y = ratio * ScrollTrigger.maxScroll(window);
    if (lenis) { lenis.resize(); lenis.scrollTo(y, { immediate: true, force: true }); } else window.scrollTo(0, y);
    ScrollTrigger.update();
  }, 300);
});

