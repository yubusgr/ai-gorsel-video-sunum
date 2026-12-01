// SAHİBİ: işçi 'anlatim'. S3 — Prompt / anlam haritası (slayt 6-7). Metinler SPEC.md'den birebir.
const EB = '02 · ARKA PLAN';
const PROMPT = '“Gün batımı, deniz feneri”';
const WORDS = ['Gün', 'batımı', 'deniz', 'feneri'];
// Anlam haritasındaki konumlar (% cinsinden, harita kutusuna göre) — yakın anlamlar yakın durur.
const POS = [[22, 30], [36, 22], [70, 66], [82, 52]];

export default async function init(el, ctx) {
  const { gsap } = ctx;
  await ctx.loadCSS('../css/scenes/s03.css');
  const img = (p) => ctx.asset(p);
  el.innerHTML = `
    <div class="s03-stage">
      <div class="wrap s03-grid">
        <div class="s03-copy">
          <div class="s03-text s03-a">
            <p class="eyebrow">${EB}</p>
            <h2 class="h1 glow">Yön veren: prompt</h2>
            <p class="lead s03-prompt" aria-label="${PROMPT}">${[...PROMPT].map((c) => `<span>${c}</span>`).join('')}<b class="s03-caret" aria-hidden="true"></b></p>
            <p class="lead muted">Cümle → sayılar → anlam haritası</p>
          </div>
          <div class="s03-text s03-b">
            <p class="eyebrow">${EB}</p>
            <h2 class="h1 glow">Neresi fazlalık?</h2>
            <p class="lead muted">Turuncu gökyüzü, dikey bir leke</p>
            <p class="lead muted">Sonra fener, en son dalgalar</p>
          </div>
        </div>
        <div class="s03-visual">
          <div class="s03-map card" aria-hidden="true">
            <svg class="s03-lines" viewBox="0 0 100 100" preserveAspectRatio="none">
              <line x1="${POS[0][0]}" y1="${POS[0][1]}" x2="${POS[1][0]}" y2="${POS[1][1]}"/>
              <line x1="${POS[2][0]}" y1="${POS[2][1]}" x2="${POS[3][0]}" y2="${POS[3][1]}"/>
              <line x1="${POS[1][0]}" y1="${POS[1][1]}" x2="${POS[3][0]}" y2="${POS[3][1]}"/>
            </svg>
            ${WORDS.map((w, i) => `<span class="s03-tok" style="left:${POS[i][0]}%;top:${POS[i][1]}%">${w}</span>`).join('')}
          </div>
          <div class="media s03-wipe">
            <img src="${img('img/fener.webp')}" alt="Gün batımında deniz feneri" loading="lazy">
            <img class="s03-noise" src="${img('seq/gurultu/03.webp')}" alt="" loading="lazy">
            <img class="s03-noise2" src="${img('seq/gurultu/04.webp')}" alt="" loading="lazy">
          </div>
        </div>
      </div>
    </div>`;

  const chars = el.querySelectorAll('.s03-prompt > span');
  const toks = el.querySelectorAll('.s03-tok');
  const lines = el.querySelectorAll('.s03-lines line');
  const map = el.querySelector('.s03-map'), wipe = el.querySelector('.s03-wipe');
  const a = el.querySelector('.s03-a'), b = el.querySelector('.s03-b');
  const n1 = el.querySelector('.s03-noise'), n2 = el.querySelector('.s03-noise2');

  if (ctx.reduced) {
    el.classList.add('is-static');
    gsap.set([n1, n2], { autoAlpha: 0 });
    return;
  }

  gsap.set(chars, { opacity: 0 });
  gsap.set(a.querySelector('.lead.muted'), { autoAlpha: 0, y: 16 });
  gsap.set(toks, { autoAlpha: 0, scale: 0.7 });
  gsap.set(lines, { drawSVG: '0%' });
  gsap.set(b, { autoAlpha: 0, y: 24 });
  gsap.set(wipe, { autoAlpha: 0, scale: 0.96 });
  gsap.set([n1, n2], { '--r': '0%' });

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: el, start: 'top top', end: '+=250%', pin: true, scrub: 0.5, invalidateOnRefresh: true },
  });
  tl.to(chars, { opacity: 1, stagger: 0.03, duration: 0.03 })
    .to(a.querySelector('.lead.muted'), { autoAlpha: 1, y: 0, duration: 0.3 }, '+=0.1')
    .to(toks, { autoAlpha: 1, scale: 1, stagger: 0.12, duration: 0.25, ease: 'back.out(1.6)' }, '<')
    .to(lines, { drawSVG: '100%', stagger: 0.1, duration: 0.3 }, '-=0.1')
    .to({}, { duration: 0.3 })
    // slayt 7: maske silme — gürültü katmanları fırça gibi açılır, fener ortaya çıkar
    .to(a, { autoAlpha: 0, y: -24, duration: 0.3 })
    .to(map, { autoAlpha: 0, scale: 0.96, duration: 0.3 }, '<')
    .to(b, { autoAlpha: 1, y: 0, duration: 0.3 })
    .to(wipe, { autoAlpha: 1, scale: 1, duration: 0.3 }, '<')
    .to(n2, { '--r': '160%', duration: 0.8 })
    .to(n1, { '--r': '160%', duration: 0.8 }, '-=0.4')
    .to({}, { duration: 0.3 });
}
