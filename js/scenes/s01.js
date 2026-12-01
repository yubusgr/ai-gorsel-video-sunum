// SAHİBİ: işçi 'tipografi'. S1 — Giriş (slayt 2-3). Metinler SPEC.md'den birebir.
const A = { eyebrow: '01 · MERAK', title: 'Hiçbiri kamerayla çekilmedi', phrases: ['Ne fotoğrafçı, ne ressam', 'Sadece birkaç kelime'] };
const B = { eyebrow: '01 · MERAK', from: 'Günler değil,', to: 'saniyeler', phrases: ['Artık video da var', 'Cümleden resme'] };
const IMGS = [
  ['img/giris-balikci.webp', 1536, 1024],
  ['img/giris-buzul-kutuphane.webp', 1536, 1024],
  ['img/kampus-2080.webp', 1672, 941],
];

export default async function init(el, ctx) {
  const { gsap, SplitText, reduced } = ctx;
  await ctx.loadCSS('./scenes/s01.css');
  el.classList.add('s01');
  el.innerHTML = `
    <div class="s01__a wrap">
      <header class="s01__head">
        <p class="eyebrow">${A.eyebrow}</p>
        <h2 class="h1 glow s01__t">${A.title}</h2>
        ${A.phrases.map((p) => `<p class="lead muted s01__p">${p}</p>`).join('')}
      </header>
      <div class="s01__grid">
        ${IMGS.map(([src, w, h], i) => `<figure class="media s01__img s01__img--${i}" style="aspect-ratio:${w}/${h}"><img src="${ctx.asset(src)}" alt="" width="${w}" height="${h}" loading="lazy"></figure>`).join('')}
      </div>
    </div>
    <div class="s01__b">
      <div class="wrap center">
        <div>
          <p class="eyebrow">${B.eyebrow}</p>
          <h2 class="hero s01__big"><span class="s01__from">${B.from}</span> <span class="s01__to accent glow">${B.to}</span></h2>
          <div class="s01__bp">${B.phrases.map((p) => `<p class="lead muted">${p}</p>`).join('')}</div>
        </div>
      </div>
    </div>`;
  if (reduced) return;

  const head = el.querySelector('.s01__head');
  const st = SplitText.create(el.querySelector('.s01__t'), { type: 'words', mask: 'words' });
  gsap.timeline({ scrollTrigger: { trigger: head, start: 'top 75%' } })
    .from(head.querySelector('.eyebrow'), { opacity: 0, y: 12, duration: .6 })
    .from(st.words, { yPercent: 110, duration: 1, ease: 'expo.out', stagger: .08 }, '<.1')
    .from(head.querySelectorAll('.s01__p'), { opacity: 0, y: 18, stagger: .15, duration: .8, ease: 'power3.out' }, '-=.5');

  // 3 görsel, farklı hızlarda parallax
  [-6, 10, -14].forEach((y, i) => {
    gsap.fromTo(el.querySelector(`.s01__img--${i}`), { yPercent: -y }, {
      yPercent: y, ease: 'none',
      scrollTrigger: { trigger: el.querySelector('.s01__grid'), start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });

  // Pin: "Günler değil," söner/sıkışır → "saniyeler" parlar (rakam yok)
  const b = el.querySelector('.s01__b');
  const sf = SplitText.create(b.querySelector('.s01__from'), { type: 'chars' });
  const sto = SplitText.create(b.querySelector('.s01__to'), { type: 'chars', mask: 'chars' });
  gsap.timeline({ scrollTrigger: { trigger: b, start: 'top top', end: '+=140%', pin: true, scrub: .6 } })
    .from(b.querySelector('.eyebrow'), { opacity: 0, duration: .3 })
    .from(sf.chars, { opacity: 0, y: 40, stagger: .03, duration: .5 }, '<')
    .to(sf.chars, { opacity: .28, stagger: { each: .03, from: 'end' }, duration: .4 }, '+=.2')
    .from(sto.chars, { yPercent: 110, stagger: .03, duration: .5, ease: 'power3.out' }, '<.2')
    .from(b.querySelectorAll('.s01__bp .lead'), { opacity: 0, y: 16, stagger: .2, duration: .4 })
    .to({}, { duration: .4 });
}
