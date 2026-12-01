// SAHİBİ: şef. Scroll-scrub canvas kare dizisi (Apple tarzı). Oran korunur (contain/cover).
// Kullanım:
//   const seq = await ctx.sequence.create({
//     canvas, urls: [...], trigger: el, fit: 'contain',   // ya da 'cover'
//     start: 'top top', end: '+=200%', pin: true, scrub: 0.5,
//     onFrame: (i, n) => { ... }   // opsiyonel (adım sayacı vb.)
//   });
//   seq.kill();
// Not: kareler arası kısa çapraz geçiş için crossfade:true (az kare varsa, ör. 5 gürültü karesi).

function loadImg(url) {
  return new Promise((res) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => res(img);
    img.onerror = () => res(null);
    img.src = url;
  });
}

export function framesFrom(base, n, { ext = 'webp', pad = 2, from = 1 } = {}) {
  return Array.from({ length: n }, (_, i) => `${base}/${String(i + from).padStart(pad, '0')}.${ext}`);
}

export async function create({
  canvas, urls, trigger, fit = 'contain', start = 'top top', end = '+=200%',
  pin = true, scrub = 0.5, crossfade = false, onFrame,
}) {
  const { gsap, ScrollTrigger } = window;
  const imgs = (await Promise.all(urls.map(loadImg))).filter(Boolean);
  if (!imgs.length) throw new Error('sequence: kare yüklenemedi');
  const c2d = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  const state = { p: 0 };
  let last = -1;

  function size() {
    const r = canvas.getBoundingClientRect();
    canvas.width = Math.max(1, Math.round(r.width * dpr));
    canvas.height = Math.max(1, Math.round(r.height * dpr));
    last = -1; draw();
  }
  function blit(img, alpha) {
    const cw = canvas.width, ch = canvas.height;
    const s = fit === 'cover' ? Math.max(cw / img.width, ch / img.height) : Math.min(cw / img.width, ch / img.height);
    const w = img.width * s, h = img.height * s;
    c2d.globalAlpha = alpha;
    c2d.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h);
  }
  function draw() {
    const n = imgs.length;
    const f = state.p * (n - 1);
    const i = Math.min(n - 1, Math.floor(f));
    const key = crossfade ? Math.round(f * 100) : i;
    if (key === last) return;
    last = key;
    c2d.clearRect(0, 0, canvas.width, canvas.height);
    blit(imgs[i], 1);
    if (crossfade && i < n - 1) blit(imgs[i + 1], f - i);
    c2d.globalAlpha = 1;
    onFrame?.(i, n, state.p);
  }

  const tween = gsap.to(state, {
    p: 1, ease: 'none', onUpdate: draw,
    scrollTrigger: { trigger, start, end, pin, scrub, invalidateOnRefresh: true },
  });
  const ro = new ResizeObserver(size);
  ro.observe(canvas);
  size();

  return {
    images: imgs,
    trigger: tween.scrollTrigger,
    kill() { ro.disconnect(); tween.scrollTrigger?.kill(); tween.kill(); },
  };
}
