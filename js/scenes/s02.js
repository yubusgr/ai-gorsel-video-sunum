// SAHİBİ: işçi 'anlatim'. S2 — Gürültü (slayt 4-5). Metinler SPEC.md'den birebir.
const A = { eyebrow: '02 · ARKA PLAN', title: 'Önce gürültü', phrases: ['Buğulu ayna gibi', 'Karlı ekrandan başlar'] };
const B = { eyebrow: '02 · ARKA PLAN', title: 'Adım adım silmek', phrases: ['Leke → şekil → detay', 'Milyonlarca resimden öğrendi'] };
const block = (d, cls) => `
  <div class="s02-text ${cls}">
    <p class="eyebrow">${d.eyebrow}</p>
    <h2 class="h1 glow">${d.title}</h2>
    ${d.phrases.map((p) => `<p class="lead muted">${p}</p>`).join('')}
  </div>`;

export default async function init(el, ctx) {
  const { gsap } = ctx;
  await ctx.loadCSS('../css/scenes/s02.css');
  const urls = ctx.sequence.framesFrom(ctx.asset('seq/gurultu'), 5);
  el.innerHTML = `
    <div class="s02-stage">
      <div class="s02-glow" aria-hidden="true"></div>
      <div class="wrap s02-grid">
        <div class="s02-copy">${block(A, 's02-a')}${block(B, 's02-b')}
          <div class="s02-steps" aria-hidden="true">${urls.map(() => '<i></i>').join('')}</div>
        </div>
        <div class="media s02-frame"><canvas aria-label="Gürültüden fenere"></canvas></div>
      </div>
    </div>`;
  const a = el.querySelector('.s02-a'), b = el.querySelector('.s02-b');
  const dots = [...el.querySelectorAll('.s02-steps i')];

  if (ctx.reduced) {
    el.classList.add('is-static');
    const frame = el.querySelector('.s02-frame');
    frame.innerHTML = `<img src="${urls[4]}" alt="Deniz feneri" loading="lazy">`;
    dots.forEach((d) => d.classList.add('on'));
    return;
  }

  gsap.set(b, { autoAlpha: 0, y: 24 });
  let phase = 0;
  const setPhase = (ph) => {
    if (ph === phase) return; phase = ph;
    gsap.to(ph ? a : b, { autoAlpha: 0, y: ph ? -24 : 24, duration: 0.5, ease: 'power2.out', overwrite: true });
    gsap.to(ph ? b : a, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power3.out', overwrite: true });
  };
  await ctx.sequence.create({
    canvas: el.querySelector('canvas'), urls, trigger: el, fit: 'contain',
    start: 'top top', end: '+=250%', pin: true, scrub: 0.5, crossfade: true,
    onFrame: (i, n, p) => {
      dots.forEach((d, k) => d.classList.toggle('on', k <= Math.round(p * (n - 1))));
      setPhase(p > 0.45 ? 1 : 0);
    },
  });
  gsap.from(el.querySelector('.s02-frame'), {
    scale: 0.92, opacity: 0, duration: 1, ease: 'power3.out',
    scrollTrigger: { trigger: el, start: 'top 75%' },
  });
}
