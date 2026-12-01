// SAHİBİ: işçi 'anlatim'. S5 — Video nasıl üretiliyor (slayt 9). Metinler SPEC.md'den birebir.
export default async function init(el, ctx) {
  const { gsap } = ctx;
  await ctx.loadCSS('../css/scenes/s05.css');
  el.innerHTML = `
    <div class="s05-stage">
      <img class="s05-bg" src="${ctx.asset('img/gurultuden-kareye.webp')}" alt="" loading="lazy">
      <div class="wrap s05-inner">
        <header class="s05-head">
          <p class="eyebrow">02 · ARKA PLAN</p>
          <h2 class="h1 glow">Video nasıl üretiliyor?</h2>
          <p class="lead muted">Aynı gürültü, bütün kareler birlikte</p>
        </header>
        <div class="s05-pair">
          <div class="media s05-good"><canvas aria-label="Tutarlı kare dizisi"></canvas></div>
          <div class="media s05-bad"><canvas aria-label="Tutarsız kare dizisi"></canvas></div>
        </div>
        <p class="lead s05-p2">Her kare bir öncekine uymalı</p>
      </div>
    </div>`;
  const good = ctx.sequence.framesFrom(ctx.asset('seq/tutarli'), 10);
  const bad = ctx.sequence.framesFrom(ctx.asset('seq/tutarsiz'), 10);
  const [cg, cb] = el.querySelectorAll('canvas');
  const p2 = el.querySelector('.s05-p2');
  const goodBox = el.querySelector('.s05-good'), badBox = el.querySelector('.s05-bad');

  if (ctx.reduced) {
    el.classList.add('is-static');
    const mk = (src, alt) => { const i = new Image(); i.src = src; i.alt = alt; return i; };
    cg.replaceWith(mk(good[9], 'Tutarlı kare dizisi'));
    cb.replaceWith(mk(bad[9], 'Tutarsız kare dizisi'));
    goodBox.classList.add('is-on');
    return;
  }

  gsap.set(p2, { autoAlpha: 0, y: 16 });
  // Pin'li dizi önce kurulur; ikincisi aynı aralığı pin'siz izler.
  await ctx.sequence.create({
    canvas: cg, urls: good, trigger: el, fit: 'contain', start: 'top top', end: '+=200%', pin: true, scrub: 0.4,
    onFrame: (i, n, p) => {
      const on = p > 0.55;
      if (on !== goodBox.classList.contains('is-on')) {
        goodBox.classList.toggle('is-on', on);
        badBox.classList.toggle('is-dim', on);
        gsap.to(p2, { autoAlpha: on ? 1 : 0, y: on ? 0 : 16, duration: 0.5, overwrite: true });
      }
    },
  });
  await ctx.sequence.create({
    canvas: cb, urls: bad, trigger: el, fit: 'contain', start: 'top top', end: '+=200%', pin: false, scrub: 0.4,
  });
}
