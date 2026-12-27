# Mimari

Bu belge uygulamanın güncel teknik haritasıdır. Günlük kurallar için önce kökteki [`CLAUDE.md`](../CLAUDE.md) dosyasını okuyun.

## Çalışma zamanı

```text
npm run build
├─ npm test
├─ vite build
└─ scripts/prerender.mjs
   ├─ Firestore'dan public projects kayıtlarını okur
   ├─ test edilmiş rota manifestini oluşturur
   ├─ StaticRouter + React ile HTML üretir
   └─ route HTML'i + dinamik sitemap.xml yazar

src/main.jsx → hydrateRoot (prerender HTML varsa) / createRoot (geliştirme kabuğuysa)
└─ BrowserRouter → LanguageProvider → App
   ├─ / ve /tr                 → About
   ├─ /projects ve /tr/projects → Projects
   ├─ /projects/:slug ve /tr/projects/:slug → ProjectDetail (slug, değişmez Firestore docId'sidir)
   ├─ /contact ve /tr/contact → Contact
   ├─ /typing-test ve /tr/typing-test → TypingTest (noindex)
   ├─ /admin ve /tr/admin → Admin (noindex)
   └─ *                 → NotFound (Vercel 404.html)
```

`About`, `Projects`, `ProjectDetail`, `Contact`, `TypingTest`, `Admin` ve `NotFound` lazy-load edilir; `Modal` yalnızca `/admin` önizlemesidir. Production'da public rotaların iki dildeki ilk HTML'i build sırasında üretilir; `main.jsx` URL diline göre bu içeriği hydrate eder. Route geçişlerinde çevrilmiş yükleme göstergesi gösterilir. Sayfa dosyası indirilemezse (ör. yeni deployment eski dosyaları sildiyse) `src/utils/lazyPage.js` adresi bir kez yeniler; dosya yine gelmezse `PageErrorBoundary`, başlık ve menüyü koruyup yenileme düğmesi gösterir. `App` tema ve scroll-to-top görünürlüğünü yönetir. Dil URL tarafından belirlenir: mevcut kök yollar İngilizce, `/tr` altındaki eşleri Türkçedir.

## Global ve yerel state

| State | Sahibi | Kalıcılık / amaç |
|---|---|---|
| `lang` | `LanguageContext` | URL yolu; `/tr` öneki Türkçe, diğer yollar İngilizce |
| `theme` | `App` | `localStorage.site_theme`; `dark` veya `light` |
| `showScrollTop` | `App` | Scroll konumuna göre yardımcı düğme |
| sayfa başına scroll konumu | `ScrollManager` (`App.jsx`) + `src/utils/scrollMemory.js` | Bellekte, yol + sorgu başına; geri/ileri ve menü bağlantısıyla dönüşte geri yüklenir. Karttan açılan proje detayı baştan başlar, `#hash` bağlantısı hedefine gider, filtre değişimi (`replace`) konumu oynatmaz. Yeniden yüklemede konumu tarayıcı geri getirir |
| kategori, durum, sıralama | `Projects` | Adres çubuğu (`?category=…&status=…&sort=…`); geri dönünce korunur, statik HTML filtresizdir ve filtre hydration'dan sonra uygulanır |
| `projectList`, `loading` | `Projects` | Firestore'dan gelen proje listesi |
| auth/form/project state | `Admin` + `admin/useProjectDraft` | Firebase Authentication, yayın editörü ve localStorage kurtarma taslağı |

Redux veya başka bir global state kütüphanesi yoktur.

## Proje verisi

```text
Projects
    │
    └─ Firestore `projects` (`published == true`, `archived == false`, `order` artan)
           ├─ npm run build: public HTML, detail route'ları ve sitemap üretir
           ├─ Tarayıcı: son başarılı yanıt localStorage önbelleğinden anında gösterilebilir
           └─ Runtime yapılandırma yok/istek başarısızsa açık hata ve yeniden deneme gösterilir
```

- Public sayfalar (`Projects`, `ProjectDetail`) Firebase SDK'sını yüklemez; `src/services/publicProjectService.js` Firestore REST API'sini `fetch` ile okur. İstek 10 saniyede iptal edilir; bağlantı hatası veya timeout'ta bir kez yinelenir. `src/services/projectService.js` ve `src/config/firebase.js` yalnızca `/admin` içindir; public bileşenlerden import etmeyin.
- REST sorgusu, alan listesi ve belge çözümü `src/utils/firestoreRest.js` içindedir. Yeni bir public proje alanı oradaki `PROJECT_FIELDS` listesine eklenmezse sayfaya ulaşmaz.
- Kapak görselleri büyük data URL olabildiği için liste sorgusu `image` alanını istemez. `src/utils/projectImages.js`, `docId` ve `updatedAt` aynıysa prerender verisindeki veya localStorage önbelleğindeki (`galipefe_projects_cache_v2`) kapağı yeniden kullanır; yalnızca yeni/değişen kapaklar belge bazında indirilir. `imageUpdatedAt`, eldeki kapağın hangi sürüme ait olduğunu tutar; indirme başarısızsa eski kapak ekranda kalır ve sonraki ziyarette yeniden denenir. `updatedAt` alanı olmayan kayıtların kapağı her katalog yüklemesinde yeniden indirilir.
- Önbellekteki kapak önceki deployment'ın silinmiş dosyasını gösteriyorsa görsel hatasında kapak Firestore'dan bir kez istenir.
- `ProjectDetail`, istek başarısızsa yeniden deneme düğmeli hata durumunu gösterir; "bulunamadı" durumu ve `noindex` yalnızca katalog başarıyla okunup proje bulunmadığında kullanılır.
- `Projects` ile `Modal`, proje metinlerini `src/utils/projectContent.js` üzerinden seçili dildeki Firestore alanlarından (`subtitleEn/Tr`, `descriptionEn/Tr`, `roleEn/Tr`, `outcomeEn/Tr`, `learningsEn/Tr`) çözer; eksik metin alanında önce ortak alan, sonra diğer locale kullanılır. Öğrenim listesi boşsa diğer dildeki liste gösterilir; ortak `learnings` yalnızca iki dil alanı da hiç yoksa kullanılır, böylece panelde boşaltılan liste geri gelmez.
- `scripts/prerender.mjs`, aynı public Firestore filtresini build-time REST API ile sorgular. Vercel'de Firebase env değerleri eksik veya public sorgu başarısızsa build hata verir; eksik katalogla deployment oluşturulmaz. Yerel ortamda Firebase erişilemiyorsa profil rotaları üretilebilir, fakat proje rotaları ve proje sitemap kayıtları atlanır.
- Build, data URL kapakları `scripts/prerender-images.mjs` ile `dist/assets/projects/<slug>-<hash>` dosyalarına bir kez yazar; HTML ve başlangıç verisi yalnızca bu adresi taşır. Hazır HTML'de satır içi script'le açılan gizli içerik varsa build hata verir.
- Proje detay yolu `src/utils/projectSlug.js` tarafından Firestore'un değişmez `docId` alanı üzerinden üretilir (`/projects/<docId>`); bu alan yoksa benzersiz proje `id` yedek kullanılır. Başlık veya çeviri anahtarı değişse de URL değişmez. Build, slug çakışmalarında yanlış içeriği yayımlamak yerine hata verir. Yeni proje ya da Firestore içerik değişikliği statik HTML'e/sitemap'e ancak sonraki deployment'ta yansır.
- Featured proje, hiçbir filtre veya sıralama seçili değilken ilk kayıttır; Firestore tarafında sıralamayı `order` alanı belirler.

Şema ve ekleme adımları için [`add-project.md`](./add-project.md) dosyasına bakın.

## i18n

- Locale kaynağı `src/data/translations.js`; desteklenen diller `en` ve `tr`.
- `t('a.b.c')`, seçili locale ağacında dot-path yürür. Anahtar yoksa development console'a uyarı yazar ve ham yolu döndürür.
- Yeni statik UI metinleri iki locale altında aynı yapıda bulunmalıdır.
- Dil seçicisi aynı sayfanın karşı dildeki adresine normal bağlantıyla gider; URL dili, kayıtlı tercih veya tarayıcı dili tarafından geçersiz kılınmaz. `<html lang>` ilk HTML'de doğru üretilir.
- `BrowserRouter` ve `StaticRouter` Türkçe public sayfalarda `/tr` basename kullanır; bileşenlerdeki mevcut `/projects` gibi `Link` hedefleri bu önekle otomatik çözülür.
- `about.bio1` ve `about.bio2` içindeki yalnızca `<strong>` parçaları `About.formatSafeHTML()` tarafından React elemanına çevrilir. Kullanıcı girdisini HTML gibi işlemeyin.

## Profil içeriği

`src/data/profile.js` üç named export içerir:

- `CONTACTS`: ana iletişim kartları. Görünen kanal adları `nameKey` ile çevrilir; kayıtlardaki `descKey` alanı mevcut Contact görünümünde render edilmez.
- `SOCIALS`: ikincil profil bağlantıları.
- `SKILLS`: About sayfasındaki teknoloji kategorileri. Kategori başlıkları `titleKey` ile çevrilir, teknoloji adları ortak kalır.

Bu veri statiktir; Firestore tarafından değiştirilmez.

## Sayfalar ve bileşenler

- `About`: hero, dinamik yaş, yetenekler ve ilgi alanları. Katalogdaki ilk proje hero'daki vitrin kartında, sonraki üçü Hakkımda bölümünün altındaki şeritte görünür; 900 px ve altında vitrin kartı gizlenir, ilk proje şeridin başına geçer (`HomeProjects.jsx`, `useHomeProjects.js`). Hangi projelerin çıkacağını yalnızca `/admin` sıralaması belirler. Build, kartların gösterdiği alanları `homeProjects` olarak sayfaya yazar (`src/utils/homeProjects.js`); katalog alınamazsa kartlar gizlenir veya eldeki veriyle kalır.
- `TypingTest`: Contact sayfasındaki Monkeytype easter egg bağlantısından açılan, süre seçilebilir yerel yazma testi; arama motorları için `noindex` olarak işaretlenir.
- `Projects`: Firestore verisi, önbellek, hata/yeniden deneme durumu, kategori/durum filtreleri, sıralama ve featured kart. Kartların tamamı detay sayfasına gider. 1000 px ve altında durum ile sıralama "Filtrele" düğmesinin arkasına alınır, featured kart tek sütuna iner ve yalnızca özü gösterir. Featured kart, proje rolü ve doğrulanabilir sonuç alanlarını case-study özeti olarak gösterebilir.
- `ProjectDetail`: proje ayrıntıları ve katalog sırasındaki önceki/sonraki proje. Build, komşu projelerin adres ve başlığını `neighbors` olarak sayfaya yazar (`src/utils/projectNeighbors.js`).
- `ProjectGallery`: ekran görüntüsü olan projelerde kapağın yerini alır; oklar, kaydırma ve klavyeyle gezilir, tıklanınca büyür. Kapakla açılır; kapak yoksa veya yüklenemezse yalnızca ekran görüntülerini gösterir. Her görseli 5 saniyede bir tek tur gösterip kapağa döner; imleç veya odak üzerindeyken bekler, ziyaretçi kendisi gezince ve hareket azaltma açıkken dönmez. Zamanlayıcı, aktif noktanın dolma animasyonudur; süre CSS'tedir (`galleryDwell`). Görsellerin listesi `src/data/screenshots.js` dosyasıdır.
- `ProjectLink`: proje kartlarındaki bağlantı. Tıklanan kapağı tarayıcının View Transitions özelliğiyle detay sayfasındaki yerine büyütür; destek yoksa, hareket azaltma açıksa veya sayfa kodu 400 ms içinde gelmezse normal gezinir. Tema değişimi de aynı yardımcıyı kullanır (`src/utils/viewTransition.js`): yeni tema, tema düğmesinden 550 ms'de büyüyen bir daireyle açılır (ilk açılıştaki takılma harekete denk gelmesin diye önce birkaç kare görünmez çizilir); bu sürede CSS geçişleri kapalıdır, destek yoksa veya hareket azaltma açıksa tema anında değişir.
- `Contact`: iletişim kartları, sosyal bağlantılar ve Formspree destekli form. Form kimliği şu anda bileşendeki `FORMSPREE_FORM_ID` sabitidir; sabit boş bırakılırsa form demo modunda gönderimi simüle eder.
- `Admin`: Firebase email/password girişi; taslak/yayın akışı, arşivleme, 700 KB sınırlandırılmış data URL kapak işleme, local recovery draft ve tek batch sıralama kaydı.

## SEO

- `scripts/prerender.mjs`, her public route için HTML içeriğini, benzersiz title/description/canonical/Open Graph/Twitter etiketlerini ve sayfa JSON-LD'sini build sırasında üretir. `/projects` katalog HTML'i ve proje detay metaverileri aynı yayınlanmış Firestore kayıtlarından gelir.
- İngilizce mevcut public URL'ler korunur; Türkçe karşılıklar `/tr`, `/tr/projects`, `/tr/projects/:slug` ve `/tr/contact` adreslerinde üretilir. Her sayfada kendine işaret eden canonical, `en`, `tr` ve İngilizce köke işaret eden `x-default` alternatifleri bulunur. Sitemap iki dildeki URL'leri ve karşılıklı dil bağlantılarını içerir.
- `index.html` ana sayfa için favicon, canonical, meta, Open Graph, Twitter ve `WebSite` + `ProfilePage` + `Person` JSON-LD varsayılanlarını içerir. Person entity `sameAs` profilleri ve `knowsAbout` alanlarıyla kişiyi portfolyo domainine bağlar. Prerender, kişinin açıklamasını, unvanını ve üniversite adını sayfanın diline göre `seo.aboutDesc`, `hero.role` ve `seo.university` anahtarlarından yazar.
- `src/hooks/useSEO.js` SPA içi gezinme, dil ve tema kullanımında sayfa başlığı/meta/canonical/sosyal alanları istemci tarafında eşitler; arama motorunun ilk yanıtı için bu hook tek başına yeterli sayılmaz, prerender çıktısı esas alınır.
- Sayfa açıklamaları `seo.*Desc` anahtarlarından gelir.
- Paylaşım görseli proje sayfalarında projenin kapağı, diğer sayfalarda 1200x630 `public/assets/images/og-default.jpg` dosyasıdır; ortak kural `src/hooks/shareImage.js` içindedir.
- `/admin`, `/typing-test` ve `/tr` altındaki eşleri, `noindex` meta + Vercel `X-Robots-Tag` ile dışarıda tutulur; canonical ve JSON-LD içermez, sitemap'e alınmaz.
- Firestore yayınlanmış proje detayları da dahil olmak üzere yalnızca canonical public sayfalar dinamik sitemap'te yer alır. Proje `lastmod` değeri sadece Firestore `updatedAt` alanı geçerli bir tarihse eklenir. `/projects` en yeni projenin tarihini alır; diğer statik rotalara uydurma tarih yazılmaz.
- Vercel clean URL ayarları `.html` dosyalarını uzantısız sunar; bilinmeyen yollar catch-all SPA rewrite yerine gerçek `404.html` üzerinden `noindex` ile döner.
- Ana domainin `robots.txt` dosyası genel crawler'lara izin verir ve canonical www sitemap'ini gösterir. Subdomain'ler ayrı robots/HTTP kapsamıdır; demo veya işletme subdomain'lerinde arama dışı kalma gereksinimi varsa her uygulamanın kendisi `noindex` header/meta vermelidir. `robots.txt` ile taramayı engellemek, `noindex` direktifinin okunmasını önleyebilir.
- Canonical public adres `https://www.galipefeoncu.com/` olarak kullanılmaktadır; domain değişirse `index.html`, `useSEO.js`, `public/robots.txt`, `public/sitemap.xml` ve prerender script'i birlikte kontrol edilmelidir.

## CSS ve görseller

- Bütün aktif stiller `src/styles/design-system.css` içindedir.
- `src/index.css` yalnızca boş/legacy import olarak durur; yeni stil eklemeyin.
- Yazı tipleri (Inter, Lora, JetBrains Mono) `src/assets/fonts/` altındadır ve siteden sunulur; dosyalar yalnızca Latin ve Türkçe harfleri içerir. Yedek yazı tipleri aynı ölçülere ayarlıdır, bu yüzden yükleme sırasında metin kaymaz.
- Tema tokenları `html[data-theme='light']` ve varsayılan koyu tema üzerinden çalışır.
- Kayıtlı veya sistem teması, React yüklenmeden önce `index.html` tarafından yüklenen `public/theme.js` ile uygulanır; bu açık/koyu tema parlamasını önler.
- Responsive kurallar aynı CSS dosyasındaki media query'lerdedir; ana kırılımlar 1000, 900 ve 768 px'tir. Bütün sayfalar `--page-width` (1200 px) genişliğini ve `--gutter` kenar boşluğunu paylaşır.
- Açık temada proje kapakları `--mat` zeminli bir çerçeveye oturur; kapakların çoğu koyu ekran görüntüsüdür. Çerçeve, kapağın `scale` ile küçülmesinden oluşur ve tema değişirken animasyonla açılıp kapanır.
- `prefers-reduced-motion: reduce` etkin olduğunda animasyon, transition ve smooth scroll süreleri etkisizleştirilir.
- About sayfası normal belge kaydırmasını kullanır; bölüm düğmeleri kullanıcı tercihine göre smooth/instant kaydırır.
- Statik görseller `public/assets/images/`, proje ekran görüntüleri `public/assets/screenshots/<slug>/` altında WebP tutulur ve `import.meta.env.BASE_URL` ile referanslanır.

## Firebase ve güvenlik sınırı

- İstemci config'i yalnızca `VITE_FIREBASE_*` env değişkenlerinden okunur.
- Firebase yapılandırması yoksa uygulama çalışmaya devam eder, ancak `/admin` yapılandırma uyarısı gösterir.
- `/admin` rotasının menü bağlantısı yoktur; gizli rota olmak yetkilendirme değildir. Gerçek koruma Firebase Authentication ve custom `admin: true` claim'i isteyen sürüm kontrollü Firestore Security Rules tarafında uygulanır. Public sorgular yalnızca yayınlanmış ve arşivlenmemiş projeleri döndürür.
- `firestore.rules`, proje belge alanlarının tür/uzunluk/enum sınırlarını doğrular. Yeni proje öncesi allocator mevcut kayıtlarla başlatılır; proje yaratma transaction'ı allocator'a tam bir yeni kimlik ekler ve projeyi birlikte yazar. Rules önceki ve sonraki allocator durumunu, benzersiz değerleri, allocator'daki son `docId`/kimlik bağlantısını ve ortak sunucu zamanını denetler; allocator tek başına güncellenemez. Public ve prerender katalogları bozuk liste elemanlarını metin dışıysa atar.
- CSP, `vercel.json` içindeki `Content-Security-Policy` başlığıyla zorunlu olarak uygulanır; izin listesinde olmayan kaynaklar ve satır içi script'ler tarayıcıda engellenir. Vercel önizleme araç çubuğu (`vercel.live`) da bu yüzden çalışmaz. `/api/csp-report` direktifleri doğrular, URL'lerin yalnız orijinini ve satır numarasını tutar, aynı raporu bir warm function instance içinde tekrar loglamaz ve farklı raporları instance başına 25 kayıtla sınırlar. Politika değişirse auth, Firestore, görsel, font, iletişim ve Analytics akışları tarayıcıda kontrol edilmelidir.
- Yönetim paneli yayın/arsiv/silme işleminin Firestore'a yazıldığını, statik sayfa ve sitemap'in ise bir sonraki Vercel deployment'ında güncelleneceğini açıkça bildirir.
- `.env` dosyaları ignore edilir. Gerçek değerleri dokümana, fixture'a veya commit'e eklemeyin.

Kurulum ayrıntıları: [`firebase-admin.md`](./firebase-admin.md).

## Build ve deployment

- Vite `base: '/'` ile build alır.
- `npm run build` önce `npm test` çalıştırır, ardından Vite varlıklarını oluşturur ve `scripts/prerender.mjs` route HTML'i ile Firestore tabanlı `sitemap.xml` yazar. Production katalog üretimi için Vercel'de `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID` ve `VITE_FIREBASE_APP_ID` gerekir.
- `npm test` prerender manifesti, slug çakışması, sitemap filtreleri, 404/bootstrap çıktısı ve atomik kimlik yardımcılarını fixture verisiyle doğrular.
- `vercel.json` `cleanUrls: true` ve `trailingSlash: false` kullanır; `/tr` yolu `tr.html`, diğer Türkçe yollar `tr/` altındaki HTML dosyalarıyla sunulur. SPA catch-all rewrite kullanılmaz. Yeni public rota prerender üretim listesine her iki dilde de eklenmelidir; yönetim ve utility sayfaları shell + noindex olarak kalır.
- Adında içerik özeti bulunan JS/CSS/yazı tipi dosyaları ve `/assets/projects/` kapakları bir yıl önbelleklenir; özetsiz dosyalar (ör. `pp.webp`) her seferinde yeniden doğrulanır.
- Vercel Analytics ve Speed Insights `main.jsx` içinde provider ağacına eklenmiştir.
- Production build çıktısı `dist/` klasörüdür ve Git tarafından ignore edilir.

## Yeni rota ekleme kontrolü

1. `src/components/` altında default-export edilen bileşeni oluşturun.
2. Gerekliyse bileşeni `App.jsx` içinde lazy import edin ve `<Routes>` içine ekleyin.
3. Kullanıcı menüsünde görünmesi gerekiyorsa `Header.jsx` içindeki `navItems` dizisini ve iki locale altındaki `nav.*` anahtarlarını güncelleyin.
4. Sayfada `useSEO()` kullanın ve iki locale için SEO açıklaması ekleyin.
5. Mevcut `.container`, `.page-*` ve tokenları kullanarak responsive stilleri ekleyin.
6. Doğrudan URL yenilemeyi, iki dili, iki temayı, klavye akışını, lint ve build'i doğrulayın.
