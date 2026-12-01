// SAHİBİ: işçi 'video' (dal video). Metinler SPEC.md S13'ten (v2: "10 dakika" sayacı kaldırıldı, sade bitiş).
// Rev6 akışı: Salih "kampüste tek bir kare çekmedik. Fotoğrafları internetten bulduk, yapay zekâ ile videoya çevirdik" →
// fotoğraf kartları derinlikten gelip tek kareye kenetlenir → kare tam ekran videoya açılır, oynar →
// bitişte film 3D'de geriye yatıp uzaklaşır, ince ufuk çizgisine söner (S14'e sakin geçiş).
export default async function init(el, ctx) {
  const { gsap, asset, video, reduced } = ctx;
  await ctx.loadCSS('./scenes/s13.css');
  el.classList.add('s13');
  const PH = [asset('img/kampus-2080.webp'), asset('img/poster-hamam.webp'), asset('img/kampus-2080.webp'), asset('img/poster-hamam.webp')];
  el.innerHTML = `
    <div class="s13__film">
      <div class="s13__photos" aria-hidden="true">
        ${PH.map((src) => `<div class="s13__photo"><img src="${src}" alt="" loading="lazy"></div>`).join('')}
      </div>
      <div class="s13__frame"></div>
      <div class="s13__head">
        <p class="eyebrow">08 · KAPANIŞ</p>
        <h2 class="h2 glow">Kampüste tek kare çekmedik</h2>
      </div>
    </div>
    <div class="s13__end" aria-hidden="true"><div class="s13__horizon"></div></div>`;
  const frame = el.querySelector('.s13__frame');
  const v = video.create({ src: asset('video/hamam-bocegi.mp4'), poster: asset('img/poster-hamam.webp'), sound: true });
  frame.appendChild(v);
  if (reduced) { video.watch(v); return; }

  let on = false;
  const set = (p) => {
    const want = p > 0.28 && p < 0.97 && !document.body.classList.contains('is-locked');
    if (want === on) return;
    on = want;
    if (on) video.play(v); else video.pause(v);
  };
  const photos = [...el.querySelectorAll('.s13__photo')];
  const head = el.querySelector('.s13__head');
  const from = [
    { x: -120, y: -80, z: -600, r: -14 }, { x: 130, y: -60, z: -400, r: 10 },
    { x: -110, y: 90, z: -300, r: 8 }, { x: 120, y: 80, z: -700, r: -6 },
  ];
  // Kumanda durağı: pin bölümün kendisinde → main.js data-beats'i okur; durak video tam ekranken düşer.
  el.dataset.beats = '0.4';
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: el, start: 'top top', end: '+=280%', scrub: 0.6, pin: true,
      onUpdate: (st) => set(st.progress),
      onLeave: () => set(1), onLeaveBack: () => set(0),
    },
  });
  // Faz 1: başlık + internetten bulunan fotoğraflar derinlikten akıp merkezde üst üste kenetlenir.
  tl.from(head.children, { opacity: 0, y: 30, stagger: 0.05, duration: 0.15 }, 0);
  photos.forEach((p, i) => {
    const f = from[i];
    tl.fromTo(p, { xPercent: f.x, yPercent: f.y, z: f.z, rotateZ: f.r, rotateY: f.r * 2, opacity: 0 },
      { xPercent: 0, yPercent: 0, z: 0, rotateZ: (i - 1.5) * 2, rotateY: 0, opacity: 1, ease: 'power2.out', duration: 0.35 }, 0.04 * i);
  });
  // Faz 2: kartlar çerçeveye dönüşür; çerçeve küçük kareden tam ekrana açılır (fotoğraf → video).
  tl.fromTo(frame, { scale: 0.3, rotateX: 14, borderRadius: 18, opacity: 0 }, { scale: 0.3, opacity: 1, duration: 0.05 }, 0.42)
    .to(photos, { opacity: 0, scale: 0.9, duration: 0.1 }, 0.45)
    .to(frame, { scale: 1, rotateX: 0, borderRadius: 0, ease: 'power2.inOut', duration: 0.45 }, 0.47)
    .to(head, { opacity: 0, y: 20, duration: 0.15 }, 1.0)
    .to({}, { duration: 1.4 })
  // Faz 3 (bitiş): film geriye yatıp uzaklaşır ve söner.
    .to(frame, { rotateX: 38, scale: 0.55, y: '-8vh', opacity: 0, ease: 'power2.in', duration: 0.4 });
  gsap.fromTo(el.querySelector('.s13__horizon'), { scaleX: 0, opacity: 0 }, {
    scaleX: 1, opacity: 1, ease: 'none',
    scrollTrigger: { trigger: el.querySelector('.s13__end'), start: 'top bottom', end: 'center center', scrub: 0.6 },
  });
}
