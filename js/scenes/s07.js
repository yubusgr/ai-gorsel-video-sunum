// SAHİBİ: işçi 'tipografi'. S7 — Hatalar (slayt 13-14). Metinler SPEC.md'den birebir.
const A = { eyebrow: '04 · HATALAR', title: 'Altı parmak', phrases: ['Kural bilmiyor', 'Gördüğünü taklit ediyor'] };
const B = { eyebrow: '04 · HATALAR', phrases: ['Azaldı ama bitmedi', 'Şüphelenince önce ellere bak'] };

export default async function init(el, ctx) {
  const { gsap, SplitText, reduced } = ctx;
  await ctx.loadCSS('./scenes/s07.css');
  el.classList.add('s07');
  el.innerHTML = `
    <div class="s07__a">
      <div class="wrap s07__alay">
        <div class="s07__txt">
          <p class="eyebrow">${A.eyebrow}</p>
          <h2 class="h1 glow s07__t">${A.title}</h2>
          ${A.phrases.map((p) => `<p class="lead muted s07__p">${p}</p>`).join('')}
        </div>
        <figure class="media s07__hand">
          <img src="${ctx.asset('img/el-alti-parmak.webp')}" alt="" width="1470" height="980">
          <svg class="s07__ring" viewBox="0 0 1470 980" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
            <ellipse cx="850" cy="560" rx="300" ry="355" transform="rotate(-6 850 560)" />
          </svg>
        </figure>
      </div>
    </div>
    <div class="s07__b">
      <div class="wrap s07__blay">
        <div class="s07__txt">
          <p class="eyebrow">${B.eyebrow}</p>
          <h2 class="h1 s07__word" aria-label="“KAHVE” → “KAHEV”">
            <span aria-hidden="true">“</span><span class="s07__w" aria-hidden="true"><span>K</span><span>A</span><span>H</span><span class="s07__v">V</span><span class="s07__e">E</span></span><span aria-hidden="true">”</span>
            <span class="s07__arrow" aria-hidden="true">→</span>
            <span aria-hidden="true">“</span><span class="s07__w s07__w--bad accent glow" aria-hidden="true"><span>K</span><span>A</span><span>H</span><span class="s07__e2">E</span><span class="s07__v2">V</span></span><span aria-hidden="true">”</span>
          </h2>
          ${B.phrases.map((p) => `<p class="lead muted s07__bp">${p}</p>`).join('')}
        </div>
        <div class="s07__imgs">
          <figure class="media"><img src="${ctx.asset('img/bozuk-yazi.webp')}" alt="" width="1672" height="941" loading="lazy"></figure>
          <figure class="media"><img src="${ctx.asset('img/fizik-hatasi.webp')}" alt="" width="1536" height="1024" loading="lazy"></figure>
        </div>
      </div>
    </div>`;

  const ring = el.querySelector('.s07__ring ellipse');
  if (reduced) { el.classList.add('is-static'); return; }

  // Slayt 13: görünür olduktan sonra iki saniye sessizlik, ardından halka.
  const a = el.querySelector('.s07__a');
  const st = SplitText.create(a.querySelector('.s07__t'), { type: 'words,chars', mask: 'chars' });
  gsap.set(ring, { drawSVG: '0%' });
  let ringDelay;
  ctx.ScrollTrigger.create({
    trigger: a, start: 'top top', end: 'bottom top',
    onEnter: () => {
      ringDelay?.kill();
      gsap.set(ring, { drawSVG: '0%' });
      ringDelay = gsap.delayedCall(2, () => gsap.to(ring, { drawSVG: '100%', duration: 1, ease: 'power2.inOut' }));
    },
    onLeave: () => { ringDelay?.kill(); gsap.set(ring, { drawSVG: '100%' }); },
    onLeaveBack: () => { ringDelay?.kill(); gsap.set(ring, { drawSVG: '0%' }); },
  });
  gsap.timeline({ scrollTrigger: { trigger: a, start: 'top top', end: '+=220%', pin: true, scrub: .6 } })
    .from(a.querySelector('.s07__hand'), { opacity: 0, scale: .96, duration: .6 })
    .from(a.querySelector('.eyebrow'), { opacity: 0, duration: .3 }, '<.2')
    .from(st.chars, { yPercent: 110, stagger: .04, duration: .6, ease: 'power3.out' }, '<')
    .to({}, { duration: 1.6 }) // kaydırmada da bakma payı
    .from(a.querySelectorAll('.s07__p'), { opacity: 0, y: 16, stagger: .25, duration: .5 })
    .to({}, { duration: .5 });

  // Slayt 14: KAHVE → KAHEV (son iki harf yer değiştirir)
  const b = el.querySelector('.s07__b');
  const v = b.querySelector('.s07__v2'), e = b.querySelector('.s07__e2');
  const tl = gsap.timeline({ scrollTrigger: { trigger: b, start: 'top 65%', end: 'center 50%', scrub: .6 } });
  tl.from(b.querySelector('.s07__word'), { opacity: 0, y: 30, duration: .3 })
    .fromTo(e, { x: () => v.offsetWidth, y: 0 }, { x: 0, duration: .5, ease: 'power2.inOut', immediateRender: true }, '+=.1')
    .fromTo(v, { x: () => -e.offsetWidth }, { x: 0, duration: .5, ease: 'power2.inOut', immediateRender: true }, '<')
    .fromTo(e, { y: 0 }, { keyframes: { y: ['0em', '-0.35em', '0em'] }, duration: .5 }, '<')
    .from(b.querySelectorAll('.s07__bp'), { opacity: 0, y: 16, stagger: .15, duration: .3 })
    .from(b.querySelectorAll('.s07__imgs .media'), { opacity: 0, y: 40, stagger: .15, duration: .4 }, '<');
}
