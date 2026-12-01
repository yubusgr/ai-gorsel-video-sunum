// SAHİBİ: işçi 'anlatim'. S4 — İki farklı soru (slayt 8). Metinler SPEC.md'den birebir.
export default async function init(el, ctx) {
  const { gsap } = ctx;
  await ctx.loadCSS('../css/scenes/s04.css');
  el.innerHTML = `
    <div class="s04-stage">
      <div class="wrap s04-inner">
        <header class="s04-head">
          <p class="eyebrow">02 · ARKA PLAN</p>
          <h2 class="h1 glow">İki farklı soru</h2>
        </header>
        <div class="s04-cards">
          <div class="card s04-card s04-left"><p class="h2">ChatGPT: <span class="accent">“Sıradaki kelime?”</span></p></div>
          <div class="card s04-card s04-right">
            <img class="s04-bg" src="${ctx.asset('img/fener.webp')}" alt="" loading="lazy">
            <p class="h2">Görsel model: <span class="accent">“Altında ne var?”</span></p>
          </div>
        </div>
      </div>
    </div>`;
  const L = el.querySelector('.s04-left'), R = el.querySelector('.s04-right'), bg = el.querySelector('.s04-bg');
  if (ctx.reduced) {
    el.classList.add('is-static');
    L.classList.add('is-on'); R.classList.add('is-on');
    gsap.set(bg, { opacity: 0.4 });
    return;
  }

  gsap.set([L, R], { opacity: 0.35, y: 30 });
  gsap.set(bg, { opacity: 0, scale: 1.08 });
  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: el, start: 'top top', end: '+=150%', pin: true, scrub: 0.5, invalidateOnRefresh: true },
  });
  tl.from(el.querySelector('.s04-head'), { opacity: 0, y: 30, duration: 0.3 })
    .to(L, { opacity: 1, y: 0, duration: 0.4 })
    .to({}, { duration: 0.3 })
    .to(L, { opacity: 0.55, duration: 0.3 })
    .to(R, { opacity: 1, y: 0, duration: 0.4 }, '<')
    .to(bg, { opacity: 0.4, scale: 1, duration: 0.6 }, '<')
    .to({}, { duration: 0.3 });
  // Sırayla parlama: ilerlemeye bağlı sınıf (geri sarınca da doğru)
  tl.eventCallback('onUpdate', () => {
    const p = tl.progress();
    L.classList.toggle('is-on', p > 0.25 && p < 0.6);
    R.classList.toggle('is-on', p >= 0.6);
  });
}
