// SAHİBİ: işçi 'video' (dal video). Metinler SPEC.md S6'dan birebir. v2: 3D çerçeve + derinlik + scrub.
// Rev6 akışı: "Size bir video göstereyim" → çerçeve 3D zeminden doğrulur, oynar →
// Salih "yüz eriyor… meme… test" → meme katmanı → Yusuf "üç yıl önce" → 2023━2026 çizgisi dolar.
export default async function init(el, ctx) {
  const { gsap, asset, video, reduced } = ctx;
  await ctx.loadCSS('./scenes/s06.css');
  el.classList.add('s06');
  el.innerHTML = `
    <div class="s06__stage">
      <div class="s06__floor" aria-hidden="true"></div>
      <p class="s06__ghost" aria-hidden="true">2023</p>
      <div class="s06__head">
        <p class="eyebrow">03 · 2023</p>
        <h2 class="h2 glow">Mart 2023: Will Smith spagetti yiyor</h2>
      </div>
      <div class="s06__frame"></div>
    </div>
    <div class="s06__meme">
      <div class="s06__bgwrap"><img class="s06__bg" src="${asset('img/hero-spagetti.webp')}" alt="" loading="lazy"></div>
      <div class="s06__scrim"></div>
      <div class="wrap s06__copy">
        <p class="eyebrow">03 · 2023</p>
        <h2 class="h1 glow">Meme’den teste</h2>
        <p class="lead"><span class="s06__strike">Yüz eriyor, çatal kayboluyor</span></p>
        <p class="lead muted">Yeni modellerin spagetti testi</p>
      </div>
    </div>
    <div class="s06__uc">
      <div>
        <p class="eyebrow">03 · 2023</p>
        <h2 class="s06__giant glow">Sadece üç yıl önce</h2>
        <div class="s06__line" aria-hidden="true"><span>2023</span><span class="s06__bar"><i></i></span><span>2026</span></div>
        <p class="lead muted">Önce bir itiraf…</p>
      </div>
    </div>`;
  const frame = el.querySelector('.s06__frame');
  const v = video.create({ src: asset('video/spagetti-2023.mp4'), poster: asset('img/poster-2023.webp'), sound: true });
  frame.appendChild(v);
  video.watch(v);
  if (reduced) { el.querySelector('.s06__bar i').style.transform = 'scaleX(1)'; return; }

  const stage = el.querySelector('.s06__stage');
  const head = el.querySelector('.s06__head');
  // 1) Çerçeve 3D zeminde yatık ve uzakta; scroll'la doğrulup öne gelir, video bitene dek tutulur, sonra yana döner.
  gsap.timeline({ scrollTrigger: { trigger: stage, start: 'top top', end: '+=160%', scrub: 0.6, pin: true } })
    .fromTo(frame, { rotateX: 62, z: -520, y: 80, opacity: 0.35 }, { rotateX: 0, z: 0, y: 0, opacity: 1, ease: 'power2.out', duration: 0.4 })
    .fromTo(el.querySelector('.s06__floor'), { yPercent: 0 }, { yPercent: 18, ease: 'none', duration: 1 }, 0)
    .fromTo(el.querySelector('.s06__ghost'), { scale: 0.7, opacity: 0 }, { scale: 1.15, opacity: 1, ease: 'none', duration: 1 }, 0)
    .from(head, { y: -40, opacity: 0, duration: 0.2 }, 0.05)
    .to(frame, { rotateY: -14, rotateX: 4, z: -140, duration: 0.2, ease: 'sine.inOut' }, 0.8)
    .to(head, { opacity: 0, y: -30, duration: 0.15 }, 0.85);

  // 2) Meme katmanı: arka görsel derinlikten yaklaşır + 3D eğim; metin sırayla, "yüz eriyor" çizilir.
  const meme = el.querySelector('.s06__meme');
  gsap.timeline({ scrollTrigger: { trigger: meme, start: 'top top', end: '+=120%', scrub: 0.6, pin: true } })
    .fromTo(el.querySelector('.s06__bgwrap'), { scale: 1.25, rotateY: 10 }, { scale: 1, rotateY: -4, ease: 'none', duration: 1 })
    .from(el.querySelectorAll('.s06__copy > *'), { opacity: 0, x: -60, stagger: 0.12, duration: 0.25 }, 0.05)
    .fromTo(el.querySelector('.s06__strike'), { '--k': 0 }, { '--k': 1, duration: 0.25, ease: 'none' }, 0.45)
    .to(el.querySelector('.s06__copy'), { opacity: 0, y: -40, duration: 0.12 }, 0.9);

  // 3) "Sadece üç yıl önce": derinlikten oturur, 2023→2026 çizgisi scroll'la dolar.
  const uc = el.querySelector('.s06__uc');
  gsap.timeline({ scrollTrigger: { trigger: uc, start: 'top top', end: '+=90%', scrub: 0.6, pin: true } })
    .from(uc.querySelector('.eyebrow'), { opacity: 0, y: 20, duration: 0.15 })
    .from(el.querySelector('.s06__giant'), { opacity: 0, scale: 1.5, duration: 0.35, ease: 'power2.out' }, 0)
    .from(el.querySelector('.s06__line'), { opacity: 0, duration: 0.1 }, 0.3)
    .to(el.querySelector('.s06__bar i'), { scaleX: 1, ease: 'none', duration: 0.35 }, 0.32)
    .from(uc.querySelector('.lead'), { opacity: 0, y: 24, duration: 0.15 }, 0.75);
}
