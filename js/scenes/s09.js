// SAHİBİ: işçi 'tipografi'. S9 — Sınırlar (slayt 19-20). Metinler SPEC.md'den birebir.
const EB = '06 · SINIRLAR';

export default async function init(el, ctx) {
  const { gsap, SplitText, reduced } = ctx;
  await ctx.loadCSS('./scenes/s09.css');
  el.classList.add('s09');
  el.innerHTML = `
    <div class="s09__p s09__p19">
      <div class="wrap s09__in19">
        <header class="s09__head">
          <p class="eyebrow">${EB}</p>
          <h2 class="h1 glow s09__split">Deepfake</h2>
        </header>
        <div class="s09__cards">
          <figure class="s09__card">
            <div class="media s09__m1"><img src="${ctx.asset('img/deepfake-kavram.webp')}" alt="" width="1672" height="941" loading="lazy"></div>
            <figcaption class="s09__cap">Sahte yatırım reklamları</figcaption>
          </figure>
          <figure class="s09__card">
            <div class="media s09__m2"><img src="${ctx.asset('img/donmus-kare-willsmith.webp')}" alt="" width="720" height="720" loading="lazy"></div>
            <figcaption class="s09__cap">Will Smith — izinsiz yüz</figcaption>
          </figure>
        </div>
      </div>
    </div>

    <div class="s09__p s09__p20">
      <div class="wrap s09__in20">
        <div class="s09__txt">
          <p class="eyebrow">${EB}</p>
          <h2 class="h1 glow s09__split">Önce sorgula</h2>
          <p class="lead muted s09__ph">Görünmez filigran</p>
          <p class="lead muted s09__ph">Yasalar geride kalıyor</p>
        </div>
        <figure class="media s09__papa">
          <img src="${ctx.asset('img/papa-mont.webp')}" alt="" width="1080" height="1323" loading="lazy">
          <figcaption class="s09__tag">
            <span class="s09__tag1">AI ile üretildi</span>
          </figcaption>
        </figure>
      </div>
    </div>`;

  if (reduced) { el.classList.add('is-static'); return; }

  el.querySelectorAll('.s09__split').forEach((h) => {
    const s = SplitText.create(h, { type: 'chars', mask: 'chars' });
    gsap.from(s.chars, { yPercent: 110, duration: 0.9, ease: 'expo.out', stagger: 0.035,
      scrollTrigger: { trigger: h, start: 'top 80%' } });
  });

  // 19: kartlar "çevrilir" gibi açılır (rotateY), sonra altyazı
  const p19 = el.querySelector('.s09__p19');
  gsap.timeline({ scrollTrigger: { trigger: p19, start: 'top top', end: '+=120%', pin: true, scrub: 0.6 } })
    .from(p19.querySelectorAll('.s09__card .media'), { rotateY: -80, opacity: 0, duration: 1, stagger: 0.5, ease: 'power2.out' })
    .from(p19.querySelectorAll('.s09__cap'), { opacity: 0, y: 12, duration: 0.5, stagger: 0.5 }, '<0.5')
    .to({}, { duration: 0.6 });

  // 20: Papa görseli ve küçük, saygılı üretim etiketi.
  const p20 = el.querySelector('.s09__p20');
  gsap.timeline({ scrollTrigger: { trigger: p20, start: 'top top', end: '+=150%', pin: true, scrub: 0.6 } })
    .from(p20.querySelector('.s09__papa'), { opacity: 0, scale: 0.96, duration: 0.8 })
    .from(p20.querySelector('.s09__tag'), { opacity: 0, y: 10, duration: 0.5 })
    .from(p20.querySelectorAll('.s09__ph')[0], { opacity: 0, y: 14, duration: 0.5 })
    .from(p20.querySelectorAll('.s09__ph')[1], { opacity: 0, y: 14, duration: 0.5 })
    .to({}, { duration: 0.6 });
}
