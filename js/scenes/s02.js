// BEAT TABLOSU (st.p → konuşma Rev6 §2, ilk iki paragraf, ~40 sn; pin +=720%):
//  0.00–0.06  dinlenme: buğulu cam, "Önce gürültü"            ← "Duştan çıktınız, ayna buğulanmış"
//  0.06–0.30  el buğuyu siler, gürültü görünür                  ← "Elinizle sildikçe… tek hamlede değil"
//  0.30–0.42  dinlenme: karlı ekran sabit                        ← "Yapay zekâ da… karlı ekran… gürültü"
//  0.42–0.48  metin B'ye geçer (eşik 0.44, geçiş 0.55 sn)         ← "Her adımda bir kısmını siliyor"
//  0.48–0.56  leke (dinlenme →0.62)                              ← "Önce bir leke çıkıyor"
//  0.62–0.70  şekil (dinlenme →0.74)                             ← "sonra şekil"
//  0.74–0.82  detay (dinlenme →0.86)                             ← "en son detaylar"
//  0.86–0.92  fener netleşir; 0.92–1 dinlenme                    ← "Milyonlarca resme bakarak öğrenmiş"
// SAHİBİ: işçi 'anlatim'. S2 — Gürültü (slayt 4-5). Metinler SPEC.md'den birebir.
// OLAY: buğulu cam → kaydırdıkça bir el buğuyu siliyor (canvas maske), altındaki
// gürültü adım adım fenere netleşiyor. Scroll yalnız `st.p`'yi tweenler; rAF onu okur.
const A = { eyebrow: '02 · ARKA PLAN', title: 'Önce gürültü', phrases: ['Buğulu ayna gibi', 'Karlı ekrandan başlar'] };
const B = { eyebrow: '02 · ARKA PLAN', title: 'Adım adım silmek', phrases: ['Leke → şekil → detay', 'Milyonlarca resimden öğrendi'] };
const block = (d, cls) => `
  <div class="s02-text ${cls}">
    <p class="eyebrow">${d.eyebrow}</p>
    <h2 class="h1 glow">${d.title}</h2>
    ${d.phrases.map((p) => `<p class="lead muted">${p}</p>`).join('')}
  </div>`;

// Palet yardımcıları: renkler token'dan okunur (sabit renk yok)
const tok = (n) => { const style = getComputedStyle(document.documentElement); return style.getPropertyValue(n).trim() || style.color; };
const rgbOf = (n) => { const v = tok(n); if (/^#[\da-f]{3}(?:[\da-f]{3})?$/i.test(v)) { const h = v.length === 4 ? v.slice(1).split('').map((c) => c + c).join('') : v.slice(1); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); } const parts = v.match(/[\d.]+/g); return parts?.length >= 3 ? parts.slice(0, 3).map(Number) : [0, 0, 0]; };
const rgba = (c, a) => `rgb(${c[0]} ${c[1]} ${c[2]} / ${a})`;
const HAFIF = () => !!window.__sunum?.hafif;
const clamp = (x) => Math.min(1, Math.max(0, x));
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const loadImg = (src) => new Promise((res, rej) => { const i = new Image(); i.decoding = 'async'; i.onload = () => res(i); i.onerror = rej; i.src = src; });

export default async function init(el, ctx) {
  // Kumanda durakları: beat tablosundaki dinlenme noktaları (main.js okur)
  if (window.__sunum?.beats) window.__sunum.beats.s02 = [0.36, 0.59, 0.72, 0.84, 0.96];
  const { gsap } = ctx;
  await ctx.loadCSS('../css/scenes/s02.css');
  el.classList.toggle('is-lite', HAFIF());
  const urls = ctx.sequence.framesFrom(ctx.asset('seq/gurultu'), 5);
  el.innerHTML = `
    <div class="s02-stage">
      <div class="s02-glow" aria-hidden="true"></div>
      <div class="wrap s02-grid">
        <div class="s02-copy">${block(A, 's02-a')}${block(B, 's02-b')}
          <div class="s02-steps" aria-hidden="true">${urls.map(() => '<i></i>').join('')}</div>
        </div>
        <div class="media s02-frame"><canvas role="img" aria-label="Buğulu camın ardında gürültüden deniz fenerine"></canvas></div>
      </div>
    </div>`;
  const a = el.querySelector('.s02-a'), b = el.querySelector('.s02-b');
  const dots = [...el.querySelectorAll('.s02-steps i')];
  const frame = el.querySelector('.s02-frame');

  if (ctx.reduced) {
    el.classList.add('is-static');
    frame.innerHTML = `<img src="${urls[4]}" alt="Deniz feneri" loading="lazy">`;
    dots.forEach((d) => d.classList.add('on'));
    return;
  }

  const imgs = await Promise.all(urls.map(loadImg));
  const W = 1280, H = 854; // kare oranı 3:2 (çizim çözünürlüğü sabit, CSS ölçekler)
  const canvas = el.querySelector('canvas');
  canvas.width = W; canvas.height = H;
  const g = canvas.getContext('2d');

  // Buğu katmanı: ilk karenin bulanık hali + soğuk sis + yoğuşma damlacıkları (bir kez üretilir).
  const fog = document.createElement('canvas'); fog.width = W; fog.height = H;
  const f = fog.getContext('2d');
  const cT = rgbOf('--text'), cB2 = rgbOf('--bg-2'), cA = rgbOf('--accent'); const lite = HAFIF();
  f.filter = lite ? 'none' : 'blur(26px)'; f.drawImage(imgs[0], -40, -40, W + 80, H + 80); f.filter = 'none';
  f.fillStyle = rgba(cT, 0.42); f.fillRect(0, 0, W, H);
  const vg = f.createRadialGradient(W / 2, H / 2, H * 0.2, W / 2, H / 2, W * 0.7);
  vg.addColorStop(0, rgba(cT, 0.10)); vg.addColorStop(1, rgba(cB2, 0.35));
  f.fillStyle = vg; f.fillRect(0, 0, W, H);
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 1400; i++) {
    const x = rnd() * W, y = rnd() * H, r = 0.6 + rnd() * rnd() * 3.2;
    f.fillStyle = rgba(cT, 0.10 + rnd() * 0.25);
    f.beginPath(); f.arc(x, y, r, 0, Math.PI * 2); f.fill();
  }
  const work = document.createElement('canvas'); work.width = W; work.height = H;
  const w = work.getContext('2d');

  // Silme yolu: elin yatay zikzak sürüşü (deterministik → geri kaydırınca buğu geri gelir).
  const PATH = [];
  const rows = 4;
  for (let r = 0; r < rows; r++) {
    const y = H * (0.16 + (r / (rows - 1)) * 0.68);
    for (let k = 0; k <= 60; k++) {
      const t = k / 60, dir = r % 2 ? 1 - t : t;
      PATH.push([W * (0.06 + dir * 0.88), y + Math.sin(t * Math.PI * 3 + r) * H * 0.04]);
    }
  }
  const brush = (x, y, rad, alpha) => {
    const gr = w.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, rgba(cT, alpha)); gr.addColorStop(0.6, rgba(cT, alpha * 0.85)); gr.addColorStop(1, rgba(cT, 0));
    w.fillStyle = gr; w.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  };

  const drawFrames = (q) => { // q: 0..4 arası sürekli kare indeksi
    const i0 = Math.floor(q), i1 = Math.min(4, i0 + 1), t = q - i0;
    g.globalAlpha = 1; g.drawImage(imgs[i0], 0, 0, W, H);
    if (t > 0.001 && i1 !== i0) { g.globalAlpha = t * t * (3 - 2 * t); g.drawImage(imgs[i1], 0, 0, W, H); g.globalAlpha = 1; }
  };

  const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  const onPointer = (e) => { mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = -(e.clientY / innerHeight * 2 - 1); };
  if (window.__sunum?.fare === true) addEventListener('pointermove', onPointer, { passive: true });
  const st = { p: 0 };
  let last = -1, lastPh = -1, lastDot = -1;
  const render = (time) => {
    const p = st.p;
    const wipe = ss(0.06, 0.30, p);           // buğu silinme
    const q = ss(0.48, 0.56, p) + ss(0.62, 0.70, p) + ss(0.74, 0.82, p) + ss(0.86, 0.92, p); // basamaklı netleşme
    const clar = q / 4;                       // gürültü → fener
    // Netleşirken nefes alan hafif yakınlaşma
    const zoom = 1.06 - 0.06 * clar;
    g.setTransform(zoom, 0, 0, zoom, (W - W * zoom) / 2, (H - H * zoom) / 2);
    drawFrames(clar * 4);
    g.setTransform(1, 0, 0, 1, 0, 0);

    if (wipe < 0.999) {
      w.globalCompositeOperation = 'source-over'; w.clearRect(0, 0, W, H);
      w.globalAlpha = 1 - 0.5 * ss(0.75, 1, wipe); // son kısımda buğu bütünüyle incelir
      w.drawImage(fog, 0, 0); w.globalAlpha = 1;
      w.globalCompositeOperation = 'destination-out';
      const n = Math.floor(wipe * PATH.length * 1.02);
      const rad = H * 0.13;
      for (let i = 0; i < Math.min(n, PATH.length); i += 1) brush(PATH[i][0], PATH[i][1], rad, 0.9);
      // uçtaki parmak izi parlaması
      g.drawImage(work, 0, 0);
      if (n > 0 && n < PATH.length) {
        const [hx, hy] = PATH[n - 1];
        const gl = g.createRadialGradient(hx, hy, 0, hx, hy, rad * 1.3);
        gl.addColorStop(0, rgba(cA, 0.22)); gl.addColorStop(1, rgba(cA, 0));
        g.fillStyle = gl; g.fillRect(hx - rad * 1.3, hy - rad * 1.3, rad * 2.6, rad * 2.6);
      }
    }
    // Metin fazı + adım göstergesi
    const ph = p > 0.44 ? 1 : 0;
    if (ph !== lastPh) {
      lastPh = ph;
      gsap.to(ph ? a : b, { autoAlpha: 0, y: ph ? -28 : 28, filter: HAFIF() ? 'none' : 'blur(12px)', duration: 0.55, ease: 'power2.out', overwrite: true });
      gsap.to(ph ? b : a, { autoAlpha: 1, y: 0, filter: HAFIF() ? 'none' : 'blur(0px)', duration: 0.8, ease: 'power3.out', overwrite: true });
    }
    const di = Math.round(clar * 4) + (p > 0.02 ? 0 : -1);
    if (di !== lastDot) { lastDot = di; dots.forEach((d, k) => d.classList.toggle('on', k <= di)); }
    frame.style.setProperty('--glow', (0.35 + 0.65 * clar).toFixed(3));
    // 3B: cam yatık başlar, silindikçe izleyiciye döner; netleşirken öne gelir
    const tilt = 1 - ss(0, 0.32, p);
    frame.style.transform = `perspective(1400px) rotateY(${-18 * tilt + mouse.sx * 4}deg) rotateX(${8 * tilt - mouse.sy * 3}deg) translateZ(${-120 * tilt + 40 * clar}px)`;
  };

  gsap.set(b, { autoAlpha: 0, y: 28, filter: HAFIF() ? 'none' : 'blur(12px)' });
  gsap.set(a, { autoAlpha: 1, y: 0, filter: HAFIF() ? 'none' : 'blur(0px)' }); lastPh = 0;

  // Ekran dışında render durur.
  let visible = false, raf = 0;
  const loop = (t) => { raf = requestAnimationFrame(loop); mouse.sx += (mouse.x - mouse.sx) * 0.08; mouse.sy += (mouse.y - mouse.sy) * 0.08;
    if (st.p !== last || Math.abs(mouse.x - mouse.sx) + Math.abs(mouse.y - mouse.sy) > 0.002) { last = st.p; render(t); } };
  const observer = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !raf) { last = -1; raf = requestAnimationFrame(loop); }
    else if (!visible && raf) { cancelAnimationFrame(raf); raf = 0; }
  }, { rootMargin: '10% 0px' });
  observer.observe(el);
  render(0);

  const tween = gsap.to(st, {
    p: 1, ease: 'none',
    scrollTrigger: { trigger: el, start: 'top top', end: '+=720%', pin: true, scrub: 1, invalidateOnRefresh: true },
  });
  const intro = gsap.fromTo(frame, { opacity: 0, filter: HAFIF() ? 'none' : 'blur(12px)' }, {
    opacity: 1, filter: HAFIF() ? 'none' : 'blur(0px)', duration: 1.1, ease: 'power3.out',
    scrollTrigger: { trigger: el, start: 'top 75%' },
  });
  const cleanup = () => { cancelAnimationFrame(raf); observer.disconnect(); tween.kill(); intro.kill(); gsap.killTweensOf([a, b]); removeEventListener('pointermove', onPointer); removeEventListener('pagehide', cleanup); };
  addEventListener('pagehide', cleanup, { once: true });
}
