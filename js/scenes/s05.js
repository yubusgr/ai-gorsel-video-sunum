// SAHİBİ: işçi 'anlatim'. S5 — Video nasıl üretiliyor (slayt 9). Metinler SPEC.md'den birebir.
// Olay: 3B eğik iki film şeridi aynı gürültüden birlikte netleşir, sonra yatay akar.
// Üst (tutarlı) şerit pürüzsüz kayar; alt (tutarsız) şeritte kareler kayar, titrer, kopar.
// Ortadaki kare büyür ve glow alır. Sonda şeritler geri çekilir, "Her kare bir öncekine uymalı" ortaya büyür.
// BEAT tablosu (konuşma §2b; pin +=460%, her beat sonunda sabit dinlenme):
//  0–.34  başlık + şeritler aynı gürültüden birlikte netleşir → "Video da aynı karla… hepsi birlikte temizleniyor" (dinlenme .22–.34)
//  .34–.52 alt bantta "Her kare bir öncekine uymalı" → "Zor kısmı şu: her kare bir öncekiyle uyumlu olmalı" (dinlenme .44–.52)
//  .52–.78 alt şeritte kareler kayar/titrer/kopar → "Olmazsa yüz kayıyor, eller eriyor… kısa ve pahalı" (dinlenme .66–.78)
//  .78–1   şeritler geri çekilir, ifade ortaya büyür → "İki yolu var… nereden başladı?" (dinlenme .9–1)
// Palet yardımcıları: renkler token'dan okunur (sabit renk yok)
const HAFIF = () => !!window.__sunum?.hafif;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const seg = (p, a, b) => clamp((p - a) / (b - a));
const ss = (t) => t * t * (3 - 2 * t);
const REP = 2; // her dizi 2 kez → uzun şerit

export default async function init(el, ctx) {
  // Kumanda durakları: beat tablosundaki dinlenme noktaları (main.js okur)
  if (window.__sunum?.beats) window.__sunum.beats.s05 = [0.28, 0.48, 0.72, 0.95];
  const { gsap } = ctx;
  await ctx.loadCSS('../css/scenes/s05.css');
  el.classList.toggle('is-lite', HAFIF());
  const good = ctx.sequence.framesFrom(ctx.asset('seq/tutarli'), 10);
  const bad = ctx.sequence.framesFrom(ctx.asset('seq/tutarsiz'), 10);
  const strip = (urls, cls, alt) => `<div class="s05-strip ${cls}" role="img" aria-label="${alt}"><div class="s05-track">${
    Array.from({ length: urls.length * REP }, (_, i) => `<div class="s05-f"><img src="${urls[i % urls.length]}" alt="" decoding="async"></div>`).join('')
  }</div></div>`;
  el.innerHTML = `
    <div class="s05-stage">
      <div class="s05-glow" aria-hidden="true"></div>
      <header class="s05-head">
        <p class="eyebrow">02 · ARKA PLAN</p>
        <h2 class="h1 glow">Video nasıl üretiliyor?</h2>
        <p class="lead muted s05-p1">Aynı gürültü, bütün kareler birlikte</p>
      </header>
      <div class="s05-world">
        <div class="s05-rig">
          ${strip(good, 's05-good', 'Tutarlı kare dizisi')}
          ${strip(bad, 's05-bad', 'Tutarsız kare dizisi')}
        </div>
      </div>
      <p class="s05-p2">Her kare bir öncekine uymalı</p>
    </div>`;

  const rig = el.querySelector('.s05-rig'), head = el.querySelector('.s05-head'), p1 = el.querySelector('.s05-p1');
  const p2 = el.querySelector('.s05-p2'), glow = el.querySelector('.s05-glow');
  const S = [...el.querySelectorAll('.s05-strip')].map((s, k) => ({
    s, track: s.querySelector('.s05-track'), frames: [...s.querySelectorAll('.s05-f')], bad: k === 1,
  }));
  // tutarsız şerit için sabit tohumlu sapmalar
  let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  S[1].frames.forEach((f) => { f._j = { ph: rnd() * 6.28, ax: rnd() - .5, ay: rnd() - .5, r: rnd() - .5, gap: rnd() < .3 }; });

  const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  const onPointer = (e) => { mouse.x = e.clientX / innerWidth - .5; mouse.y = e.clientY / innerHeight - .5; };
  const fade = (n, t, y = 18) => { n.style.opacity = t; n.style.filter = t < 1 && !HAFIF() ? `blur(${((1 - t) * 14).toFixed(1)}px)` : 'none'; n.style.transform = `translateY(${((1 - t) * y).toFixed(1)}px)`; };

  function render(p) {
    const tSharp = ss(seg(p, .06, .22));
    // Şeritler yalnız konuşma beat'lerinde ilerler; aradaki sabit görüntü konuşmacıya alan açar.
    const tFlow = .25 * ss(seg(p, .06, .22)) + .15 * ss(seg(p, .34, .44))
      + .35 * ss(seg(p, .52, .66)) + .25 * ss(seg(p, .78, .9));
    const tOut = ss(seg(p, .78, .9)), tChaos = ss(seg(p, .52, .66));
    fade(head, ss(seg(p, 0, .08)));
    head.style.opacity = ss(seg(p, 0, .08)) * (1 - tOut);
    p1.classList.toggle('is-hot', p > .06 && p < .36);
    // kamera: eğik bakış → düzleşir → sonda geri çekil
    mouse.sx += (mouse.x - mouse.sx) * .06; mouse.sy += (mouse.y - mouse.sy) * .06;
    const rx = 24 - 16 * ss(clamp(tFlow / .55)) + 14 * tOut - mouse.sy * 6;
    const ry = -16 + 12 * ss(clamp(tFlow / .65)) + mouse.sx * 10;
    rig.style.transform = `translateZ(${(-260 * tOut).toFixed(0)}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
    rig.style.opacity = 1 - .7 * tOut;
    glow.style.opacity = .4 + .6 * tSharp - .3 * tOut;
    const cx = innerWidth / 2;
    for (const st of S) {
      const fw = st.frames[0].offsetWidth + 14; // genişlik + boşluk
      const total = fw * st.frames.length;
      const x = innerWidth * .55 - tFlow * (total - innerWidth * .6) * (st.bad ? 1.04 : 1);
      st.track.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
      // birlikte netleşme: aynı gürültüden
      st.s.style.filter = tSharp < 1 ? `${HAFIF() ? '' : `blur(${((1 - tSharp) * 16).toFixed(1)}px) `}contrast(${(1.6 - .6 * tSharp).toFixed(2)}) grayscale(${(1 - tSharp).toFixed(2)})` : 'none';
      st.frames.forEach((f, i) => {
        const fc = x + i * fw + fw / 2; // track başı ekranın solunda varsayılır
        const d = Math.abs(fc - cx) / fw;
        const hot = clamp(1 - d), sc = 1 + .22 * ss(hot);
        let tx = 0, ty = 0, r = 0, op = 1;
        if (st.bad && f._j) {
          const j = f._j, w = Math.sin(j.ph + p * 60);
          tx = (j.ax * 34 + w * 6) * tChaos; ty = (j.ay * 40 + Math.cos(j.ph + p * 66) * 5) * tChaos; r = (j.r * 9 + w * 1.5) * tChaos;
          if (j.gap) op = 1 - .75 * tChaos * (.6 + .4 * Math.sin(p * 78 + j.ph));
        }
        f.style.transform = `translate(${tx.toFixed(1)}px,${ty.toFixed(1)}px) rotate(${r.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
        f.style.opacity = op.toFixed(3);
        f.style.zIndex = hot > .5 ? 2 : 1;
        f.classList.toggle('is-hot', hot > .5 && tSharp > .9);
      });
    }
    fade(p2, ss(seg(p, .34, .44)), 30);
    p2.style.top = `${(84 - 34 * tOut).toFixed(2)}%`;
    p2.style.transform += ` scale(${(.6 + .4 * tOut).toFixed(3)})`;
  }

  if (ctx.reduced) { el.classList.add('is-static'); return; }
  if (window.__sunum?.fare === true) addEventListener('pointermove', onPointer, { passive: true });
  const state = { p: 0 };
  render(0);
  let vis = false;
  const observer = new IntersectionObserver(([e]) => { vis = e.isIntersecting; });
  observer.observe(el);
  const tick = () => { if (vis) render(state.p); };
  gsap.ticker.add(tick);
  const tween = gsap.to(state, {
    p: 1, ease: 'none', onUpdate: () => render(state.p),
    scrollTrigger: { trigger: el, start: 'top top', end: '+=460%', pin: true, scrub: 0.8, invalidateOnRefresh: true },
  });
  const cleanup = () => { observer.disconnect(); gsap.ticker.remove(tick); tween.kill(); removeEventListener('pointermove', onPointer); removeEventListener('pagehide', cleanup); };
  addEventListener('pagehide', cleanup, { once: true });
}
