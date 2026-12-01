- 2026-12-01 19:05 (TR) — claude/iskelet kurucu — ilk sürüm: 15 sahne, metinler PPT (30 slayt, Rev6) slayt metninden birebir çekildi (python-pptx), medya site/assets'e dönüştürüldü.

# SPEC — Yapay zekâ ile görsel ve video üretimi (site)

## 0. Kurallar (herkes için)
- **Metin:** ekranda yalnız aşağıdaki başlık + 1-2 kısa ifade. Birebir kopyala, uydurma yok (A6/2). Konuşma metni, YUSUF:/SALİH: etiketi sitede YOK.
- **Palet:** yalnız `css/tokens.css` değişkenleri (`--bg #0A0F1C`, `--bg-2 #121A2E`, `--text #E6EDF7`, `--muted #8A97AD`, `--accent #7CC4FF`). Turuncu/altın YASAK.
- **Görsel oranı korunur:** `object-fit: contain` (ya da bilinçli `cover` + oran bozulmadan kırpma). Esnetme yok.
- **Ekran:** 1366x768 ve 1920x1080'de taşma yok, yatay kaydırma yok. Metinler `clamp()` tokenlarıyla.
- **prefers-reduced-motion:** `ctx.reduced` true ise pin/scrub yok ya da kısa; içerik statik ama tam görünür.
- **Performans:** sonsuz CSS animasyonu yok (A6/3); `filter: blur` canlı animasyon edilmez; aynı anda 1 video (`ctx.video`); DPR ≤ 1.5; Three.js yalnız görünürken render.
- **Dosya sahipliği:** işçi yalnız kendi `js/scenes/sNN.js` + `js/scenes/sNN.css` dosyalarına yazar. `index.html`, `js/main.js`, `js/lib/*`, `css/*`, `assets/`, `SPEC.md` şefin. İhtiyaç → şefe not.
- **Sahne sözleşmesi:** `export default async function init(el, ctx)`; `ctx = { gsap, ScrollTrigger, SplitText, lenis, reduced, video, sequence, loadCSS, loadThree, asset }`. CSS: `await ctx.loadCSS('./scenes/sNN.css')`. Medya: `ctx.asset('img/x.webp')`.
- **Tek sahne testi:** `http://localhost:PORT/?sahne=s06` (diğerleri gizlenir). `?lenis=0` yumuşak kaydırmayı kapatır.
- **Portlar:** anlatım 8841, video 8842, tipografi 8843 (A6/6), ana 8840.
- Pin uzunlukları ölçülü: toplam sayfa ~6:40 konuşma + ~85 sn video; sahne başı `end: '+=100%'..'+=250%'` (A6/8).

## 1. Ortak altyapı (şef, hazır)
- `js/lib/video.js`: `create({src, poster, sound, loop})`, `watch(v)` (görünürlük ≥%50 → oyna, çıkınca dur), `play/pause`, tek video kuralı. "Başla" tıklaması `unlockAudio()` çağırır → `sound:true` videolar sesli. Sağ altta "Ses açık/kapalı" düğmesi.
- `js/lib/sequence.js`: `create({canvas, urls, trigger, fit, start, end, pin, scrub, crossfade, onFrame})`, `framesFrom(base, n)`.
- Referans his: apple.com/airpods-pro (canvas kare dizisi, pin'li dev tipografi), linear.app (ince glow kenar, radyal ışık), lusion.co (koyu zemin + ışıma geçişleri), igloo.inc (buz mavisi soğuk palet).

## 2. Sahneler

| # | Slayt | İşçi | Dal |
|---|---|---|---|
| S0 | 1 | tipografi | tipografi |
| S1 | 2-3 | tipografi | tipografi |
| S2 | 4-5 | anlatım | anlatim |
| S3 | 6-7 | anlatım | anlatim |
| S4 | 8 | anlatım | anlatim |
| S5 | 9 | anlatım | anlatim |
| S6 | 10-12 | video | video |
| S7 | 13-14 | tipografi | tipografi |
| S8 | 15-18 | tipografi | tipografi |
| S9 | 19-20 | tipografi | tipografi |
| S10 | 21-23 | video | video |
| S11 | 24-25 | video | video |
| S12 | 26-27 | tipografi | tipografi |
| S13 | 28-29 | video | video |
| S14 | 30 | tipografi | tipografi |

### S0 — Kapak (slayt 1) · tipografi
- Başlık: **Yapay zekâ ile görsel ve video üretimi**
- Alt satır: **Yusuf Gürsoy · Salih Emir Parlak   ·   4 Aralık 2026**
- Animasyon: SplitText harf maskesi açılış, başlık buz glow, isimler fade. Arkada bulanık/karartılmış görsel, yavaş parallax.
- Medya: `assets/img/giris-buzul-kutuphane.webp` (1536x1024, cover + scrim)

### S1 — Giriş (slayt 2-3) · tipografi
- 2 — üst etiket **01 · MERAK** · başlık **Hiçbiri kamerayla çekilmedi** · ifadeler **Ne fotoğrafçı, ne ressam** / **Sadece birkaç kelime**
- 3 — üst etiket **01 · MERAK** · başlık **Günler değil, saniyeler** · ifadeler **Artık video da var** / **Cümleden resme**
- Animasyon: 3 görsel ızgarası parallax (farklı hızlar); sonra pin, "Günler değil, saniyeler" büyük tipografi (gün→saniye sayaç hissi, rakam uydurma yok).
- Medya: `img/giris-balikci.webp` (1536x1024), `img/giris-buzul-kutuphane.webp` (1536x1024), `img/kampus-2080.webp` (1672x941)

### S2 — Gürültü (slayt 4-5) · anlatım
- 4 — **02 · ARKA PLAN** · **Önce gürültü** · **Buğulu ayna gibi** / **Karlı ekrandan başlar**
- 5 — **02 · ARKA PLAN** · **Adım adım silmek** · **Leke → şekil → detay** / **Milyonlarca resimden öğrendi**
- Animasyon: pin'li canvas kare dizisi, scroll-scrub `crossfade:true`; gürültü → leke → şekil → fener. Adım sayacı (prototip s02 fikri) yalnız ilerleme göstergesi olarak, sayı etiketi uydurmadan.
- Medya: `assets/seq/gurultu/01..05.webp` (01-04 = e2-gurultu, 05 = fener; 1280px, 3:2). `ctx.sequence.framesFrom(ctx.asset('seq/gurultu'), 5)`
- Not: Rev6 konuşmada "buğulu ayna" çıktı (karlı ekran oldu) ama PPT slayt 4 hâlâ "Buğulu ayna gibi" diyor. PPT'ye sadık kalındı → açık soru, Yusuf'a sorulacak.

### S3 — Prompt / anlam haritası (slayt 6-7) · anlatım
- 6 — **02 · ARKA PLAN** · **Yön veren: prompt** · **“Gün batımı, deniz feneri”** / **Cümle → sayılar → anlam haritası**
- 7 — **02 · ARKA PLAN** · **Neresi fazlalık?** · **Turuncu gökyüzü, dikey bir leke** / **Sonra fener, en son dalgalar**
- Animasyon: prompt daktilo ile yazılır, kelimeler token kutularına ayrılır → anlam haritası (prototip `prototip/scenes/s03.js` Three.js fikri, `ctx.loadThree()`); 7'de maske silme (gürültü katmanı fırça gibi silinip fener ortaya çıkar). ("Turuncu" metindeki kelimedir, UI rengi değil.)
- Medya: `seq/gurultu/03.webp`, `04.webp`, `img/fener.webp`

### S4 — İki farklı soru (slayt 8) · anlatım
- **02 · ARKA PLAN** · **İki farklı soru** · **ChatGPT: “Sıradaki kelime?”** / **Görsel model: “Altında ne var?”**
- Animasyon: iki glow kart yan yana, scroll'la sırayla parlar; sağ kartın arkasında fener görseli belirir.
- Medya: `img/fener.webp`

### S5 — Video nasıl üretiliyor (slayt 9) · anlatım
- **02 · ARKA PLAN** · **Video nasıl üretiliyor?** · **Aynı gürültü, bütün kareler birlikte** / **Her kare bir öncekine uymalı**
- Animasyon: flipbook (prototip s04 fikri) — tutarlı dizi ile tutarsız dizi yan yana, scroll-scrub; kareler birlikte netleşir.
- Medya: `img/gurultuden-kareye.webp` (1920x1080), `seq/tutarli/01..10.webp`, `seq/tutarsiz/01..10.webp` (960px)

### S6 — Spagetti 2023 (slayt 10-12) · video
- 10 — **03 · 2023** · **Mart 2023: Will Smith spagetti yiyor** (+ video)
- 11 — **03 · 2023** · **Meme’den teste** · **Yüz eriyor, çatal kayboluyor** / **Yeni modellerin spagetti testi**
- 12 — **03 · 2023** · **Sadece üç yıl önce** · **Önce bir itiraf…**
- Animasyon: pin'li video çerçevesi küçükten büyür, görününce sesli oynar (~10 sn); sonra "Meme’den teste" text reveal; "Sadece üç yıl önce" dev tipografi.
- Medya: `video/spagetti-2023.mp4` (720x720, 10 sn, sound:true), poster `img/poster-2023.webp`; 11-12 arka plan `img/hero-spagetti.webp`

### S7 — Hatalar (slayt 13-14) · tipografi
- 13 — **04 · HATALAR** · **Altı parmak** · **Kural bilmiyor** / **Gördüğünü taklit ediyor**
- 14 — **04 · HATALAR** · **“KAHVE” → “KAHEV”** · **Azaldı ama bitmedi** / **Şüphelenince önce ellere bak**
- Animasyon: el görseli pin; ~2 sn duraklama payı sonra SVG dikey elips halka DrawSVG ile çizilir (#7CC4FF, 5 dik parmağı çevreler — PPT kontrolcü notu); KAHVE → KAHEV harf kayması (son iki harf yer değiştirir).
- Medya: `img/el-alti-parmak.webp` (1470x980), `img/bozuk-yazi.webp` (1672x941), `img/fizik-hatasi.webp` (1536x1024)

### S8 — Araçlar (slayt 15-18) · tipografi
- 15 — **05 · ARAÇLAR** · **Bugün kim ne kullanıyor?** · grup **GÖRSEL**: **OpenAI**, **Nano Banana (Google)**, **Midjourney** · grup **VİDEO**: **Gemini Omni (Google)**, **Kling**, **Seedance** · alt not **Sıralama her ay değişiyor**. Logo yok, tipografik isim kartları; "(Google)" soluk.
- 16 — **05 · ARAÇLAR** · **Fark, prompt’u yazanda** · **Ne, nerede, hangi ışık, hangi açı** / **“Yağmurlu İstanbul, gece, neon…”**
- 17 — **05 · ARAÇLAR** · **İki kelime = sıradan sonuç** · **Boşlukları model dolduruyor** · görsel altları: **“yağmurlu sokak”** / **“yağmurlu bir İstanbul sokağı, gece, neon ışıklar, alçak açı, sinematik”**
- 18 — **05 · ARAÇLAR** · **Yarısı makine, / yarısı ne istediğin** (iki satır, büyük tipografi)
- Animasyon: isim kartları sırayla glow; 17'de kısa vs detaylı prompt sürgü karşılaştırma (iki görsel yan yana ya da sürgü); 18 pin'li dev tipografi.
- Medya: `img/tasarimci-prompt.webp` (1536x1024), `img/p1-kisa-prompt.webp` (1536x864), `img/p2-detayli-prompt.webp` (1672x941)

### S9 — Etik (slayt 19-20) · tipografi
- 19 — **06 · SINIRLAR** · **Deepfake** · görsel altları **Sahte yatırım reklamları** / **Will Smith — izinsiz yüz**
- 20 — **06 · SINIRLAR** · **Önce sorgula** · **Görünmez filigran** / **Yasalar geride kalıyor** · Papa etiketi: **Yapay zekâ ile üretildi** / **Midjourney, Mart 2023** / **Görsel: Wikimedia Commons**
- Animasyon: "Gerçek mi AI mı?" his için kartlar çevrilir (arka yüzde yalnız yukarıdaki etiketler); Papa görseli kırpmasız (dikey 1080x1323) + saygılı yarı saydam etiket; filigran ızgarası belirir.
- Medya: `img/deepfake-kavram.webp` (1672x941), `img/donmus-kare-willsmith.webp` (720x720), `img/papa-mont.webp` (1080x1323), `img/filigran.webp`

### S10 — Üç yılda ne değişti (slayt 21-23) · video
- 21 — **07 · BUGÜN** · **Üç yılda ne değişti?** (+ yan yana video)
- 22 — **07 · BUGÜN** · **2023**
- 23 — **07 · BUGÜN** · **2026** · **Yüz erimiyor** / **Spagetti gerçekten yeniyor**
- Animasyon: yan yana video (görününce oynar, ~10 sn); sonra 2023 karesi → 2026 karesi scroll'la soldan wipe perde (clip-path, scrub).
- Medya: `video/spagetti-yanyana.mp4` (1920x692, sound:true), poster `img/poster-yanyana.webp`; `img/kare-2023.webp`, `img/kare-2026.webp` (1280x720); döngü için `video/spagetti-2026.mp4` (1280x720, sessiz loop, opsiyonel)

### S11 — Higgsfield (slayt 24-25) · video
- 24-25 — **07 · HIGGSFIELD** · **Tek model değil: modeller + sinema araçları**
- Animasyon: küçük poster çerçevesi scroll'la tam genişliğe büyür (PPT'deki Morph), büyüyünce video sesli oynar (~30 sn). 2.39:1 şerit, contain, üst/alt boşluk zemin rengi.
- Medya: `video/hell-grind.mp4` (1920x804, sound:true), poster `img/poster-hell.webp` ya da `img/higgsfield-kare.webp`

### S12 — Gelecek (slayt 26-27) · tipografi
- 26 — **07 · GELECEK** · **Bu iş nereye gidecek?** · **Kamera, oyuncu, set yok** / **Fikri olan, filmini çeker**
- 27 — **07 · GELECEK** · **Biz de denedik** · **Kamera yok, pahalı bilgisayar yok** / **Birkaç fotoğraf, bir fikir**
- Animasyon: gelecek-arka parallax (cover + soldan karartma gradyanı, metin solda); "Biz de denedik" geçişinde kampüs görseli belirir.
- Medya: `img/gelecek-arka.webp` (2560x1072 → 1920x804), `img/kampus-2080.webp`

### S13 — Hamam böceği (slayt 28-29) · video
- 28 — **08 · KAPANIŞ** · **Kampüste tek kare çekmedik** (+ video)
- 29 — dev **10** + **dakika**
- Animasyon: tam ekran video (sesli, ~35 sn), bitince/ilerleyince dev "10" sayaç 0→10 + "dakika" fade.
- Medya: `video/hamam-bocegi.mp4` (1280x720, sound:true), poster `img/poster-hamam.webp`

### S14 — Kapanış (slayt 30) · tipografi
- Başlık **Dinlediğiniz için teşekkürler** · **Yusuf Gürsoy · Salih Emir Parlak**
- Animasyon: yavaş glow söner; arka plan kampüs görseli karartmalı.
- Medya: `img/kampus-2080.webp`

## 3. Medya envanteri (`site/assets/`, git'te commit'li — worktree'lerde de var)
- `img/` 24 WebP (≤1920 px, q80) — kaynaklar: `gorseller/`, `calisma/medya/uretilen/`, `calisma/medya/video-uretim/`, `sunum/uretim/varliklar/`, slayt 22-24 kareleri PPT'den. Orijinallere dokunulmadı.
- `seq/gurultu/01-05`, `seq/tutarli/01-10`, `seq/tutarsiz/01-10` WebP.
- `video/` 5 MP4 (H.264 high, CRF 24, AAC 128k, faststart; toplam ~21 MB).

## 4. Akış
İşçiler kendi worktree'sinde (`../site-wt/<dal>`) çalışır → şef sırayla `git merge --no-ff anlatim|video|tipografi` → temiz bağlamlı kontrolcü gerçek tekerlekle tam tur (A6/7), 1366x768 + 1920x1080.
