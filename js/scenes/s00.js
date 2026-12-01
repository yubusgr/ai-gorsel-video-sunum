// SAHİBİ: işçi 'tipografi' (dal tipografi). Metinler SPEC.md'den birebir.
// S0 — Kapak: harf maskesi açılış. Görsel önce yalnız başlık harflerinin içinden görünür;
// scroll-scrub ile harfler büyüyüp açılır, görsel tüm ekranı kaplar, başlık buz glow ile katı hale gelir, isimler fade.
const DATA = { title: 'Yapay zekâ ile görsel ve video üretimi', sub: 'Yusuf Gürsoy · Salih Emir Parlak   ·   4 Aralık 2026' };
const IMG = 'img/giris-buzul-kutuphane.webp';

export default async function init(el, ctx) {
  const { gsap, SplitText, reduced } = ctx;
  await ctx.loadCSS('./scenes/s00.css');
  el.classList.add('s00');
  const src = ctx.asset(IMG);
  el.style.setProperty('--s00-img', `url("${src}")`);
  el.innerHTML = `
    <div class="s00__stage">
      <div class="s00__bg"><img src="${src}" alt="" width="1536" height="1024"></div>
      <div class="s00__blob blob" aria-hidden="true"></div>
      <div class="wrap center s00__inner">
        <div class="s00__stack">
          <h1 class="hero s00__title s00__solid">${DATA.title}</h1>
          <p class="hero s00__title s00__mask" aria-hidden="true">${DATA.title}</p>
          <p class="s00__sub">${DATA.sub}</p>
        </div>
      </div>
    </div>`;
  if (reduced) { el.classList.add('is-static'); return; }

  const stage = el.querySelector('.s00__stage');
  const bg = el.querySelector('.s00__bg');
  const mask = el.querySelector('.s00__mask');
  const solid = el.querySelector('.s00__solid');
  const sub = el.querySelector('.s00__sub');
  const letters = SplitText.create(mask, { type: 'chars', mask: 'chars' });

  // Başlangıç: yalnız harflerin içi görsel; arka plan kapalı.
  gsap.set(bg, { clipPath: 'inset(50% 50% 50% 50%)', opacity: 0 });
  gsap.set(solid, { opacity: 0 });
  gsap.set(sub, { opacity: 0, y: 16 });

  // Giriş (Başla'ya basınca, kapı yoksa hemen): harfler aşağıdan maskeyle yükselir.
  const intro = gsap.timeline({ paused: true })
    .from(letters.chars, { yPercent: 110, duration: 1.2, stagger: .035, ease: 'expo.out' })
    .fromTo(mask, { backgroundPosition: '50% 80%' }, { backgroundPosition: '50% 40%', duration: 2.4, ease: 'power2.out' }, 0);
  const btn = document.getElementById('gate-start');
  if (btn && document.getElementById('gate')) btn.addEventListener('click', () => intro.play(), { once: true });
  else intro.play();

  // Scroll-scrub: maske açılır → görsel ekranı kaplar → katı başlık + glow → isimler.
  gsap.timeline({ scrollTrigger: { trigger: stage, start: 'top top', end: '+=160%', pin: true, scrub: .6 } })
    .to(mask, { scale: 1.08, duration: .6, ease: 'none' })
    .to(bg, { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, duration: 1, ease: 'power2.inOut' }, '<.2')
    .to(mask, { opacity: 0, duration: .5 }, '<.4')
    .to(solid, { opacity: 1, duration: .5 }, '<')
    .to(sub, { opacity: 1, y: 0, duration: .4 }, '-=.1')
    .to({}, { duration: .4 });
}
