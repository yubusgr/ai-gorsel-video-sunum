// SAHİBİ: işçi 'video' (dal video). Metinler SPEC.md S13'ten birebir.
export default async function init(el, ctx) {
  const { gsap, asset, video, reduced } = ctx;
  await ctx.loadCSS('./scenes/s13.css');
  el.classList.add('s13');
  el.innerHTML = `
    <div class="s13__film">
      <div class="s13__frame"></div>
      <div class="s13__head">
        <p class="eyebrow">08 · KAPANIŞ</p>
        <h2 class="h2 glow">Kampüste tek kare çekmedik</h2>
      </div>
    </div>
    <div class="s13__count">
      <div class="s13__num glow">10</div>
      <p class="s13__unit">dakika</p>
    </div>`;
  const v = video.create({ src: asset('video/hamam-bocegi.mp4'), poster: asset('img/poster-hamam.webp'), sound: true });
  el.querySelector('.s13__frame').appendChild(v);
  video.watch(v);
  if (reduced) return;
  gsap.from(el.querySelectorAll('.s13__head > *'), {
    opacity: 0, y: 30, stagger: 0.12, duration: 1, ease: 'power3.out',
    scrollTrigger: { trigger: el.querySelector('.s13__film'), start: 'top 60%' },
  });
  const num = el.querySelector('.s13__num');
  const c = { n: 0 };
  gsap.timeline({ scrollTrigger: { trigger: el.querySelector('.s13__count'), start: 'top 60%', toggleActions: 'play none none reverse' } })
    .from(num, { opacity: 0, scale: 0.9, duration: 0.6, ease: 'power3.out' })
    .fromTo(c, { n: 0 }, { n: 10, duration: 1.4, ease: 'power2.out', onUpdate: () => { num.textContent = Math.round(c.n); } }, 0)
    .from(el.querySelector('.s13__unit'), { opacity: 0, y: 20, duration: 0.8 }, 0.9);
}
