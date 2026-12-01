// Ortak giriş noktası. SAHİBİ: şef. Sahne işçileri bu dosyaya dokunmaz.
// Sahne sözleşmesi: js/scenes/sNN.js →
//   export default async function init(el, ctx) { ... }
//   (opsiyonel) init bir cleanup fonksiyonu döndürebilir → window.__sceneCleanup[id]
//   ctx = { gsap, ScrollTrigger, SplitText, lenis, reduced, video, sequence, loadCSS, loadThree, asset }
import * as video from './lib/video.js';
import * as sequence from './lib/sequence.js';

const { gsap, ScrollTrigger, SplitText, DrawSVGPlugin } = window;
gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin);

const params = new URLSearchParams(location.search);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Lenis opsiyonel: ?lenis=0 ya da reduced-motion ise kapalı.
let lenis = null;
if (window.Lenis && params.get('lenis') !== '0' && !reduced) {
  lenis = new window.Lenis({ lerp: 0.12, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop(); // Başla'ya kadar
}

// Yardımcılar
const asset = (p) => new URL(`../assets/${p}`, import.meta.url).href;
const loadCSS = (href) => new Promise((res) => {
  const l = document.createElement('link');
  l.rel = 'stylesheet'; l.href = new URL(href, import.meta.url).href;
  l.onload = l.onerror = () => res();
  document.head.appendChild(l);
});
let threeP;
const loadThree = () => (threeP ||= import('three'));

// Üst ilerleme çubuğu
gsap.to('#progress', {
  scaleX: 1, ease: 'none',
  // end fonksiyon + düşük öncelik: pin-spacer'lar eklendikten SONRA ölçülsün (yoksa çubuk ~%28'de doluyordu)
  scrollTrigger: { start: 0, end: () => ScrollTrigger.maxScroll(window), scrub: 0.3, refreshPriority: -100, invalidateOnRefresh: true },
});

// Başla kapısı → ses izni
const gate = document.getElementById('gate');
const soundBtn = document.getElementById('sound-toggle');
function openGate() {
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

// SplitText ölçümleri doğru olsun diye önce fontları bekle (en fazla 2,5 sn) — A6/4
try {
  await Promise.race([
    Promise.all([
      document.fonts.load('400 100px "Instrument Serif"'),
      document.fonts.load('italic 400 100px "Instrument Serif"'),
      document.fonts.load('300 20px Inter'),
      document.fonts.load('500 20px Inter'),
      document.fonts.load('400 13px "JetBrains Mono"'),
    ]),
    new Promise((r) => setTimeout(r, 2500)),
  ]);
} catch (_) { /* yedek fontla devam */ }

const ctx = { gsap, ScrollTrigger, SplitText, lenis, reduced, video, sequence, loadCSS, loadThree, asset };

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

// Pencere boyu ciddi değişirse pin mesafeleri bayat kalır → kaydırma oranını koruyup yeniden yükle.
history.scrollRestoration = 'manual';
try {
  const r = parseFloat(sessionStorage.getItem('scrollRatio'));
  sessionStorage.removeItem('scrollRatio');
  if (r > 0) setTimeout(() => {
    const y = r * (document.documentElement.scrollHeight - innerHeight);
    window.scrollTo(0, y);
    lenis?.scrollTo(y, { immediate: true, force: true });
    ScrollTrigger.update();
  }, 400);
} catch (_) {}
let lastW = innerWidth, lastH = innerHeight, resizeTimer;
addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    if (Math.abs(innerWidth - lastW) < 40 && Math.abs(innerHeight - lastH) < 40) return;
    lastW = innerWidth; lastH = innerHeight;
    try {
      const max = document.documentElement.scrollHeight - innerHeight;
      sessionStorage.setItem('scrollRatio', String(max > 0 ? scrollY / max : 0));
    } catch (_) {}
    location.reload();
  }, 450);
});
