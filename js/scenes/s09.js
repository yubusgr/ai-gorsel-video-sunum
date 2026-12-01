// SAHİBİ: işçi 'tipografi'. S9 — Sınırlar (slayt 19-20). Metinler SPEC.md'den birebir.
// v2 olaylar: 19 görseller kaymış şeritlerden "birleştirilir" (montaj hissi) · 20 Papa fotoğrafının üstüne
// yavaşça yarı saydam bir "üretim katmanı" iner; küçük, saygılı "AI ile üretildi" etiketi o katmanla gelir.
const EB = '06 · SINIRLAR';
const STRIPS = 7;

export default async function init(el, ctx) {
  const { gsap, SplitText, reduced } = ctx;
  await ctx.loadCSS('./scenes/s09.css');
  el.classList.add('s09');
  const strips = (src) => Array.from({ length: STRIPS }, (_, i) =>
    `<span class="s09__strip" style="--i:${i};--n:${STRIPS};background-image:url('${src}')"></span>`).join('');
  const d1 = ctx.asset('img/deepfake-kavram.webp'), d2 = ctx.asset('img/donmus-kare-willsmith.webp');
  el.innerHTML = `
    <div class="s09__p s09__p19">
      <div class="wrap s09__in19">
        <header class="s09__head">
          <p class="eyebrow">${EB}</p>
          <h2 class="h1 glow s09__split">Deepfake</h2>
        </header>
        <div class="s09__cards">
          <figure class="s09__card">
            <div class="media s09__m1"><img src="${d1}" alt="" width="1672" height="941" loading="lazy"><div class="s09__strips" aria-hidden="true">${strips(d1)}</div></div>
            <figcaption class="s09__cap">Sahte yatırım reklamları</figcaption>
          </figure>
          <figure class="s09__card">
            <div class="media s09__m2"><img src="${d2}" alt="" width="720" height="720" loading="lazy"><div class="s09__strips" aria-hidden="true">${strips(d2)}</div></div>
            <figcaption class="s09__cap">Will Smith — izinsiz yüz</figcaption>
          </figure>
        </div>
      </div>
    </div>

    <div class="s09__p s09__p20">
      <div class="wrap s09__in20">
        <div class="s09__txt">
          <p class="eyebrow">${EB}</p>
          <h2 class="h1 glow s09__split">Önce sorgula</h2>
          <p class="lead muted s09__ph">Görünmez filigran</p>
          <p class="lead muted s09__ph">Yasalar geride kalıyor</p>
        </div>
        <figure class="media s09__papa">
          <img src="${ctx.asset('img/papa-mont.webp')}" alt="" width="1080" height="1323" loading="lazy">
          <span class="s09__veil" aria-hidden="true"></span>
          <figcaption class="s09__tag"><span class="s09__tag1">Yapay zekâ ile üretildi</span><span>Midjourney, Mart 2023</span><span>Görsel: Wikimedia Commons</span></figcaption>
        </figure>
      </div>
    </div>`;

  if (reduced) { el.classList.add('is-static'); return; }

  const splits = [];
  const split = (...args) => { const result = SplitText.create(...args); splits.push(result); return result; };
  const scope = gsap.context(() => {

  el.querySelectorAll('.s09__split').forEach((h) => {
    const s = split(h, { type: 'chars', mask: 'chars' });
    gsap.from(s.chars, { yPercent: 110, duration: 0.9, ease: 'expo.out', stagger: 0.035,
      scrollTrigger: { trigger: h, start: 'top 85%' } });
  });

  // 19: şeritler kaymış başlar, kaydırdıkça hizalanır → tek "inandırıcı" görüntü; sonra şerit katmanı söner
  const p19 = el.querySelector('.s09__p19');
  const tl19 = gsap.timeline({ scrollTrigger: { trigger: p19, start: 'top top', end: '+=170%', pin: true, scrub: 0.6 } });
  p19.querySelectorAll('.s09__strips').forEach((box, bi) => {
    const ss = box.querySelectorAll('.s09__strip');
    tl19.fromTo(ss, {
      xPercent: (i) => (i % 2 ? 1 : -1) * (14 + ((i * 37) % 23)),
      opacity: (i) => 0.35 + ((i * 13) % 5) / 10,
      rotateX: (i) => (i % 2 ? 70 : -70), z: (i) => -120 - ((i * 53) % 200),
    }, { xPercent: 0, rotateX: 0, z: 0, opacity: 1, duration: 1.4, ease: 'power2.inOut', stagger: { each: 0.06, from: 'center' } }, (1 - bi) * 0.35); // konuşma: önce Will Smith (izinsiz yüz), sonra sahte yatırım reklamları
  });
  tl19.set(p19.querySelectorAll('.s09__card img'), { opacity: 1 })
    .to(p19.querySelectorAll('.s09__strips'), { opacity: 0, duration: 0.2 })
    .from([...p19.querySelectorAll('.s09__cap')].reverse(), { opacity: 0, y: 12, duration: 0.5, stagger: 0.3 }, '<')
    .to({}, { duration: 0.5 });

  // 20: Papa görünür → üretim katmanı yukarıdan aşağı yavaşça iner → etiket o katmanın kenarında belirir
  const p20 = el.querySelector('.s09__p20');
  const veil = p20.querySelector('.s09__veil');
  gsap.set(veil, { clipPath: 'inset(0 0 100% 0)' });
  gsap.timeline({ scrollTrigger: { trigger: p20, start: 'top top', end: '+=200%', pin: true, scrub: 0.8 } })
    .fromTo(p20.querySelector('.s09__papa'), { opacity: 0, rotateY: -32, z: -240, transformPerspective: 1400 }, { opacity: 1, rotateY: 0, z: 0, duration: 0.9, ease: 'power2.out' })
    .to({}, { duration: 0.4 })
    .to(veil, { clipPath: 'inset(0 0 0% 0)', duration: 1.6, ease: 'power1.inOut' })
    .from(p20.querySelector('.s09__tag'), { opacity: 0, y: 8, duration: 0.4 }, '-=0.3')
    .from(p20.querySelectorAll('.s09__ph')[0], { opacity: 0, y: 14, duration: 0.5 })
    .from(p20.querySelectorAll('.s09__ph')[1], { opacity: 0, y: 14, duration: 0.5 })
    .to({}, { duration: 0.5 });
  }, el);
  return () => { scope.revert(); splits.forEach((s) => s.revert()); };
}
