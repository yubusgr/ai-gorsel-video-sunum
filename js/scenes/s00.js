// SAHİBİ: işçi 'tipografi' (dal tipografi). Metinler SPEC.md'den birebir.
// S0 — Kapak, v2 "olay": ekran simsiyah, buzul kütüphane yalnız başlık harflerinin içinden görünür.
// Kaydırdıkça kamera bir harfin içine dalar (harfler devleşir), görsel tüm ekranı yutar,
// ardından katı başlık buz glow ile görselin üstüne iner, isimler gelir.
const DATA = { title: 'Yapay zekâ ile görsel ve video üretimi', sub: 'Yusuf Gürsoy · Salih Emir Parlak   ·   4 Aralık 2026' };
const IMG = 'img/giris-buzul-kutuphane.webp';

export default async function init(el, ctx) {
  const { gsap, SplitText, reduced } = ctx;
  await ctx.loadCSS('./scenes/s00.css');
  el.classList.add('s00');
  const src = ctx.asset(IMG);
  el.innerHTML = `
    <div class="s00__stage">
      <div class="s00__img"><img src="${src}" alt="" width="1536" height="1024"></div>
      <div class="s00__knock" aria-hidden="true"><p class="hero s00__title s00__mask">${DATA.title}</p></div>
      <div class="s00__tint" aria-hidden="true"></div>
      <div class="s00__glint" aria-hidden="true"></div>
      <div class="s00__front">
        <div>
          <h1 class="hero s00__title s00__solid">${DATA.title}</h1>
          <p class="s00__sub">${DATA.sub}</p>
        </div>
      </div>
    </div>`;
  if (reduced) { el.classList.add('is-static'); return; }

  const splits = [];
  const split = (...args) => { const result = SplitText.create(...args); splits.push(result); return result; };
  let gateClick;
  const scope = gsap.context(() => {

  const stage = el.querySelector('.s00__stage');
  const knock = el.querySelector('.s00__knock');
  const mask = el.querySelector('.s00__mask');
  const img = el.querySelector('.s00__img img');
  const solid = el.querySelector('.s00__solid');
  const sub = el.querySelector('.s00__sub');
  const letters = split(mask, { type: 'chars', mask: 'chars' });
  const solidSplit = split(solid, { type: 'words', mask: 'words' });

  // Dalış noktası: ekran merkezine en yakın, içi açık harf ("o/ö/e/a/g" gibi).
  const pickOrigin = () => {
    const sr = knock.getBoundingClientRect();
    const cx = sr.width / 2, cy = sr.height / 2;
    let best = null, bd = Infinity;
    letters.chars.forEach((c) => {
      if (!/[oöeagüdb]/i.test(c.textContent)) return;
      const r = c.getBoundingClientRect();
      const x = r.left - sr.left + r.width / 2, y = r.top - sr.top + r.height * .58;
      const d = Math.hypot(x - cx, y - cy);
      if (d < bd) { bd = d; best = { x, y }; }
    });
    return best ? `${best.x}px ${best.y}px` : '50% 50%';
  };

  // Giriş: harfler karanlıktan maskeyle yükselir, görsel harflerin içinde yavaşça kayar.
  gsap.set(img, { scale: 1.15 });
  const intro = gsap.timeline({ paused: true })
    .from(letters.chars, { yPercent: 110, duration: 1.2, stagger: .035, ease: 'expo.out' })
    .to(img, { scale: 1.05, duration: 3, ease: 'power2.out' }, 0);
  const btn = document.getElementById('gate-start');
  if (btn && document.getElementById('gate')) {
    gateClick = () => intro.play();
    btn.addEventListener('click', gateClick, { once: true });
  }
  else intro.play();

  // Scroll-scrub: harfin içine dalış → görsel ekranı yutar → katı başlık iner → isimler.
  gsap.timeline({
    scrollTrigger: { trigger: stage, start: 'top top', end: '+=220%', pin: true, scrub: .7, invalidateOnRefresh: true,
      onRefresh: () => gsap.set(knock, { transformOrigin: pickOrigin() }) },
  })
    .fromTo(knock, { rotationX: 14 }, { rotationX: 0, scale: 1.12, duration: .35, ease: 'power1.in' })
    .to(knock, { scale: 46, duration: 1.3, ease: 'expo.in' })
    .to(img, { scale: 1, duration: 1.3, ease: 'power2.out' }, '<')
    .to(knock, { opacity: 0, duration: .25 }, '-=.3')
    .to(el.querySelector('.s00__glint'), { opacity: 1, duration: .3 }, '<')
    .to(el.querySelector('.s00__tint'), { opacity: 1, duration: .5 })
    .to(solid, { opacity: 1, duration: .01 }, '<')
    .from(solidSplit.words, { yPercent: 110, stagger: .05, duration: .6, ease: 'power3.out' }, '<')
    .to(el.querySelector('.s00__glint'), { opacity: .45, duration: .4 }, '<')
    .to(sub, { opacity: 1, duration: .4 }, '-=.2')
    .to({}, { duration: .4 });
  gsap.set(knock, { transformOrigin: pickOrigin() });
  }, el);
  return () => {
    if (gateClick) document.getElementById('gate-start')?.removeEventListener('click', gateClick);
    scope.revert();
    splits.forEach((s) => s.revert());
  };
}
