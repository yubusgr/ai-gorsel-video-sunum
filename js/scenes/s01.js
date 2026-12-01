// SAHİBİ: işçi 'tipografi'. S1 — Giriş (slayt 2-3). Metinler SPEC.md'den birebir.
// v2 "olay" A: üç kare ekranın ortasında üst üste bir deste; kaydırdıkça masaya dağılır, eğri durur,
//   sonra düzelip yan yana dizilir. Fotoğraf gibi görünen ama kameradan çıkmamış kareler.
// v2 "olay" B: arkada bir kadran; "Günler değil," yazarken ibre ağır döner, kaydırdıkça
//   çılgınca hızlanır ve "saniyeler" geldiği an kilitlenir.
const A = { eyebrow: '01 · MERAK', title: 'Hiçbiri kamerayla çekilmedi', phrases: ['Ne fotoğrafçı, ne ressam', 'Sadece birkaç kelime'] };
const B = { eyebrow: '01 · MERAK', from: 'Günler değil,', to: 'saniyeler', phrases: ['Artık video da var', 'Cümleden resme'] };
const IMGS = [
  ['img/giris-balikci.webp', 1536, 1024],
  ['img/giris-buzul-kutuphane.webp', 1536, 1024],
  ['img/kampus-2080.webp', 1672, 941],
];

export default async function init(el, ctx) {
  const { gsap, SplitText, reduced } = ctx;
  await ctx.loadCSS('./scenes/s01.css');
  el.classList.add('s01');
  if (window.__sunum?.hafif) el.classList.add('is-hafif');
  const ticks = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2, r1 = 92, r2 = 86;
    return `<line class="s01__tick" x1="${100 + r1 * Math.sin(a)}" y1="${100 - r1 * Math.cos(a)}" x2="${100 + r2 * Math.sin(a)}" y2="${100 - r2 * Math.cos(a)}"/>`;
  }).join('');
  el.innerHTML = `
    <div class="s01__a wrap">
      <header class="s01__head">
        <p class="eyebrow">${A.eyebrow}</p>
        <h2 class="h1 glow s01__t">${A.title}</h2>
        ${A.phrases.map((p) => `<p class="lead muted s01__p">${p}</p>`).join('')}
      </header>
      <div class="s01__table">
        ${IMGS.map(([src, w, h], i) => `<figure class="media s01__img s01__img--${i}" style="aspect-ratio:${w}/${h}"><img src="${ctx.asset(src)}" alt="" width="${w}" height="${h}"></figure>`).join('')}
      </div>
    </div>
    <div class="s01__b">
      <svg class="s01__dial" viewBox="0 0 200 200" aria-hidden="true">
        <circle cx="100" cy="100" r="96"/>
        <circle class="s01__sweep" cx="100" cy="100" r="96" transform="rotate(-90 100 100)"/>
        ${ticks}
        <line class="s01__hand" x1="100" y1="100" x2="100" y2="22"/>
      </svg>
      <div class="wrap center">
        <div>
          <p class="eyebrow">${B.eyebrow}</p>
          <h2 class="hero s01__big"><span class="s01__from">${B.from}</span> <span class="s01__to accent glow">${B.to}</span></h2>
          <div class="s01__bp">${B.phrases.map((p) => `<p class="lead muted">${p}</p>`).join('')}</div>
        </div>
      </div>
    </div>`;

  const figs = [...el.querySelectorAll('.s01__img')];
  const table = el.querySelector('.s01__table');
  // Son dizilim: yan yana, masaya sığacak şekilde (oran korunur, yalnız transform).
  const layout = () => {
    const tw = table.clientWidth, gap = Math.max(12, tw * .02);
    const ws = figs.map((f) => f.offsetWidth);
    const total = ws.reduce((s, w) => s + w, 0) + gap * 2;
    const k = Math.min(1, tw / total);
    let x = -(total * k) / 2;
    return ws.map((w) => { const cx = x + (w * k) / 2; x += w * k + gap * k; return { x: cx, s: k }; });
  };
  if (reduced) {
    const place = () => { const L = layout(); figs.forEach((f, i) => gsap.set(f, { x: L[i].x, scale: L[i].s })); };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }

  const splits = [];
  const split = (...args) => { const result = SplitText.create(...args); splits.push(result); return result; };
  const scope = gsap.context(() => {

  // A: deste → dağılım → düzen
  const a = el.querySelector('.s01__a');
  const head = el.querySelector('.s01__head');
  const st = split(el.querySelector('.s01__t'), { type: 'words', mask: 'words' });
  const scatter = [{ x: -.3, y: -.02, r: -11 }, { x: .02, y: -.1, r: 6 }, { x: .28, y: 0, r: -4 }];
  gsap.set(figs, { x: 0, y: (i) => 40 - i * 6, rotate: (i) => [-3, 2, -1][i], scale: .7, opacity: 0, zIndex: (i) => 3 - i, rotationX: 62, z: -400, transformPerspective: 1400 });
  gsap.timeline({ scrollTrigger: { trigger: a, start: 'top top', end: '+=200%', pin: true, scrub: .7, invalidateOnRefresh: true } })
    // Konuşma sırası: "Arkadaki resimlere bakın" → kareler; "Hiçbiri kamerayla çekilmedi" → başlık;
    // "Ne fotoğrafçı ne ressam, birkaç kelime" → ifadeler; ardından düzen.
    .to(figs, { opacity: 1, y: (i) => -i * 6, rotationX: 48, z: (i) => -120 + i * 30, duration: .4, stagger: .08, ease: 'power2.out' })
    .to(figs, { x: (i) => scatter[i].x * table.clientWidth, y: (i) => scatter[i].y * table.clientHeight,
      rotate: (i) => scatter[i].r, rotationX: 28, rotationY: (i) => [18, 0, -18][i], z: (i) => [-60, 80, -40][i], scale: .8, duration: .9, ease: 'power3.out', stagger: .05 })
    .from(head.querySelector('.eyebrow'), { opacity: 0, y: 12, duration: .3 })
    .from(st.words, { yPercent: 110, duration: .6, ease: 'expo.out', stagger: .08 }, '<')
    .from(head.querySelectorAll('.s01__p'), { opacity: 0, y: 18, stagger: .2, duration: .4 })
    .to(figs, { x: (i) => layout()[i].x, y: 0, rotate: 0, rotationX: 0, rotationY: 0, z: 0, scale: (i) => layout()[i].s, duration: .9, ease: 'power2.inOut', stagger: .05 })
    .to({}, { duration: .4 });

  // B: kadran hızlanır → kilitlenir
  const b = el.querySelector('.s01__b');
  const dial = b.querySelector('.s01__dial');
  const hand = b.querySelector('.s01__hand');
  const sweep = b.querySelector('.s01__sweep');
  const sf = split(b.querySelector('.s01__from'), { type: 'chars' });
  const sto = split(b.querySelector('.s01__to'), { type: 'chars', mask: 'chars' });
  gsap.set(hand, { svgOrigin: '100 100', rotation: 0 });
  gsap.set(sweep, { drawSVG: '0%' });
  gsap.timeline({ scrollTrigger: { trigger: b, start: 'top top', end: '+=180%', pin: true, scrub: .6 } })
    .fromTo(dial, { opacity: 0, rotationX: 68, rotationZ: -30 }, { opacity: 1, rotationX: 58, rotationZ: 0, duration: .4 })
    .from(b.querySelector('.eyebrow'), { opacity: 0, duration: .3 }, '<')
    .from(sf.chars, { opacity: 0, y: 40, stagger: .03, duration: .5 }, '<')
    .to(hand, { rotation: 60, duration: .6, ease: 'none' }, '<')
    .to(hand, { rotation: 360 * 9, duration: 1.2, ease: 'power4.in' })
    .to(sweep, { drawSVG: '100%', duration: 1.2, ease: 'power4.in' }, '<')
    .to(dial, { rotationX: 0, duration: 1.2, ease: 'power3.inOut' }, '<')
    .to(sf.chars, { opacity: .28, stagger: { each: .03, from: 'end' }, duration: .5 }, '<.5')
    .to(hand, { rotation: 360 * 9 + 6, duration: .15, ease: 'back.out(4)' })
    .to(dial, { opacity: .35, duration: .3 }, '<')
    .from(sto.chars, { yPercent: 110, stagger: .03, duration: .4, ease: 'power3.out' }, '<')
    .from(b.querySelectorAll('.s01__bp .lead'), { opacity: 0, y: 16, stagger: .2, duration: .4 })
    .to({}, { duration: .4 });
  }, el);
  return () => { scope.revert(); splits.forEach((s) => s.revert()); };
}
