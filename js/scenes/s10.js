// SAHİBİ: işçi 'video' (dal video). Metinler SPEC.md S10'dan birebir.
export default async function init(el, ctx) {
  const { gsap, asset, video, reduced } = ctx;
  await ctx.loadCSS('./scenes/s10.css');
  el.classList.add('s10');
  el.innerHTML = `
    <div class="s10__intro">
      <div class="s10__head">
        <p class="eyebrow">07 · BUGÜN</p>
        <h2 class="h1 glow">Üç yılda ne değişti?</h2>
      </div>
      <div class="s10__frame"></div>
    </div>
    <div class="s10__wipe">
      <div class="s10__pane s10__pane--a">
        <img src="${asset('img/kare-2023.webp')}" alt="">
        <div class="s10__label"><p class="eyebrow">07 · BUGÜN</p><p class="s10__year">2023</p></div>
      </div>
      <div class="s10__pane s10__pane--b">
        <img src="${asset('img/kare-2026.webp')}" alt="">
        <div class="s10__label"><p class="eyebrow">07 · BUGÜN</p><p class="s10__year glow">2026</p>
          <p class="lead">Yüz erimiyor</p><p class="lead">Spagetti gerçekten yeniyor</p></div>
      </div>
      <div class="s10__edge"></div>
    </div>`;
  const v = video.create({ src: asset('video/spagetti-yanyana.mp4'), poster: asset('img/poster-yanyana.webp'), sound: true });
  el.querySelector('.s10__frame').appendChild(v);
  video.watch(v);
  const paneB = el.querySelector('.s10__pane--b');
  const edge = el.querySelector('.s10__edge');
  if (reduced) { paneB.style.clipPath = 'none'; edge.hidden = true; return; }
  gsap.from(el.querySelectorAll('.s10__head > *, .s10__frame'), {
    opacity: 0, y: 40, stagger: 0.15, duration: 1, ease: 'power3.out',
    scrollTrigger: { trigger: el, start: 'top 65%' },
  });
  // 2023 → 2026 soldan perde (wipe), scroll ile.
  gsap.timeline({
    scrollTrigger: { trigger: el.querySelector('.s10__wipe'), start: 'top top', end: '+=180%', scrub: 0.6, pin: true },
  })
    .to({}, { duration: 0.25 })
    .fromTo(paneB, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', ease: 'none', duration: 1 })
    .fromTo(edge, { left: '0%', opacity: 1 }, { left: '100%', ease: 'none', duration: 1 }, '<')
    .to(edge, { opacity: 0, duration: 0.1 })
    .from(paneB.querySelectorAll('.lead'), { opacity: 0, y: 24, stagger: 0.15, duration: 0.3 });
}
