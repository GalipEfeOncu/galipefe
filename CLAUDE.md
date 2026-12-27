# galipefe portfolyosu — Claude Code rehberi

Bu dosya her oturumda otomatik yüklenir ve repository genelinde geçerlidir. Değişiklik yapmadan önce ilgili kaynak dosyayı ve görev tarifini okuyun; doküman ile kod çelişirse çalışan kodu esas alın ve aynı değişiklikte dokümanı güncelleyin.

## Proje özeti

- React 19 + Vite 7 ile geliştirilmiş iki dilli (TR/EN) kişisel portfolyo; public sayfalar build sırasında statik render edilir ve React ile hydrate edilir.
- Router: `BrowserRouter`; yollar `/`, `/projects`, `/projects/:id`, `/contact`, indeks dışı `/typing-test` ve gizli yönetim yolu `/admin`.
- Stil: vanilla CSS; asıl stil kaynağı `src/styles/design-system.css`.
- Proje verisinin tek kaynağı Firestore `projects` koleksiyonudur; public kayıtlar `scripts/prerender.mjs` ile üretim HTML'i ve sitemap'e yazılır.
- Yayın: Vercel; public HTML rotaları `cleanUrls`, `trailingSlash` ve statik dosya eşleşmesiyle, bilinmeyen yollar `404.html` ile sunulur.

## Başlangıç ve doğrulama

```bash
npm ci
npm run dev
npm run lint
npm test
npm run build
npm run preview
```

- Node 24 gerekir (`package.json` > `engines`). Ortam değişkeni adları `.env.example` içindedir.
- `npm test`, `tests/` altındaki Node testlerini çalıştırır (`tests/rules/` hariç); `npm run build` testleri de içerir, lint'i içermez. Kod değişikliklerinde en az `npm run lint` ve `npm run build` çalıştırın.
- `npm run build`, `.env` doluysa canlı Firestore'dan yalnızca okuma yapar. Bileşen ve sayfa davranışını kapsayan otomatik test yoktur; bunları tarayıcıda kontrol edin.
- `firestore.rules` değişirse `npm run test:rules` gerekir; Java 25 ve emulator ister, yerelde yoksa CI'daki "Firestore rules" işine bakın.
- `.github/workflows/ci.yml` her PR'da ve `main` push'unda lint, test, build ve kural testlerini; `audit.yml` haftalık paket denetimini çalıştırır.
- Tarayıcı önizlemesi için `.claude/launch.json` içindeki `dev` (5173) ve `preview` (4173, önce build gerekir) tanımlarını kullanın.
- UI değişikliklerinde ilgili rotayı hem TR hem EN, mümkünse dar ve geniş ekranlarda kontrol edin.
- `dist/`, `node_modules/` ve `.env*` dosyalarını commit etmeyin; `.env` değerlerini çıktıya yazdırmayın.

## Dosya haritası

| Alan | Kaynak |
|---|---|
| Uygulama rotaları, tema | `src/App.jsx` |
| Dil seçimi ve `t()` | `src/context/LanguageContext.jsx` |
| Bütün statik çeviriler | `src/data/translations.js` |
| Public katalog (SDK'sız REST), kalıcı proje URL'leri ve statik üretim | `src/services/publicProjectService.js`, `src/utils/firestoreRest.js`, `src/utils/projectSlug.js`, `scripts/prerender*.mjs` |
| İletişim, sosyal ağlar, yetenekler | `src/data/profile.js` |
| Yalnızca `/admin` için Firebase SDK ve yazma işlemleri | `src/config/firebase.js`, `src/services/projectService.js` |
| Sunucu uçları (CSP raporu, site yenileme) | `api/` |
| Yönetim ekranı | `src/components/Admin.jsx` |
| Proje ekran görüntüleri | `src/data/screenshots.js`, `public/assets/screenshots/`, `src/components/ProjectGallery.jsx` |
| Tasarım sistemi, yazı tipleri | `src/styles/design-system.css`, `src/assets/fonts/` |
| İkon seti | `src/components/Icon.jsx` |
| Proje filtreleri (adres çubuğu), karttan detaya geçiş | `src/utils/projectFilters.js`, `src/components/ProjectLink.jsx`, `src/utils/viewTransition.js` |
| Sayfa SEO meta verileri | `src/hooks/useSEO.js`, `index.html` |
| Testler | `tests/` |
| Statik varlıklar | `public/` |
| Ayrıntılı teknik referans | `docs/ARCHITECTURE.md` |

## Değişiklik kuralları

- Kullanıcıya görünen yeni metinleri `t('...')` ile verin ve aynı anahtarı `translations.en` ile `translations.tr` altında ekleyin.
- Proje durumları yalnızca `Live`, `Completed`, `Work in Progress` veya `Discontinued` olabilir. Liste `src/utils/projectStatus.js` ve `firestore.rules` içinde aynı kalmalı; kural değişikliği Firebase'de ayrıca yayınlanmalıdır.
- Firestore `docId` public detay URL'lerinin kalıcı kimliğidir; yoksa benzersiz proje `id` yedek olarak kullanılır. `translationKey` de benzersiz kalmalıdır; çeviri dosyasında karşılığı yoktur.
- Public varlık yollarını `import.meta.env.BASE_URL` üzerinden kurun. Yeni görseller için WebP ve yaklaşık 16:9 oranını tercih edin.
- Yeni renk/boşluk değerleri üretmeden önce mevcut CSS token ve sınıflarını kullanın. CSS-in-JS, Tailwind veya UI kütüphanesi eklemeyin. İkon için metin karakteri (`→`, `☰`) yerine `Icon` bileşenini kullanın.
- `BrowserRouter` ve Vite `base: '/'` birlikteliğini koruyun; public route HTML'i, admin/typing-test shell'leri, clean URL'ler ve gerçek 404 davranışı `vercel.json` ile `scripts/prerender.mjs` arasında tutarlı olmalıdır. Bilinmeyen rotalara SPA catch-all rewrite eklemeyin.
- CSP zorunludur: satır içi script eklemeyin; yeni bir dış kaynak gerekiyorsa `vercel.json` politikasını ve `tests/security-config.test.mjs` testini birlikte güncelleyin.
- Yeni bağımlılık ancak mevcut araçlarla makul biçimde çözülemeyen bir ihtiyaç varsa eklenebilir; eklenirse lockfile da güncellenmelidir.
- Yeni doküman dosyalarını İngilizce adlandırın (`add-project.md` gibi).
- Dokümanlarda ortam değişkenlerinden yalnızca `VITE_` önekli istemci değişkenlerinin adlarını yazın.

## Göreve göre okuma

Yalnızca yapılacak işle ilgili rehberi okuyun:

- Proje veya ekran görüntüsü ekleme/düzenleme: `docs/add-project.md`
- Çeviri anahtarı ekleme/düzenleme: `docs/add-translation.md`
- İletişim, sosyal bağlantı veya yetenek: `docs/add-skill.md`
- Biyografi, yaş, ilgi alanı veya profil resmi: `docs/update-bio.md`
- Firebase ve `/admin`: `docs/firebase-admin.md`
- Yeni rota, veri akışı, SEO veya stil mimarisi: `docs/ARCHITECTURE.md`

## Yapılacaklar listesi

Fikirler ve düzeltilmesi gerekenler [`docs/todo.md`](docs/todo.md) dosyasında tutulur.

- Kullanıcı bir işi sonraya bıraktığında ("planlara ekle", "şimdi yapma") maddeyi oraya yazın, işe başlamayın. Kendi fark ettiğiniz sorunu önce kullanıcıya söyleyin, isterse ekleyin.
- Fikirleri "Fikirler", hataları "Düzeltilecekler" başlığına yazın: kısa ad, eklendiği tarih, ne istendiği ve nedeni.
- Listedeki bir işe kullanıcı istemeden başlamayın.
- İş bitince maddeyi işi tamamlayan commit'te silin; "yapıldı" diye işaretleyip bırakmayın, geçmişi git tutar.
- Repo herkese açık olduğu için gizli bilgi veya henüz kapatılmamış güvenlik açığı ayrıntısı yazmayın.

## Tamamlanma ölçütü

1. Çeviri, tema, responsive görünüm, Firestore'dan üretilecek statik HTML ve runtime katalog yenilemesi gibi etkilenen yollar kontrol edilmiştir.
2. Mimari, komut, veri şeması veya çalışma akışı değiştiyse ilgili doküman da güncellenmiştir.

## Kod incelemesi ölçütleri

- Ham çeviri yollarının UI'a sızmasını, eksik locale eşlerini ve kullanıcıya görünen hardcoded metinleri hata sayın.
- Proje durum enum'u, `translationKey` benzersizliği, benzersiz kimlikler, Firestore yayın filtresi, build-time HTML/sitemap ve runtime katalog yenilemesindeki regresyonları önceliklendirin.
- Klavye erişimi, focus yönetimi, `aria-*`, dış linklerde `rel="noopener noreferrer"` ve görsel `alt` metinlerini kontrol edin.
- Sır sızıntısı, korumasız yönetim akışı veya üretim verisini yanlışlıkla değiştiren işlemleri yüksek önemle raporlayın.
