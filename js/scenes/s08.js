// SAHİBİ: işçi 'tipografi'. S8 — Araçlar (slayt 15-18). Metinler SPEC.md'den birebir. Logo yok.
const EB = '05 · ARAÇLAR';
const GROUPS = [
  ['GÖRSEL', [['OpenAI'], ['Nano Banana', '(Google)'], ['Midjourney']]],
  ['VİDEO', [['Gemini Omni', '(Google)'], ['Kling'], ['Seedance']]],
];

export default async function init(el, ctx) {
  const { gsap, SplitText, reduced } = ctx;
  await ctx.loadCSS('./scenes/s08.css');
  el.classList.add('s08');
  el.innerHTML = `
    <div class="s08__p s08__p15 wrap">
      <p class="eyebrow">${EB}</p>
      <h2 class="h1 glow s08__split">Bugün kim ne kullanıyor?</h2>
      <div class="s08__groups">
        ${GROUPS.map(([g, items]) => `
          <div class="s08__group">
            <p class="eyebrow s08__gname">${g}</p>
            <div class="s08__cards">
              ${items.map(([n, s]) => `<div class="card s08__card"><span class="s08__name">${n}</span>${s ? ` <span class="s08__soft">${s}</span>` : ''}</div>`).join('')}
            </div>
          </div>`).join('')}
      </div>
      <p class="s08__note muted">Sıralama her ay değişiyor</p>
    </div>

    <div class="s08__p s08__p16 wrap">
      <div class="s08__txt">
        <p class="eyebrow">${EB}</p>
        <h2 class="h1 glow s08__split">Fark, prompt’u yazanda</h2>
        <p class="lead muted">Ne, nerede, hangi ışık, hangi açı</p>
        <p class="lead s08__quote">“Yağmurlu İstanbul, gece, neon…”</p>
      </div>
      <figure class="media s08__img16"><img src="${ctx.asset('img/tasarimci-prompt.webp')}" alt="" width="1536" height="1024" loading="lazy"></figure>
    </div>

    <div class="s08__p s08__p17">
      <div class="wrap s08__in17">
        <header class="s08__h17">
          <p class="eyebrow">${EB}</p>
          <h2 class="h2 glow s08__split">İki kelime = sıradan sonuç</h2>
          <p class="lead muted">Boşlukları model dolduruyor</p>
        </header>
        <div class="s08__cmp">
          <figure class="media s08__cmpbox">
            <img class="s08__short" src="${ctx.asset('img/p1-kisa-prompt.webp')}" alt="" width="1536" height="864" loading="lazy">
            <img class="s08__long" src="${ctx.asset('img/p2-detayli-prompt.webp')}" alt="" width="1672" height="941" loading="lazy">
            <span class="s08__bar" aria-hidden="true"></span>
          </figure>
          <div class="s08__caps">
            <p class="s08__cap s08__cap--s">“yağmurlu sokak”</p>
            <p class="s08__cap s08__cap--l">“yağmurlu bir İstanbul sokağı, gece, neon ışıklar, alçak açı, sinematik”</p>
          </div>
        </div>
      </div>
    </div>

    <div class="s08__p s08__p18">
      <div class="wrap center">
        <div>
          <p class="eyebrow">${EB}</p>
          <h2 class="hero s08__big"><span class="s08__l1">Yarısı makine,</span><br><span class="s08__l2 accent glow">yarısı ne istediğin</span></h2>
        </div>
      </div>
    </div>`;

  if (reduced) { el.classList.add('is-static'); return; }

  // başlık kelime reveal
  el.querySelectorAll('.s08__split').forEach((h) => {
    const s = SplitText.create(h, { type: 'words', mask: 'words' });
    gsap.from(s.words, { yPercent: 110, duration: 1, ease: 'expo.out', stagger: 0.07,
      scrollTrigger: { trigger: h, start: 'top 80%' } });
  });

  // 15: isim kartları sırayla glow
  const p15 = el.querySelector('.s08__p15');
  const cards = p15.querySelectorAll('.s08__card');
  gsap.timeline({ scrollTrigger: { trigger: p15.querySelector('.s08__groups'), start: 'top 75%' } })
    .from(p15.querySelectorAll('.s08__gname'), { opacity: 0, duration: 0.5, stagger: 0.2 })
    .from(cards, { opacity: 0, y: 24, duration: 0.6, stagger: 0.12, ease: 'power3.out' }, '<')
    .to(cards, { keyframes: [{ '--s08-on': 1, duration: 0.35 }, { '--s08-on': 0, duration: 0.6 }], stagger: 0.14 }, '-=0.3')
    .from(p15.querySelector('.s08__note'), { opacity: 0, y: 10, duration: 0.6 }, '-=0.4');

  // 16
  const p16 = el.querySelector('.s08__p16');
  gsap.from(p16.querySelectorAll('.lead, .s08__img16'), { opacity: 0, y: 24, stagger: 0.15, duration: 0.8, ease: 'power3.out',
    scrollTrigger: { trigger: p16, start: 'top 65%' } });

  // 17: pin + kısa → detaylı sürgü (clip-path, scrub)
  const p17 = el.querySelector('.s08__p17');
  const long = p17.querySelector('.s08__long');
  const bar = p17.querySelector('.s08__bar');
  gsap.set(long, { clipPath: 'inset(0 0 0 100%)' });
  gsap.set(bar, { left: '100%' });
  gsap.timeline({ scrollTrigger: { trigger: p17, start: 'top top', end: '+=160%', pin: true, scrub: 0.6 } })
    .from(p17.querySelector('.s08__cap--s'), { opacity: 0, y: 10, duration: 0.3 })
    .to({}, { duration: 0.4 })
    .to(long, { clipPath: 'inset(0 0 0 0%)', ease: 'none', duration: 1.2 })
    .to(bar, { left: '0%', ease: 'none', duration: 1.2 }, '<')
    .to(p17.querySelector('.s08__cap--s'), { opacity: 0.35, duration: 0.4 }, '<')
    .from(p17.querySelector('.s08__cap--l'), { opacity: 0, y: 10, duration: 0.5 }, '<0.6')
    .to(bar, { opacity: 0, duration: 0.2 })
    .to({}, { duration: 0.4 });

  // 18: pin'li dev tipografi
  const p18 = el.querySelector('.s08__p18');
  const l1 = SplitText.create(p18.querySelector('.s08__l1'), { type: 'chars', mask: 'chars' });
  const l2 = SplitText.create(p18.querySelector('.s08__l2'), { type: 'chars', mask: 'chars' });
  gsap.timeline({ scrollTrigger: { trigger: p18, start: 'top top', end: '+=120%', pin: true, scrub: 0.6 } })
    .from(p18.querySelector('.eyebrow'), { opacity: 0, duration: 0.2 })
    .from(l1.chars, { yPercent: 110, stagger: 0.03, duration: 0.5, ease: 'power3.out' })
    .from(l2.chars, { yPercent: 110, stagger: 0.03, duration: 0.5, ease: 'power3.out' }, '+=0.1')
    .to({}, { duration: 0.5 });
}
