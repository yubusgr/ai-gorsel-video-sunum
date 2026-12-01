// SAHİBİ: işçi 'video' (dal video). Metinler SPEC.md S6'dan birebir.
export default async function init(el, ctx) {
  const { gsap, asset, video, reduced } = ctx;
  await ctx.loadCSS('./scenes/s06.css');
  el.classList.add('s06');
  el.innerHTML = `
    <div class="s06__stage">
      <div class="s06__head">
        <p class="eyebrow">03 · 2023</p>
        <h2 class="h2 glow">Mart 2023: Will Smith spagetti yiyor</h2>
      </div>
      <div class="s06__frame"></div>
    </div>
    <div class="s06__meme">
      <img class="s06__bg" src="${asset('img/hero-spagetti.webp')}" alt="" loading="lazy">
      <div class="s06__scrim"></div>
      <div class="wrap s06__copy">
        <p class="eyebrow">03 · 2023</p>
        <h2 class="h1 glow">Meme’den teste</h2>
        <p class="lead">Yüz eriyor, çatal kayboluyor</p>
        <p class="lead muted">Yeni modellerin spagetti testi</p>
      </div>
    </div>
    <div class="s06__uc wrap center">
      <div>
        <p class="eyebrow">03 · 2023</p>
        <h2 class="s06__giant glow">Sadece üç yıl önce</h2>
        <p class="lead muted">Önce bir itiraf…</p>
      </div>
    </div>`;
  const v = video.create({ src: asset('video/spagetti-2023.mp4'), poster: asset('img/poster-2023.webp'), sound: true });
  el.querySelector('.s06__frame').appendChild(v);
  video.watch(v);
  if (reduced) return;
  gsap.fromTo(el.querySelector('.s06__frame'), { scale: 0.6, opacity: 0.5 }, {
    scale: 1, opacity: 1, ease: 'none',
    scrollTrigger: { trigger: el.querySelector('.s06__stage'), start: 'top top', end: '+=100%', scrub: 0.5, pin: true },
  });
  gsap.from(el.querySelectorAll('.s06__copy > *'), {
    opacity: 0, y: 40, stagger: 0.15, duration: 1, ease: 'power3.out',
    scrollTrigger: { trigger: el.querySelector('.s06__meme'), start: 'top 60%' },
  });
  gsap.from(el.querySelector('.s06__bg'), {
    scale: 1.12, ease: 'none',
    scrollTrigger: { trigger: el.querySelector('.s06__meme'), start: 'top bottom', end: 'bottom top', scrub: true },
  });
  gsap.from(el.querySelectorAll('.s06__uc .eyebrow, .s06__giant, .s06__uc .lead'), {
    opacity: 0, y: 60, stagger: 0.18, duration: 1.1, ease: 'power3.out',
    scrollTrigger: { trigger: el.querySelector('.s06__uc'), start: 'top 65%' },
  });
}
