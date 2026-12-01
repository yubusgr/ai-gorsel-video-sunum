// SAHİBİ: işçi 'anlatim'. S4 — İki farklı soru (slayt 8). Metinler SPEC.md'den birebir.
// Olay: tek gürültü bulutu → gövde çizilir → ikiye ayrılır. Üst kol sıradaki kelimelere (token dizisi),
// alt kol fenere akar; fener bulanıklıktan doğar. Scroll yalnız state.p'yi tweenler, render onu okur.
// BEAT tablosu (konuşma Rev6 §2, Salih'in son karşılaştırma cümlesi; pin +=380%):
//  0–.14  bulut + başlık belirir → "Kısacası" (hareket .00–.08, dinlenme .08–.14)
//  .14–.30 ikiye ayrılacak yolun gövdesi çizilir → karşılaştırmaya giriş (hareket .14–.26, dinlenme .26–.30)
//  .30–.56 üst kol + kelime kutuları + ChatGPT sorusu → "ChatGPT 'sıradaki kelime ne?' diye sorarken" (hareket .30–.46, dinlenme .46–.56)
//  .56–1   alt kol + fener + görsel model sorusu → "bu modeller 'bu karın altında ne var?' diye soruyor" (hareket .56–.84, dinlenme .84–1)
const NS = 'http://www.w3.org/2000/svg';
// Palet yardımcıları: renkler token'dan okunur (sabit renk yok)
const HAFIF = () => !!window.__sunum?.hafif;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const seg = (p, a, b) => clamp((p - a) / (b - a));
const ss = (t) => t * t * (3 - 2 * t);

export default async function init(el, ctx) {
  // Kumanda durakları: beat tablosundaki dinlenme noktaları (main.js okur)
  if (window.__sunum?.beats) window.__sunum.beats.s04 = [0.11, 0.28, 0.51, 0.92];
  const { gsap } = ctx;
  await ctx.loadCSS('../css/scenes/s04.css');
  el.classList.toggle('is-lite', HAFIF());
  el.innerHTML = `
    <div class="s04-stage">
      <div class="s04-box">
        <header class="s04-head">
          <p class="eyebrow">02 · ARKA PLAN</p>
          <h2 class="h1 glow">İki farklı soru</h2>
        </header>
        <div class="s04-cam">
        <svg class="s04-svg" viewBox="0 0 1600 900" aria-hidden="true">
          <defs>
            <filter id="s04-blur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter>
            <radialGradient id="s04-cloud"><stop offset="0" style="stop-color: var(--accent)" stop-opacity=".22"/><stop offset="1" style="stop-color: var(--accent)" stop-opacity="0"/></radialGradient>
          </defs>
          <circle class="s04-halo" cx="300" cy="560" r="190" fill="url(#s04-cloud)"/>
          <g class="s04-paths"></g>
          <g class="s04-tokens"></g>
          <g class="s04-dots"></g>
        </svg>
        <div class="s04-img"><img src="${ctx.asset('img/fener.webp')}" alt="Gürültüden doğan deniz feneri görseli"></div>
        <p class="h2 s04-q s04-qa">ChatGPT: <span class="accent">“Sıradaki kelime?”</span></p>
        <p class="h2 s04-q s04-qb">Görsel model: <span class="accent">“Altında ne var?”</span></p>
        </div>
      </div>
    </div>`;

  const svg = el.querySelector('svg');
  const gPaths = svg.querySelector('.s04-paths'), gTok = svg.querySelector('.s04-tokens'), gDots = svg.querySelector('.s04-dots');
  const halo = svg.querySelector('.s04-halo');
  const img = el.querySelector('.s04-img'), qa = el.querySelector('.s04-qa'), qb = el.querySelector('.s04-qb');
  const head = el.querySelector('.s04-head'), cam = el.querySelector('.s04-cam');
  // Kamera anahtarları [p, x%, y%, scale, rotX, rotY]: buluta dalış → üst kol → alt kol → geri çekil
  const CAM = [[0, 12, 4, 1.45, 14, 26], [.08, 9, 2, 1.35, 12, 21], [.14, 9, 2, 1.35, 12, 21],
    [.26, 6, 0, 1.25, 10, 16], [.30, 6, 0, 1.25, 10, 16], [.46, -14, 10, 1.18, 6, -10],
    [.56, -14, 10, 1.18, 6, -10], [.84, 0, 0, 1, 4, -4], [1, 0, 0, 1, 4, -4]];
  const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  const onPointer = (e) => { mouse.x = e.clientX / innerWidth - .5; mouse.y = e.clientY / innerHeight - .5; };
  let time = 0, lastP = 0;

  const D = {
    trunk: 'M300 560 C420 560 520 560 640 560',
    up: 'M640 560 C780 560 820 330 1000 330 L1480 330',
    down: 'M640 560 C780 560 820 640 960 640',
  };
  const mk = (tag, attrs, parent) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); parent.appendChild(n); return n; };
  const paths = {};
  for (const k of ['trunk', 'up', 'down']) {
    const glow = mk('path', HAFIF() ? { d: D[k], class: 's04-glow' } : { d: D[k], class: 's04-glow', filter: 'url(#s04-blur)' }, gPaths);
    const line = mk('path', { d: D[k], class: 's04-line' }, gPaths);
    const len = line.getTotalLength();
    for (const p of [glow, line]) { p.style.strokeDasharray = len; p.style.strokeDashoffset = len; }
    paths[k] = { glow, line, len };
  }
  // Token dizisi (üst kolun sonu): sırayla yanan kelime kutuları, sonuncusu "sıradaki"
  const TOK = 6, tokens = [];
  for (let i = 0; i < TOK; i++) {
    tokens.push(mk('rect', { x: 1010 + i * 80, y: 312, width: 64, height: 36, rx: 8, class: i === TOK - 1 ? 's04-tok s04-tok--q' : 's04-tok' }, gTok));
  }
  // Gürültü noktaları (sabit tohum)
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const N = 140, dots = [];
  for (let i = 0; i < N; i++) {
    const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * 150;
    const c = mk('circle', { r: (1.4 + rnd() * 2.6).toFixed(2), class: 's04-dot' }, gDots);
    dots.push({ c, hx: 300 + Math.cos(a) * r * 1.15, hy: 560 + Math.sin(a) * r * 0.8, ph: rnd() * 6.28, d: rnd(), branch: i % 2 ? 'down' : 'up' });
  }

  const draw = (k, t) => { const P = paths[k]; const off = P.len * (1 - t); P.glow.style.strokeDashoffset = off; P.line.style.strokeDashoffset = off; P.glow.style.opacity = t > 0 ? .55 : 0; };
  const fade = (n, t) => { n.style.opacity = t; n.style.filter = t < 1 && !HAFIF() ? `blur(${((1 - t) * 14).toFixed(1)}px)` : 'none'; n.style.transform = `translateY(${((1 - t) * 18).toFixed(1)}px)`; };

  function camera(p) {
    let i = 0; while (i < CAM.length - 2 && p > CAM[i + 1][0]) i++;
    const A = CAM[i], B = CAM[i + 1], t = ss(seg(p, A[0], B[0]));
    const v = A.map((a, k) => a + (B[k] - a) * t);
    mouse.sx += (mouse.x - mouse.sx) * .06; mouse.sy += (mouse.y - mouse.sy) * .06;
    cam.style.transform = `translate(${v[1].toFixed(2)}%, ${v[2].toFixed(2)}%) scale(${v[3].toFixed(3)}) rotateX(${(v[4] - mouse.sy * 8).toFixed(2)}deg) rotateY(${(v[5] + mouse.sx * 10).toFixed(2)}deg)`;
  }
  function render(p) {
    lastP = p; camera(p);
    const tIn = ss(seg(p, 0, .08)), tTrunk = ss(seg(p, .14, .26)), tUp = ss(seg(p, .3, .4)), tDown = ss(seg(p, .56, .68));
    fade(head, ss(seg(p, 0, .07)));
    halo.style.opacity = tIn * (1 - .6 * tDown);
    draw('trunk', tTrunk); draw('up', tUp); draw('down', tDown);
    const tp = seg(p, .34, .44);
    tokens.forEach((r, i) => r.classList.toggle('is-on', tp * (TOK + .2) >= i + .1));
    fade(qa, ss(seg(p, .38, .46)));
    const ti = ss(seg(p, .62, .78));
    img.style.opacity = ti;
    img.style.filter = ti < 1 ? `${HAFIF() ? '' : `blur(${((1 - ti) * 24).toFixed(1)}px) `}saturate(${(.3 + .7 * ti).toFixed(2)})` : 'none';
    img.style.transform = `scale(${(1.06 - .06 * ti).toFixed(3)})`;
    img.classList.toggle('is-hot', ti > .95);
    fade(qb, ss(seg(p, .74, .84)));
    for (const o of dots) {
      const jit = 3 + (1 - tTrunk) * 9;
      let x = o.hx + Math.sin(o.ph + p * 30 + time * (1 + o.d)) * jit, y = o.hy + Math.cos(o.ph * 1.3 + p * 26 + time * 1.3) * jit;
      let op = tIn * (.35 + .5 * o.d);
      const [a, b] = o.branch === 'up' ? [.16, .42] : [.5, .74];
      const f = ss(seg(p, a + o.d * .12, b - .1 + o.d * .1));
      if (f > 0) {
        const L1 = paths.trunk.len, s = f * (L1 + paths[o.branch].len);
        const pt = s < L1 ? paths.trunk.line.getPointAtLength(s) : paths[o.branch].line.getPointAtLength(s - L1);
        const k = ss(clamp(f * 1.6));
        x += (pt.x - x) * k; y += (pt.y - y) * k;
        if (f > .85) op *= (1 - f) / .15;
      }
      o.c.setAttribute('cx', x.toFixed(1)); o.c.setAttribute('cy', y.toFixed(1)); o.c.style.opacity = op.toFixed(3);
    }
  }

  if (ctx.reduced) { el.classList.add('is-static'); render(1); return; }
  if (window.__sunum?.fare === true) addEventListener('pointermove', onPointer, { passive: true });
  const state = { p: 0 };
  render(0);
  // Sürekli canlılık: kaydırma dursa da bulut nefes alır, kamera fareye süzülür (yalnız ekrandayken)
  let vis = false;
  const observer = new IntersectionObserver(([e]) => { vis = e.isIntersecting; });
  observer.observe(el);
  const tick = (_, dt) => { if (!vis) return; time += dt / 1000; render(state.p); };
  gsap.ticker.add(tick);
  const tween = gsap.to(state, {
    p: 1, ease: 'none', onUpdate: () => render(state.p),
    scrollTrigger: { trigger: el, start: 'top top', end: '+=380%', pin: true, scrub: 0.8, invalidateOnRefresh: true },
  });
  const cleanup = () => { observer.disconnect(); gsap.ticker.remove(tick); tween.kill(); removeEventListener('pointermove', onPointer); removeEventListener('pagehide', cleanup); };
  addEventListener('pagehide', cleanup, { once: true });
}
