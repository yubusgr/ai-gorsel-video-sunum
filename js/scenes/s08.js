// SAHİBİ: işçi 'tipografi'. S8 — Araçlar (slayt 15-18). Metinler SPEC.md'den birebir. Logo yok.
// v2 olaylar: 15 isimler gürültüden çözülür, sonra sıralama yer değiştirir · 16 prompt yazıldıkça görsel açılır
// · 17 kısa prompt uzadıkça detaylı görsel silinerek gelir · 18 iki yarı karşıdan gelip birleşir.
const EB = '05 · ARAÇLAR';
const GROUPS = [
  ['GÖRSEL', [['OpenAI'], ['Nano Banana', '(Google)'], ['Midjourney']]],
  ['VİDEO', [['Gemini Omni', '(Google)'], ['Kling'], ['Seedance']]],
];
const GLYPHS = '░▒▓#*/\\<>=+01';

export default async function init(el, ctx) {
  const { gsap, SplitText, reduced } = ctx;
  await ctx.loadCSS('./scenes/s08.css');
  el.classList.add('s08');
  if (window.__sunum?.hafif) el.classList.add('is-hafif');
  el.innerHTML = `
    <div class="s08__p s08__p15 wrap">
      <p class="eyebrow">${EB}</p>
      <h2 class="h1 glow s08__split">Bugün kim ne kullanıyor?</h2>
      <div class="s08__groups">
        ${GROUPS.map(([g, items]) => `
          <div class="s08__group">
            <p class="eyebrow s08__gname">${g}</p>
            <div class="s08__cards">
              ${items.map(([n, s]) => `<div class="card s08__card"><span class="s08__name" data-t="${n}">${n}</span>${s ? ` <span class="s08__soft">${s}</span>` : ''}</div>`).join('')}
            </div>
          </div>`).join('')}
      </div>
      <p class="s08__note muted">Sıralama her ay değişiyor</p>
    </div>

    <div class="s08__p s08__p16 wrap">
      <div class="s08__txt">
        <p class="eyebrow">${EB}</p>
        <h2 class="h1 glow s08__split">Fark, prompt’u yazanda</h2>
        <p class="lead muted s08__ask">${'Ne, nerede, hangi ışık, hangi açı'.split(', ').map((w, i, a) => `<span class="s08__w">${w}${i < a.length - 1 ? ',' : ''}</span>`).join(' ')}</p>
        <p class="lead s08__quote">“Yağmurlu İstanbul, gece, neon…”<span class="s08__caret" aria-hidden="true"></span></p>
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
          <span class="s08__seam" aria-hidden="true"></span>
        </div>
      </div>
    </div>`;

  if (reduced) { el.classList.add('is-static'); return; }

  const splits = [];
  const split = (...args) => { const result = SplitText.create(...args); splits.push(result); return result; };
  const scope = gsap.context(() => {

  el.querySelectorAll('.s08__split').forEach((h) => {
    const s = split(h, { type: 'words', mask: 'words' });
    gsap.from(s.words, { yPercent: 110, duration: 1, ease: 'expo.out', stagger: 0.07,
      scrollTrigger: { trigger: h, start: 'top 85%' } });
  });

  // ---- 15: isimler gürültüden çözülür (scrub), sonra sıralama döner ----
  const p15 = el.querySelector('.s08__p15');
  const names = [...p15.querySelectorAll('.s08__name')];
  const rnd = (n) => Array.from({ length: n }, () => GLYPHS[(Math.random() * GLYPHS.length) | 0]).join('');
  const noise = names.map((n) => rnd(n.dataset.t.length));
  const dec = { p: 0 };
  const paint = () => names.forEach((n, i) => {
    const t = n.dataset.t;
    const local = gsap.utils.clamp(0, 1, dec.p * 1.6 - i * 0.12);
    const k = Math.round(local * t.length);
    n.textContent = t.slice(0, k) + (k < t.length ? noise[i].slice(k) : '');
    n.parentElement.style.setProperty('--s08-on', local > 0 && local < 1 ? 1 : 0);
  });
  paint();

  const groups = [...p15.querySelectorAll('.s08__cards')];
  const tl15 = gsap.timeline({ scrollTrigger: { trigger: p15, start: 'top top', end: '+=200%', pin: true, scrub: 0.6,
    invalidateOnRefresh: true } })
    .from(p15.querySelectorAll('.s08__gname')[0], { opacity: 0, duration: 0.3 })
    .from(p15.querySelectorAll('.s08__gname')[1], { opacity: 0, duration: 0.3 }, 0.9) // "Videoda…" cümlesiyle
    .from(p15.querySelectorAll('.s08__card'), { opacity: 0, z: (i) => -900 - i * 160, rotateY: (i) => (i % 3 - 1) * 38, rotateX: (i) => (i < 3 ? 22 : -22), x: (i) => (i % 3 - 1) * 180, y: (i) => (i < 3 ? -120 : 120), duration: 1.4, stagger: (i) => i * 0.08 + (i >= 3 ? 0.8 : 0), ease: 'power3.out' }, 0)
    .to(dec, { p: 1, duration: 2, ease: 'none', onUpdate: paint }, '<0.4')
    .to({}, { duration: 0.3 })
    .addLabel('shuffle');
  // her grupta kartlar bir sıra kayar: 0→1, 1→2, 2→0 (gerçek sıralama değil, "değişiyor" hissi)
  groups.forEach((g, gi) => {
    const c = [...g.children];
    c.forEach((card, i) => {
      const dst = c[(i + (gi ? 2 : 1)) % c.length];
      tl15.to(card, {
        x: () => dst.offsetLeft - card.offsetLeft,
        y: () => dst.offsetTop - card.offsetTop,
        duration: 1, ease: 'power2.inOut',
      }, 'shuffle');
    });
  });
  tl15.from(p15.querySelector('.s08__note'), { opacity: 0, y: 10, duration: 0.5 }, 'shuffle+=0.3')
    .to({}, { duration: 0.4 });

  // ---- 16: prompt harf harf yazılır; her harfte görsel biraz daha açılır ----
  const p16 = el.querySelector('.s08__p16');
  const q = split(p16.querySelector('.s08__quote'), { type: 'chars' });
  const img16 = p16.querySelector('.s08__img16');
  gsap.set(q.chars, { opacity: 0 });
  gsap.set(img16, { clipPath: 'inset(46% 46% 46% 46% round 18px)', rotateY: -28, rotateX: 8, z: -260, transformPerspective: 1400 });
  gsap.timeline({ scrollTrigger: { trigger: p16, start: 'top top', end: '+=170%', pin: true, scrub: 0.5 } })
    .from(p16.querySelectorAll('.s08__w'), { opacity: 0, y: 12, stagger: 0.25, duration: 0.3 })
    .to(p16.querySelectorAll('.s08__w'), { color: 'var(--text)', stagger: 0.25, duration: 0.2 }, '<0.1')
    .to(q.chars, { opacity: 1, stagger: 0.06, duration: 0.01, ease: 'none' })
    .to(img16, { clipPath: 'inset(0% 0% 0% 0% round 18px)', rotateY: 0, rotateX: 0, z: 0, ease: 'power1.inOut', duration: q.chars.length * 0.06 }, '<')
    .to(p16.querySelector('.s08__caret'), { opacity: 0, duration: 0.2 })
    .to({}, { duration: 0.4 });

  // ---- 17: kısa prompt uzadıkça detaylı görsel silinerek gelir ----
  const p17 = el.querySelector('.s08__p17');
  const long = p17.querySelector('.s08__long');
  const bar = p17.querySelector('.s08__bar');
  const lc = split(p17.querySelector('.s08__cap--l'), { type: 'chars' });
  gsap.set(lc.chars, { opacity: 0 });
  gsap.set(long, { clipPath: 'inset(0 0 0 100%)' });
  gsap.set(bar, { left: '0%' });
  gsap.timeline({ scrollTrigger: { trigger: p17, start: 'top top', end: '+=200%', pin: true, scrub: 0.6 } })
    // konuşma: "iki kelime yazıyordum, sonuç sıradan" → "boşlukları model dolduruyor" → detaylı prompt
    .from(p17.querySelector('.s08__cap--s'), { opacity: 0, y: 10, duration: 0.3 })
    .from(p17.querySelector('.s08__h17 .lead'), { opacity: 0, y: 10, duration: 0.3 })
    .to({}, { duration: 0.2 })
    .to(p17.querySelector('.s08__cap--s'), { opacity: 0.35, duration: 0.3 })
    .to(lc.chars, { opacity: 1, stagger: 1.6 / lc.chars.length, duration: 0.01, ease: 'none' }, '<')
    .to(long, { clipPath: 'inset(0 0 0 0%)', ease: 'none', duration: 1.6 }, '<')
    .fromTo(p17.querySelector('.s08__cmpbox'), { rotateY: 24, rotateX: 6, z: -180, transformPerspective: 1600 }, { rotateY: -10, rotateX: 0, z: 0, ease: 'none', duration: 1.6 }, '<')
    .to(p17.querySelector('.s08__cmpbox'), { rotateY: 0, duration: 0.4, ease: 'power2.out' })
    .to(bar, { left: '100%', ease: 'none', duration: 1.6 }, '<')
    .to(bar, { opacity: 0, duration: 0.2 })
    .to({}, { duration: 0.4 });

  // ---- 18: iki yarı karşı yönlerden gelip ortada birleşir ----
  const p18 = el.querySelector('.s08__p18');
  gsap.timeline({ scrollTrigger: { trigger: p18, start: 'top top', end: '+=150%', pin: true, scrub: 0.6 } })
    .from(p18.querySelector('.eyebrow'), { opacity: 0, duration: 0.2 })
    .fromTo(p18.querySelector('.s08__l1'), { xPercent: -60, z: -700, rotateY: 50, opacity: 0.15, transformPerspective: 1200 }, { xPercent: 0, z: 0, rotateY: 0, opacity: 1, duration: 1, ease: 'power2.out' }, 0)
    .fromTo(p18.querySelector('.s08__l2'), { xPercent: 60, z: -700, rotateY: -50, opacity: 0.15, transformPerspective: 1200 }, { xPercent: 0, z: 0, rotateY: 0, opacity: 1, duration: 1, ease: 'power2.out' }, 0)
    .fromTo(p18.querySelector('.s08__seam'), { scaleX: 0, opacity: 1 }, { scaleX: 1, duration: 0.4, ease: 'power2.out' })
    .to(p18.querySelector('.s08__seam'), { opacity: 0.25, duration: 0.3 })
    .to({}, { duration: 0.4 });
  }, el);
  return () => { scope.revert(); splits.forEach((s) => s.revert()); };
}
