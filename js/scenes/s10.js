// SAHİBİ: işçi 'video' (dal video). Metinler SPEC.md S10'dan birebir. v2: 3D dönen çerçeve + derinlikli wipe.
// Rev6 akışı: "Üç yılda nereye gelindi? Yan yana koyduk" → çerçeve yandan döner, ortadan dikiş çizilir →
// Salih "Soldaki 2023, sağdaki 2026" → 2023/2026 etiketleri → "Yüz erimiyor… gerçekten yeniyor" → wipe perde.
export default async function init(el, ctx) {
  const { gsap, asset, video, reduced } = ctx;
  await ctx.loadCSS('./scenes/s10.css');
  el.classList.add('s10');
  el.innerHTML = `
    <div class="s10__intro">
      <div class="s10__blob" aria-hidden="true"></div>
      <div class="s10__head">
        <p class="eyebrow">07 · BUGÜN</p>
        <h2 class="h1 glow">Üç yılda ne değişti?</h2>
      </div>
      <div class="s10__rig">
        <div class="s10__frame"></div>
        <div class="s10__tags" aria-hidden="true"><span>2023</span><span>2026</span></div>
        <div class="s10__seam" aria-hidden="true"></div>
      </div>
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
  const paneA = el.querySelector('.s10__pane--a');
  const paneB = el.querySelector('.s10__pane--b');
  const edge = el.querySelector('.s10__edge');
  const seam = el.querySelector('.s10__seam');
  if (reduced) { paneB.style.clipPath = 'none'; edge.hidden = true; seam.hidden = true; return; }

  // 1) Yan yana çerçeve 3D'de yandan döner, dikiş çizilir, yıl etiketleri ayrılır; video bitene dek tutulur.
  const rig = el.querySelector('.s10__rig');
  const tags = el.querySelectorAll('.s10__tags span');
  gsap.timeline({ scrollTrigger: { trigger: el.querySelector('.s10__intro'), start: 'top top', end: '+=150%', scrub: 0.6, pin: true } })
    .fromTo(rig, { rotateY: -38, rotateX: 10, z: -420, opacity: 0.4 }, { rotateY: 0, rotateX: 0, z: 0, opacity: 1, ease: 'power2.out', duration: 0.35 })
    .from(el.querySelectorAll('.s10__head > *'), { opacity: 0, y: 30, stagger: 0.06, duration: 0.15 }, 0)
    .fromTo(el.querySelector('.s10__blob'), { xPercent: -20, opacity: 0.3 }, { xPercent: 20, opacity: 1, ease: 'none', duration: 1 }, 0)
    .fromTo(seam, { scaleY: 0 }, { scaleY: 1, duration: 0.15, ease: 'none' }, 0.3)
    .from(tags[0], { opacity: 0, x: 40, duration: 0.12 }, 0.4)
    .from(tags[1], { opacity: 0, x: -40, duration: 0.12 }, 0.48)
    .to(seam, { opacity: 0, duration: 0.1 }, 0.75)
    .to(rig, { rotateX: 18, z: -260, y: 40, opacity: 0.6, duration: 0.2, ease: 'power1.in' }, 0.8);

  // 2) 2023 → 2026: 2023 levhası derine yatarken 2026 soldan perde (wipe) ile gelir.
  gsap.timeline({
    scrollTrigger: { trigger: el.querySelector('.s10__wipe'), start: 'top top', end: '+=180%', scrub: 0.6, pin: true },
  })
    .from(paneA.querySelector('.s10__year'), { opacity: 0, y: 60, duration: 0.2 })
    .to({}, { duration: 0.1 })
    .fromTo(paneB, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', ease: 'none', duration: 1 })
    .fromTo(edge, { left: '0%', opacity: 1 }, { left: '100%', ease: 'none', duration: 1 }, '<')
    .to(paneA, { rotateY: 14, scale: 0.86, opacity: 0.3, ease: 'none', duration: 1 }, '<')
    .fromTo(paneB.querySelector('img'), { scale: 1.15 }, { scale: 1, ease: 'none', duration: 1 }, '<')
    .to(edge, { opacity: 0, duration: 0.1 })
    .from(paneB.querySelectorAll('.lead'), { opacity: 0, y: 24, stagger: 0.15, duration: 0.3 });
}
