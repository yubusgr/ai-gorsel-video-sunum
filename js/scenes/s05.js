// SAHİBİ: işçi 'anlatim' (dal anlatim). YER TUTUCU — metinler SPEC.md'den birebir; uydurma yok.
// Sözleşme: export default async function init(el, ctx). CSS gerekirse: await ctx.loadCSS('./scenes/s05.css')
const DATA = {"eyebrow": "02 · ARKA PLAN", "title": "Video nasıl üretiliyor?", "phrases": ["Aynı gürültü, bütün kareler birlikte", "Her kare bir öncekine uymalı"]};

export default async function init(el, ctx) {
  const { gsap } = ctx;
  el.innerHTML = `
    <div class="wrap center">
      <div>
        ${DATA.eyebrow ? `<p class="eyebrow">${DATA.eyebrow}</p>` : ''}
        <h2 class="h1 glow">${DATA.title}</h2>
        ${DATA.phrases.map((p) => `<p class="lead muted">${p}</p>`).join('')}
      </div>
    </div>`;
  if (ctx.reduced) return;
  gsap.from(el.querySelectorAll('.eyebrow, .h1, .lead'), {
    opacity: 0, y: 30, stagger: 0.12, duration: 0.9, ease: 'power3.out',
    scrollTrigger: { trigger: el, start: 'top 70%' },
  });
}
