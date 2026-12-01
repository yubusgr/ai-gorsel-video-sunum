// BEAT TABLOSU (st.p → konuşma Rev6 §2, 3.-4. paragraf, ~40 sn; pin +=800%):
//  0.00–0.05  dinlenme: "Yön veren: prompt"                      ← "Peki neyi sileceğini nereden biliyor?"
//  0.05–0.22  prompt daktiloyla yazılır (dinlenme →0.28)          ← "Diyelim ki 'gün batımında deniz feneri' yazdık"
//  0.28–0.42  kelimeler kümelere, bağlar + alt satır (→0.50)      ← "Okumuyor; sayılara, anlam haritasına çeviriyor"
//  0.50–0.56  metin B "Neresi fazlalık?" (eşik .52, geçiş .8 sn; dinlenme →.60) ← "Bu karın hangi kısmı ona ait değil?"
//  0.60–0.72  noktalar fener düzenine dizilir (→0.76)              ← "Turuncu gökyüzü ve dikey bir leke"
//  0.76–0.88  fotoğraf netleşir; 0.88–1 dinlenme                   ← "Sonra fener, en sonunda dalgalar"
// SAHİBİ: işçi 'anlatim'. S3 — Prompt / anlam haritası (slayt 6-7). Metinler SPEC.md'den birebir.
// OLAY: prompt daktiloyla yazılır → kelimeler Three.js uzayında nokta kümelerine dönüşür (anlam haritası)
// → prompt yönü kümeleri çeker, noktalar fener görüntüsüne dizilir → fener netleşir.
// Scroll yalnız `st.p`'yi tweenler; rAF onu okur; ekran dışında render durur.
const EB = '02 · ARKA PLAN';
const PROMPT = '“Gün batımı, deniz feneri”';
const WORDS = ['Gün', 'batımı', 'deniz', 'feneri'];
const ANCH = [[-1.2, 0.6, 0.4], [-0.35, 0.9, -0.5], [0.55, -0.6, 0.4], [1.25, -0.25, -0.4]];

// Palet yardımcıları: renkler token'dan okunur (sabit renk yok)
const tok = (n) => { const style = getComputedStyle(document.documentElement); return style.getPropertyValue(n).trim() || style.color; };
const HAFIF = () => !!window.__sunum?.hafif;
const clamp = (x) => Math.min(1, Math.max(0, x));
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

export default async function init(el, ctx) {
  // Kumanda durakları: beat tablosundaki dinlenme noktaları (main.js okur)
  if (window.__sunum?.beats) window.__sunum.beats.s03 = [0.25, 0.46, 0.58, 0.74, 0.94];
  const { gsap } = ctx;
  await ctx.loadCSS('../css/scenes/s03.css');
  el.classList.toggle('is-lite', HAFIF());
  const fenerUrl = ctx.asset('img/fener.webp');
  el.innerHTML = `
    <div class="s03-stage">
      <div class="s03-glow" aria-hidden="true"></div>
      <div class="wrap s03-grid">
        <div class="s03-copy">
          <div class="s03-text s03-a">
            <p class="eyebrow">${EB}</p>
            <h2 class="h1 glow">Yön veren: prompt</h2>
            <p class="lead s03-prompt" aria-label="${PROMPT}">${[...PROMPT].map((c) => `<span>${c}</span>`).join('')}<b class="s03-caret" aria-hidden="true"></b></p>
            <p class="lead muted s03-sub">Cümle → sayılar → anlam haritası</p>
          </div>
          <div class="s03-text s03-b">
            <p class="eyebrow">${EB}</p>
            <h2 class="h1 glow">Neresi fazlalık?</h2>
            <p class="lead muted">Turuncu gökyüzü, dikey bir leke</p>
            <p class="lead muted">Sonra fener, en son dalgalar</p>
          </div>
        </div>
        <div class="media s03-space">
          <img class="s03-img" src="${fenerUrl}" alt="Gün batımında deniz feneri">
          <canvas aria-hidden="true"></canvas>
          ${WORDS.map((w) => `<span class="s03-tok" aria-hidden="true">${w}</span>`).join('')}
        </div>
      </div>
    </div>`;

  const chars = [...el.querySelectorAll('.s03-prompt > span')];
  const toks = [...el.querySelectorAll('.s03-tok')];
  const a = el.querySelector('.s03-a'), b = el.querySelector('.s03-b');
  const sub = el.querySelector('.s03-sub');
  const space = el.querySelector('.s03-space'), img = el.querySelector('.s03-img');
  const caret = el.querySelector('.s03-caret');

  if (ctx.reduced) { el.classList.add('is-static'); return; }

  const THREE = await ctx.loadThree();
  const fener = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = fenerUrl; });

  // ---- Hedef: fener görüntüsünden parlaklığa göre nokta örnekle ----
  const SW = 120, SH = 80;
  const sc = document.createElement('canvas'); sc.width = SW; sc.height = SH;
  const sx = sc.getContext('2d', { willReadFrequently: true });
  sx.drawImage(fener, 0, 0, SW, SH);
  const px = sx.getImageData(0, 0, SW, SH).data;

  const CAM_Z = 5, FOV = 42;
  const VH = 2 * CAM_Z * Math.tan((FOV / 2) * Math.PI / 180), VW = VH * 1.5; // z=0 düzlemi kutuyu tam kaplar
  const N = HAFIF() ? 2000 : 7200;
  const aRand = new Float32Array(N * 3), aClus = new Float32Array(N * 3), aImg = new Float32Array(N * 3);
  const aCol = new Float32Array(N * 3), aSeed = new Float32Array(N), aWord = new Float32Array(N);
  let s = 11; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const gauss = () => (rnd() + rnd() + rnd() - 1.5) / 1.5;
  for (let i = 0; i < N; i++) {
    aRand.set([(rnd() - 0.5) * 7, (rnd() - 0.5) * 4.6, (rnd() - 0.5) * 4], i * 3);
    const wi = i % 4; const [cx, cy, cz] = ANCH[wi];
    const r = 0.55 * Math.pow(rnd(), 0.6);
    aClus.set([cx + gauss() * r, cy + gauss() * r * 0.8, cz + gauss() * r], i * 3);
    aWord[i] = wi;
    // parlaklık ağırlıklı reddetmeli örnekleme
    let x, y, k, tries = 0;
    do { x = rnd() * SW | 0; y = rnd() * SH | 0; k = (y * SW + x) * 4; tries++; }
    while (tries < 40 && rnd() > 0.04 + 0.96 * (px[k] * 0.3 + px[k + 1] * 0.5 + px[k + 2] * 0.2) / 255);
    aImg.set([((x + rnd()) / SW - 0.5) * VW, -((y + rnd()) / SH - 0.5) * VH, 0], i * 3);
    aCol.set([px[k] / 255, px[k + 1] / 255, px[k + 2] / 255], i * 3);
    aSeed[i] = rnd();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(aRand, 3));
  geo.setAttribute('aClus', new THREE.BufferAttribute(aClus, 3));
  geo.setAttribute('aImg', new THREE.BufferAttribute(aImg, 3));
  geo.setAttribute('aCol', new THREE.BufferAttribute(aCol, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(aSeed, 1));
  geo.setAttribute('aWord', new THREE.BufferAttribute(aWord, 1));

  const U = {
    uTime: { value: 0 }, uWords: { value: 0 }, uClus: { value: 0 }, uImg: { value: 0 }, uFade: { value: 1 },
    uPx: { value: 1 }, uAccent: { value: new THREE.Color(tok('--accent')) },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      uniform float uTime, uWords, uClus, uImg, uPx; uniform vec3 uAccent;
      attribute vec3 aClus, aImg, aCol; attribute float aSeed, aWord;
      varying vec3 vCol; varying float vA;
      float sm(float x){ x = clamp(x,0.,1.); return x*x*(3.-2.*x); }
      void main(){
        float d = aSeed * .12;                         // hedefe yakın noktalar birlikte yerleşir
        float c = sm((uClus - d*.6) / (1. - d*.6 + 1e-4));
        float m = sm((uImg - d) / (1. - d + 1e-4));
        vec3 drift = vec3(sin(uTime*.35 + aSeed*40.), cos(uTime*.3 + aSeed*31.), sin(uTime*.25 + aSeed*17.)) * .12;
        vec3 p = mix(position + drift*2., aClus + drift*.6, c);
        // prompt yönü: kümeler sahne merkezine/öne çekilirken görüntü konumuna akar
        vec3 pull = mix(p, vec3(0.,0.,.8), sm(m*2.)*.12);
        p = mix(pull, aImg, m);
        vec4 mv = modelViewMatrix * vec4(p, 1.);
        gl_Position = projectionMatrix * mv;
        float act = step(aWord, uWords - .5) ; // kelimesi yazılmış kümeler parlar
        float sz = mix(3.2, 5.0 + act*2.0, c) * mix(1., .85, m);
        gl_PointSize = sz * uPx * (5. / -mv.z);
        vec3 acc = uAccent;
        vCol = mix(mix(acc*.55, acc, act*c), aCol*1.1, m);
        vA = mix(.35, .55 + act*.35, c);
        vA = mix(vA, .9, m);
      }`,
    fragmentShader: `
      uniform float uFade; varying vec3 vCol; varying float vA;
      void main(){
        vec2 q = gl_PointCoord - .5; float r = length(q);
        float a = smoothstep(.5, 0., r); a *= a;
        gl_FragColor = vec4(vCol, a * vA * uFade);
      }`,
  });
  const points = new THREE.Points(geo, mat);

  // Kelimeler arası anlam bağları (yakın anlamlar)
  const pairs = [[0, 1], [2, 3], [1, 3]];
  const lp = new Float32Array(pairs.length * 6);
  pairs.forEach(([i, j], k) => { lp.set(ANCH[i], k * 6); lp.set(ANCH[j], k * 6 + 3); });
  const lgeo = new THREE.BufferGeometry(); lgeo.setAttribute('position', new THREE.BufferAttribute(lp, 3));
  const lmat = new THREE.LineBasicMaterial({ color: new THREE.Color(tok('--accent')), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  const lines = new THREE.LineSegments(lgeo, lmat);

  const canvas = space.querySelector('canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'high-performance' });
  renderer.setClearColor(new THREE.Color(tok('--bg')), 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1.5, 0.1, 50);
  camera.position.z = CAM_Z;
  const group = new THREE.Group(); group.add(points, lines); scene.add(group);

  const resize = () => {
    const r = space.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    renderer.setPixelRatio(dpr); renderer.setSize(r.width, r.height, false);
    camera.aspect = r.width / r.height; camera.updateProjectionMatrix();
    U.uPx.value = dpr * Math.max(1, r.width / 700);
  };
  resize(); addEventListener('resize', resize);

  const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  const onPointer = (e) => { mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = -(e.clientY / innerHeight * 2 - 1); };
  if (window.__sunum?.fare === true) addEventListener('pointermove', onPointer, { passive: true });
  const st = { p: 0 };
  const v3 = new THREE.Vector3();
  let lastPh = -1, lastTyped = -1;
  gsap.set(b, { autoAlpha: 0, y: 28, filter: HAFIF() ? 'none' : 'blur(12px)' });

  const render = (time) => {
    const p = st.p;
    const typed = Math.round(ss(0.05, 0.22, p) * chars.length);   // daktilo
    const words = ss(0.05, 0.22, p) * 4 + (p > 0.22 ? 0.5 : 0);   // yazılan kelime sayısı
    const clus = ss(0.28, 0.42, p);                               // anlam haritası
    const im = ss(0.60, 0.72, p);                                 // fener görüntüsüne dizilme
    const reveal = ss(0.76, 0.88, p);                             // fotoğraf noktalarla örtüşerek belirir

    if (typed !== lastTyped) {
      lastTyped = typed;
      chars.forEach((c, i) => { c.style.opacity = i < typed ? 1 : 0; });
      caret.style.opacity = typed < chars.length || p < 0.28 ? 1 : 0;
    }
    sub.style.opacity = ss(0.34, 0.44, p);
    sub.style.transform = `translateY(${(1 - ss(0.34, 0.44, p)) * 16}px)`;

    U.uTime.value = time * 0.001;
    U.uWords.value = words; U.uClus.value = clus; U.uImg.value = im;
    U.uFade.value = 1 - 0.85 * reveal;
    lmat.opacity = 0.5 * ss(0.34, 0.44, p) * (1 - ss(0.58, 0.66, p));
    // haritada yavaş dönüş; prompt çekince düzlem kameraya döner
    const settle = 1 - ss(0.58, 0.76, p);
    mouse.sx += (mouse.x - mouse.sx) * 0.06; mouse.sy += (mouse.y - mouse.sy) * 0.06;
    group.rotation.y = settle * (-0.7 + p * 2.6 + Math.sin(time * 0.00012) * 0.2 + mouse.sx * 0.25);
    group.rotation.x = settle * (0.18 - p * 0.3 + mouse.sy * 0.15);
    // kamera: uzaktan haritanın içine dalış, sonra fener düzlemine oturur
    const dive = ss(0.22, 0.44, p) * settle;
    camera.position.set(mouse.sx * 0.3 * settle, mouse.sy * 0.2 * settle, CAM_Z + 2.2 * (1 - ss(0, 0.28, p)) * settle - 1.6 * dive);
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);

    img.style.opacity = reveal;
    img.style.filter = HAFIF() ? 'none' : `blur(${(1 - reveal) * 8}px)`;
    space.style.setProperty('--glow', (0.3 + 0.7 * Math.max(clus * (1 - im), reveal)).toFixed(3));

    // Kelime etiketleri küme merkezlerine yapışır
    const rect = space.getBoundingClientRect();
    group.updateMatrixWorld();
    toks.forEach((t, i) => {
      v3.set(...ANCH[i]).applyMatrix4(group.matrixWorld).project(camera);
      const on = clamp(words - i) * (1 - ss(0.58, 0.66, p));
      t.style.transform = `translate(-50%,-50%) translate(${(v3.x * 0.5 + 0.5) * rect.width}px, ${(-v3.y * 0.5 + 0.5) * rect.height}px) scale(${0.85 + 0.15 * on})`;
      t.style.opacity = on;
      t.style.filter = HAFIF() ? 'none' : `blur(${(1 - on) * 8}px)`;
    });

    const ph = p > 0.52 ? 1 : 0;
    if (ph !== lastPh) {
      lastPh = ph;
      gsap.to(ph ? a : b, { autoAlpha: 0, y: ph ? -28 : 28, filter: HAFIF() ? 'none' : 'blur(12px)', duration: 0.55, ease: 'power2.out', overwrite: true });
      gsap.to(ph ? b : a, { autoAlpha: 1, y: 0, filter: HAFIF() ? 'none' : 'blur(0px)', duration: 0.8, ease: 'power3.out', overwrite: true });
    }
  };

  let raf = 0, disposed = false;
  const loop = (t) => { raf = requestAnimationFrame(loop); render(t); };
  const observer = new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !raf) raf = requestAnimationFrame(loop);
    else if (!e.isIntersecting && raf) { cancelAnimationFrame(raf); raf = 0; }
  }, { rootMargin: '10% 0px' });
  observer.observe(el);
  render(0);

  const tween = gsap.to(st, {
    p: 1, ease: 'none',
    scrollTrigger: { trigger: el, start: 'top top', end: '+=800%', pin: true, scrub: 1, invalidateOnRefresh: true },
  });
  const cleanup = () => {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(raf); raf = 0;
    observer.disconnect();
    removeEventListener('resize', resize);
    removeEventListener('pointermove', onPointer);
    removeEventListener('pagehide', cleanup);
    tween.kill();
    gsap.killTweensOf([a, b]);
    geo.dispose(); mat.dispose(); lgeo.dispose(); lmat.dispose(); renderer.dispose();
  };
  addEventListener('pagehide', cleanup, { once: true });
}
