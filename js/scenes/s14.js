// SAHİBİ: işçi 'tipografi'. S14 — Kapanış (slayt 30). Metinler SPEC.md'den birebir.
// v2 olay: dağınık buz parçacıkları kaydırdıkça toplanıp teşekkür yazısını oluşturur; yazı belirince
// parçacıklar yukarı savrulup söner, glow yavaşça kapanır. Canvas yalnız scroll güncellemesinde çizilir.
export default async function init(el, ctx) {
  const { gsap, SplitText, reduced } = ctx;
  await ctx.loadCSS('./scenes/s14.css');
  el.classList.add('s14');
  if (window.__sunum?.hafif) el.classList.add('is-hafif');
  el.innerHTML = `
    <div class="s14__stage">
      <div class="s14__bg"><img src="${ctx.asset('img/kampus-2080.webp')}" alt="" width="1672" height="941" loading="lazy"></div>
      <div class="s14__shade" aria-hidden="true"></div>
      <canvas class="s14__fx" aria-hidden="true"></canvas>
      <div class="wrap center s14__in">
        <div>
          <h2 class="hero s14__title" data-title="Dinlediğiniz için teşekkürler">Dinlediğiniz için teşekkürler</h2>
          <p class="lead muted s14__names">Yusuf Gürsoy · Salih Emir Parlak</p>
        </div>
      </div>
    </div>`;

  if (reduced) return;

  const splits = [];
  const split = (...args) => { const result = SplitText.create(...args); splits.push(result); return result; };
  const scope = gsap.context(() => {

  const stage = el.querySelector('.s14__stage');
  const title = el.querySelector('.s14__title');
  const cv = el.querySelector('.s14__fx');
  const g = cv.getContext('2d');
  const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
  let W = 0, H = 0, dpr = 1, P = [];

  // Yazının piksellerinden hedef noktalar örnekle
  function build() {
    dpr = Math.min(devicePixelRatio || 1, 1.5);
    W = stage.clientWidth; H = stage.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    const sr = stage.getBoundingClientRect();
    const off = document.createElement('canvas');
    off.width = W; off.height = H;
    const o = off.getContext('2d');
    const cs = getComputedStyle(title);
    o.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    o.textBaseline = 'alphabetic';
    o.fillStyle = '#fff';
    // SplitText satırlarını değil, gerçek kutuları kullan: her kelimenin konumuna yaz
    title.querySelectorAll('.s14__w').forEach((w) => {
      const r = w.getBoundingClientRect();
      o.textAlign = 'left';
      o.fillText(w.textContent, r.left - sr.left, r.top - sr.top + r.height * 0.8);
    });
    const data = o.getImageData(0, 0, W, H).data;
    const pts = [];
    const step = Math.max(4, Math.round(W / 260));
    for (let y = 0; y < H; y += step) for (let x = 0; x < W; x += step) if (data[(y * W + x) * 4 + 3] > 128) pts.push([x, y]);
    const N = Math.min(pts.length, window.__sunum?.hafif ? 900 : 1400); // fare tepkisi yok (S14 fareye bağlı değil)
    P = Array.from({ length: N }, (_, i) => {
      const t = pts[Math.floor(i * pts.length / N)];
      const a = Math.random() * Math.PI * 2, d = 0.35 + Math.random() * 0.6;
      const b = Math.acos(Math.random() * 2 - 1);
      return { tx: t[0], ty: t[1], sx: Math.cos(a) * Math.sin(b) * W * d, sy: Math.cos(b) * H * d, sz: Math.sin(a) * Math.sin(b) * W * d,
        ex: t[0] + (Math.random() - 0.5) * 120, ey: t[1] - 80 - Math.random() * H * 0.5,
        r: 0.6 + Math.random() * 1.4, k: Math.random() };
    });
    draw();
  }

  const st = { gather: 0, fly: 0 };
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  function draw() {
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    if (st.fly >= 1) return;
    for (const p of P) {
      const lg = ease(gsap.utils.clamp(0, 1, st.gather * 1.3 - p.k * 0.3));
      // 3B küre: kaydırdıkça döner ve hedefe çöker (perspektif izdüşüm)
      const rot = (1 - st.gather) * Math.PI * 1.2, cs = Math.cos(rot), sn = Math.sin(rot);
      const rx = p.sx * cs - p.sz * sn, rz = p.sx * sn + p.sz * cs, f = 900 / (900 + rz);
      const px = W / 2 + rx * f, py = H / 2 + p.sy * f;
      let x = px + (p.tx - px) * lg, y = py + (p.ty - py) * lg;
      const lf = gsap.utils.clamp(0, 1, st.fly * 1.4 - p.k * 0.4);
      x += (p.ex - p.tx) * lf; y += (p.ey - p.ty) * lf;
      g.globalAlpha = (0.35 + 0.65 * lg) * (1 - lf);
      g.fillStyle = accent;
      const sz = p.r * (lg + (1 - lg) * f);
      g.fillRect(x, y, sz, sz);
    }
    g.globalAlpha = 1;
  }

  // Kelime sarmalayıcıları (SplitText ile) — ölçüm ve yazı açılışı için
  const s = split(title, { type: 'words', wordsClass: 's14__w' });
  gsap.set(s.words, { opacity: 0 });
  gsap.set(title, { '--s14-glow': 0 });
  build();

  gsap.timeline({ scrollTrigger: { trigger: stage, start: 'top top', end: '+=200%', pin: true, scrub: 0.6,
    onRefresh: build } })
    .to(st, { gather: 1, duration: 1.6, ease: 'none', onUpdate: draw }, 0)
    .to(s.words, { opacity: 1, stagger: 0.12, duration: 0.5 }, 1.1)
    .to(title, { '--s14-glow': 1, duration: 0.6, ease: 'none' }, 1.3)
    .to(st, { fly: 1, duration: 1, ease: 'none', onUpdate: draw }, 1.6)
    .from(el.querySelector('.s14__names'), { opacity: 0, y: 14, duration: 0.5 }, 2)
    .to({}, { duration: 0.3 })
    .to(title, { '--s14-glow': 0, duration: 0.8, ease: 'none' })
    .to(el.querySelector('.s14__bg'), { opacity: 0.3, duration: 0.8, ease: 'none' }, '<');
  }, el);
  return () => { scope.revert(); splits.forEach((s) => s.revert()); };
}
