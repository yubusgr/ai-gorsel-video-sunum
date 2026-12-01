// SAHİBİ: işçi 'tipografi'. S14 — Kapanış (slayt 30). Metinler SPEC.md'den birebir.
export default async function init(el, ctx) {
  const { gsap, SplitText, reduced } = ctx;
  await ctx.loadCSS('./scenes/s14.css');
  el.classList.add('s14');
  el.innerHTML = `
    <div class="s14__stage">
      <div class="s14__bg"><img src="${ctx.asset('img/kampus-2080.webp')}" alt="" width="1672" height="941" loading="lazy"></div>
      <div class="s14__shade" aria-hidden="true"></div>
      <div class="wrap center s14__in">
        <div>
          <h2 class="hero s14__title" data-title="Dinlediğiniz için teşekkürler">Dinlediğiniz için teşekkürler</h2>
          <p class="lead muted s14__names">Yusuf Gürsoy · Salih Emir Parlak</p>
        </div>
      </div>
    </div>`;

  if (reduced) return;

  const stage = el.querySelector('.s14__stage');
  const title = el.querySelector('.s14__title');
  const s = SplitText.create(title, { type: 'words,chars', mask: 'chars' });
  // glow ayrı katmanda opacity ile söner (text-shadow canlı animasyon edilmez)
  gsap.timeline({ scrollTrigger: { trigger: stage, start: 'top top', end: '+=140%', pin: true, scrub: 0.6 } })
    .from(s.chars, { yPercent: 110, stagger: 0.02, duration: 0.6, ease: 'power3.out' }, 0)
    .from(el.querySelector('.s14__names'), { opacity: 0, y: 14, duration: 0.4 })
    .to({}, { duration: 0.4 })
    .to(title, { '--s14-glow': 0, duration: 0.8, ease: 'none' })
    .to(el.querySelector('.s14__bg'), { opacity: 0.35, duration: 0.8, ease: 'none' }, '<');
}
