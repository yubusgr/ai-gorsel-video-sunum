// SAHİBİ: işçi 'video' (dal video). Metinler SPEC.md S11'den birebir.
export default async function init(el, ctx) {
  const { gsap, asset, video, reduced } = ctx;
  await ctx.loadCSS('./scenes/s11.css');
  el.classList.add('s11');
  el.innerHTML = `
    <div class="s11__stage">
      <div class="s11__head">
        <p class="eyebrow">07 · HIGGSFIELD</p>
        <h2 class="h2 glow">Tek model değil: modeller + sinema araçları</h2>
      </div>
      <div class="s11__frame"></div>
    </div>`;
  const frame = el.querySelector('.s11__frame');
  const v = video.create({ src: asset('video/hell-grind.mp4'), poster: asset('img/poster-hell.webp'), sound: true });
  frame.appendChild(v);
  if (reduced) { video.watch(v); return; }
  // Çerçeve küçükken poster durur; büyüyünce oynar, pinden çıkınca durur.
  let on = false;
  const set = (p) => {
    const want = p > 0.4 && p < 1 && !document.body.classList.contains('is-locked');
    if (want === on) return;
    on = want;
    if (on) video.play(v); else video.pause(v);
  };
  const head = el.querySelector('.s11__head');
  gsap.timeline({
    scrollTrigger: {
      trigger: el.querySelector('.s11__stage'), start: 'top top', end: '+=220%', scrub: 0.6, pin: true,
      onUpdate: (st) => set(st.progress),
      onLeave: () => set(1), onLeaveBack: () => set(0),
    },
  })
    .fromTo(frame, { scale: 0.42, borderRadius: 28 }, { scale: 1, borderRadius: 0, ease: 'power2.inOut', duration: 1 })
    .to(head, { opacity: 0, y: -30, duration: 0.4 }, 0.35)
    .to({}, { duration: 1.4 });
}
