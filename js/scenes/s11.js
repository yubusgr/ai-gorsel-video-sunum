// SAHİBİ: işçi 'video' (dal video). Metinler SPEC.md S11'den birebir. v2: model kartları 3D'de birleşir → sinema şeridi.
// Rev6 akışı: "Higgsfield tek bir model değil; birçok modeli bir araya toplayıp" → dağınık kartlar tek çerçevede birleşir →
// "üstüne kamera hareketi gibi sinema araçları" → çerçeve 3D eğimden doğrulup tam ekrana açılır, 2.39:1 çizgileri çekilir → video oynar.
export default async function init(el, ctx) {
  const { gsap, asset, video, reduced } = ctx;
  await ctx.loadCSS('./scenes/s11.css');
  el.classList.add('s11');
  const CARDS = 5;
  el.innerHTML = `
    <div class="s11__stage">
      <div class="s11__deck" aria-hidden="true">
        ${Array.from({ length: CARDS }, () => `<div class="s11__card"><img src="${asset('img/higgsfield-kare.webp')}" alt="" loading="lazy"></div>`).join('')}
      </div>
      <div class="s11__head">
        <p class="eyebrow">07 · HIGGSFIELD</p>
        <h2 class="h2 glow">Tek model değil: modeller + sinema araçları</h2>
      </div>
      <div class="s11__frame"></div>
      <div class="s11__bar s11__bar--t" aria-hidden="true"></div>
      <div class="s11__bar s11__bar--b" aria-hidden="true"></div>
    </div>`;
  const frame = el.querySelector('.s11__frame');
  const v = video.create({ src: asset('video/hell-grind.mp4'), poster: asset('img/poster-hell.webp'), sound: true });
  frame.appendChild(v);
  if (reduced) { video.watch(v); return; }
  // Çerçeve küçükken poster durur; büyüyünce oynar, pinden çıkınca durur (tek video: video.play öncekini durdurur).
  let on = false;
  const set = (p) => {
    const want = p > 0.3 && p < 1 && !document.body.classList.contains('is-locked');
    if (want === on) return;
    on = want;
    if (on) video.play(v); else video.pause(v);
  };
  const head = el.querySelector('.s11__head');
  const cards = [...el.querySelectorAll('.s11__card')];
  const spots = [
    { x: -34, y: -22, z: -300, ry: 28, rx: -8 }, { x: 32, y: -26, z: -500, ry: -26, rx: 10 },
    { x: -28, y: 26, z: -650, ry: 22, rx: 12 }, { x: 30, y: 24, z: -380, ry: -30, rx: -10 },
    { x: 0, y: 34, z: -800, ry: 0, rx: 30 },
  ];
  // Kumanda durağı: pin bölümün kendisinde → main.js data-beats'i okur; durak çerçeve tam ekranken düşer.
  el.dataset.beats = '0.5';
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: el, start: 'top top', end: '+=260%', scrub: 0.6, pin: true,
      onUpdate: (st) => set(st.progress),
      onLeave: () => set(1), onLeaveBack: () => set(0),
    },
  });
  // Faz 1 (0–0.5): dağınık model kartları derinlikten merkeze akar ve tek çerçevede erir.
  cards.forEach((c, i) => {
    const s = spots[i];
    tl.fromTo(c, { xPercent: s.x * 3, yPercent: s.y * 3, z: s.z, rotateY: s.ry, rotateX: s.rx, opacity: 0 },
      { xPercent: 0, yPercent: 0, z: 0, rotateY: 0, rotateX: 0, opacity: 1, ease: 'power2.inOut', duration: 0.4 }, 0.02 * i);
    tl.to(c, { opacity: 0, duration: 0.08 }, 0.42);
  });
  // Faz 2 (0.4–1.2): ana çerçeve eğik halde belirir, doğrulup tam ekrana açılır; sinema çizgileri çekilir.
  tl.fromTo(frame, { scale: 0.36, rotateX: 22, rotateY: -16, borderRadius: 28, opacity: 0 },
    { scale: 0.36, opacity: 1, duration: 0.08 }, 0.4)
    .to(frame, { scale: 1, rotateX: 0, rotateY: 0, borderRadius: 0, ease: 'power2.inOut', duration: 0.7 }, 0.48)
    .to(head, { opacity: 0, y: -30, duration: 0.25 }, 0.55)
    .to(el.querySelectorAll('.s11__bar'), { opacity: 0.8, scaleX: 1, duration: 0.25, ease: 'power2.out' }, 1.05)
    .to({}, { duration: 1.2 })
    .to(el.querySelectorAll('.s11__bar'), { opacity: 0, duration: 0.1 });
}
