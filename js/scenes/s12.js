// SAHİBİ: işçi 'tipografi'. S12 — Gelecek (slayt 26-27). Metinler SPEC.md'den birebir.
const EB = '07 · GELECEK';

export default async function init(el, ctx) {
  const { gsap, SplitText, reduced } = ctx;
  await ctx.loadCSS('./scenes/s12.css');
  el.classList.add('s12');
  el.innerHTML = `
    <div class="s12__stage">
      <div class="s12__bg s12__bg1"><img src="${ctx.asset('img/gelecek-arka.webp')}" alt="" width="1920" height="804" loading="lazy"></div>
      <div class="s12__bg s12__bg2"><img src="${ctx.asset('img/kampus-2080.webp')}" alt="" width="1672" height="941" loading="lazy"></div>
      <div class="s12__shade" aria-hidden="true"></div>
      <div class="wrap s12__txts">
        <div class="s12__t s12__t1">
          <p class="eyebrow">${EB}</p>
          <h2 class="h1 glow s12__split">Bu iş nereye gidecek?</h2>
          <p class="lead muted">Kamera, oyuncu, set yok</p>
          <p class="lead">Fikri olan, filmini çeker</p>
        </div>
        <div class="s12__t s12__t2">
          <p class="eyebrow">${EB}</p>
          <h2 class="h1 glow s12__split2">Biz de denedik</h2>
          <p class="lead muted">Kamera yok, pahalı bilgisayar yok</p>
          <p class="lead">Birkaç fotoğraf, bir fikir</p>
        </div>
      </div>
    </div>`;

  if (reduced) { el.classList.add('is-static'); return; }

  const stage = el.querySelector('.s12__stage');
  const t1 = el.querySelector('.s12__t1'), t2 = el.querySelector('.s12__t2');
  const s1 = SplitText.create(t1.querySelector('h2'), { type: 'words', mask: 'words' });
  const s2 = SplitText.create(t2.querySelector('h2'), { type: 'words', mask: 'words' });
  gsap.set(t2, { autoAlpha: 0 });
  gsap.set(el.querySelector('.s12__bg2'), { autoAlpha: 0 });

  gsap.timeline({ scrollTrigger: { trigger: stage, start: 'top top', end: '+=220%', pin: true, scrub: 0.6 } })
    .fromTo(el.querySelector('.s12__bg1 img'), { opacity: .7 }, { opacity: 1, ease: 'none', duration: 2.4 }, 0)
    .from(t1.querySelector('.eyebrow'), { opacity: 0, duration: 0.2 }, 0)
    .from(s1.words, { yPercent: 110, stagger: 0.08, duration: 0.5, ease: 'power3.out' }, 0.1)
    .from(t1.querySelectorAll('.lead'), { opacity: 0, y: 16, stagger: 0.25, duration: 0.4 })
    .to({}, { duration: 0.5 })
    .to(t1, { autoAlpha: 0, y: -24, duration: 0.4 })
    .to(el.querySelector('.s12__bg2'), { autoAlpha: 1, duration: 0.6 }, '<')
    .to(t2, { autoAlpha: 1, duration: 0.1 }, '<0.3')
    .from(s2.words, { yPercent: 110, stagger: 0.08, duration: 0.5, ease: 'power3.out' }, '<')
    .from(t2.querySelectorAll('.lead'), { opacity: 0, y: 16, stagger: 0.25, duration: 0.4 })
    .to({}, { duration: 0.4 });
}
