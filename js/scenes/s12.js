// SAHİBİ: işçi 'tipografi'. S12 — Gelecek (slayt 26-27). Metinler SPEC.md'den birebir.
// v2 olay: kadraj bir sinema perdesi gibi ince bir şeritten açılır ve kamera yavaşça geri çekilir;
// "Biz de denedik"te kampüs görseli sağdan büyüyen bir iris (daire) içinden doğar.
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

  const splits = [];
  const split = (...args) => { const result = SplitText.create(...args); splits.push(result); return result; };
  const scope = gsap.context(() => {

  const stage = el.querySelector('.s12__stage');
  const t1 = el.querySelector('.s12__t1'), t2 = el.querySelector('.s12__t2');
  const bg1 = el.querySelector('.s12__bg1'), bg2 = el.querySelector('.s12__bg2');
  const s1 = split(t1.querySelector('h2'), { type: 'words', mask: 'words' });
  const s2 = split(t2.querySelector('h2'), { type: 'words', mask: 'words' });
  gsap.set(t2, { autoAlpha: 0 });
  gsap.set(bg1, { clipPath: 'inset(47% 0% 47% 0%)' });
  gsap.set(bg1.querySelector('img'), { scale: 1.35, rotateX: 28, z: -160, transformPerspective: 1100, transformOrigin: '50% 100%' });
  gsap.set(bg2, { clipPath: 'circle(0% at 72% 50%)' });

  gsap.timeline({ scrollTrigger: { trigger: stage, start: 'top top', end: '+=250%', pin: true, scrub: 0.7 } })
    // perde açılır + kamera geri çekilir
    .to(bg1, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'power2.inOut' }, 0)
    .to(bg1.querySelector('img'), { scale: 1, rotateX: 0, z: 0, duration: 2.6, ease: 'none' }, 0)
    // konuşma sırası: "Kamera yok, oyuncu yok, set yok" → "Peki bu iş nereye gidecek?" → "fikri olan herkes…"
    .from(t1.querySelector('.eyebrow'), { opacity: 0, duration: 0.2 }, 0.3)
    .from(t1.querySelectorAll('.lead')[0], { opacity: 0, y: 16, duration: 0.4 }, 0.5)
    .from(s1.words, { yPercent: 110, stagger: 0.08, duration: 0.5, ease: 'power3.out' }, 1.0)
    .from(t1.querySelectorAll('.lead')[1], { opacity: 0, y: 16, duration: 0.4 }, 1.7)
    .to({}, { duration: 0.5 })
    // iris: kampüs görseli sağdan doğar, ilk metin geri çekilir
    .to(t1, { autoAlpha: 0, y: -24, duration: 0.4 })
    .to(bg2, { clipPath: 'circle(85% at 72% 50%)', duration: 1.4, ease: 'power2.in' }, '<')
    .fromTo(bg2.querySelector('img'), { scale: 1.25, rotateY: -14, transformPerspective: 1200 }, { scale: 1, rotateY: 0, duration: 1.8, ease: 'power1.out' }, '<')
    .to(t2, { autoAlpha: 1, duration: 0.1 }, '<0.6')
    .from(s2.words, { yPercent: 110, stagger: 0.08, duration: 0.5, ease: 'power3.out' }, '<')
    .from(t2.querySelectorAll('.lead'), { opacity: 0, y: 16, stagger: 0.3, duration: 0.4 })
    .to({}, { duration: 0.4 });
  }, el);
  return () => { scope.revert(); splits.forEach((s) => s.revert()); };
}
