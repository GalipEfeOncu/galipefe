export const translations = {
    en: {
        seo: {
            aboutTitle: "Galip Efe Öncü | AI Agent Systems",
            aboutDesc: "Galip Efe Öncü builds AI agent systems for project research, positioning, and ad-content workflows.",
            projectsDesc: "Explore AI agent systems, automation workflows, and experimental products by Galip Efe Öncü.",
            contactDesc: "Get in touch with Galip Efe Öncü about AI agent systems, growth automation, or content workflows.",
            typingTestDesc: "A private typing-test easter egg in Galip Efe Öncü's portfolio.",
            notFoundTitle: "Page Not Found | Galip Efe Öncü",
            notFoundDesc: "The requested page could not be found. Return to Galip Efe Öncü's portfolio homepage."
        },
        admin: {
            staticDeploymentNotice: "Firestore is updated immediately. Static project pages and the sitemap show the latest content after the next Vercel deployment.",
            projectSavedPendingDeployment: "Firestore was updated. Static project pages and the sitemap still reflect the previous deployment.",
            draftSaved: "Draft saved to Firestore.",
            translationKeyAlreadyUsed: "That translation key is already used by another project.",
            invalidTranslationKey: "Use 1–80 letters, numbers, or underscores, starting with a letter.",
            projectArchivedPendingDeployment: "Project archived in Firestore. Its static detail page may remain available until the next deployment.",
            projectDeletedPendingDeployment: "Project deleted from Firestore. Its static detail page may remain available until the next deployment."
        },
        app: {
            scrollToTop: "Scroll to top",
            skipToContent: "Skip to main content",
            loadingPage: "Loading page...",
            loadingProject: "Loading project details..."
        },
        header: {
            switchToTurkish: "Switch language to Turkish",
            switchToEnglish: "Switch language to English",
            switchToLight: "Switch to light mode",
            switchToDark: "Switch to dark mode",
            toggleNavigation: "Toggle navigation menu",
            primaryNavigation: "Primary navigation",
            mobileNavigation: "Mobile navigation"
        },
        footer: {
            builtWith: "AI systems & practical automation",
            links: "Explore"
        },
        nav: {
            about: "About",
            projects: "Projects",
            contact: "Contact"
        },
        hero: {
            welcome: "Hi there, I'm",
            role: "AI Agent Systems Builder",
            desc: "I design AI agent systems that take a project from research and positioning to campaign ideas and usable ad content.",
            interests: {
                gaming: "Gaming",
                walking: "Walking",
                reading: "Reading",
                fitness: "Fitness"
            }
        },
        agentWorkflow: {
            label: "Example agent workflow",
            eyebrow: "WORKFLOW CONSOLE",
            title: "From signal to a usable handoff.",
            state: "human review included",
            outputLabel: "CURRENT STEP",
            steps: {
                research: { label: "Research", title: "Ground the work in real signals.", desc: "Collect the brief, market context, and source material before making a recommendation." },
                build: { label: "Claude Code", title: "Turn decisions into working output.", desc: "Use an implementation agent to shape the site, workflow, or supporting tool around the approved direction." },
                orchestrate: { label: "n8n", title: "Connect repeatable steps.", desc: "Orchestrate handoffs so research, content, and follow-ups can move through a reliable flow." },
                review: { label: "Human review", title: "Keep judgment where it matters.", desc: "Check claims, tone, and delivery before anything becomes customer-facing." },
                deliver: { label: "Delivery", title: "Hand off a usable next action.", desc: "Package the approved output as a clear brief, campaign direction, or implementation-ready asset." }
            }
        },
        about: {
            title: "About Me",
            bio1: "I'm <strong>{age}</strong> and based in <strong>Konya</strong>, Turkey. I build AI agent systems for people who need to move a project from an idea to a clearer, more repeatable execution plan.",
            bio2: "My Software Engineering background at <strong>Fırat University</strong> gives those systems a practical foundation: clear inputs, reliable tools, and workflows people can actually use.",
            bio3: "My focus is AI agent systems: turning repeated work into clear workflows for research, project positioning, campaign planning, and content production. I like making automation practical enough to use, not just interesting to demo.",
            facts: {
                locationVal: "Konya, Turkey",
                universityVal: "Fırat University - Software Eng.",
                languagesVal: "Turkish (Native) · English (B2)"
            },
            cta: {
                projectsTitle: "What I build",
                projectsDesc: "Agent workflows, automation, and practical product experiments.",
                briefTitle: "Share a project brief",
                briefDesc: "Tell me what you want to automate, clarify, or turn into a useful output."
            },
            interestsPanel: "interests",
            stackPanel: "stack · what I work with",
            skillCategories: {
                agentSystems: "AI Agent Systems",
                growthAutomation: "Growth Automation",
                productDelivery: "Product Delivery",
                foundations: "Technical Foundations"
            },
            kvLocation: "location",
            kvEdu: "edu",
            kvLang: "lang",
            scrollToDetails: "about me – scroll down"
        },
        projects: {
            title: "Projects",
            subtitle: "AI agent systems, automation workflows, and practical experiments built to turn ideas into action.",
            filters: {
                all: "All",
                live: "Live",
                completed: "Completed",
                wip: "Work in Progress",
                discontinued: "Discontinued"
            },
            categoryLabel: "Filter by category",
            categoryField: "Category",
            tagsLabel: "Project technologies and topics",
            category: { all: "All work", "AI/Automation": "AI / Automation", Web: "Web", Games: "Games", Tools: "Tools", Other: "Other" },
            emptyStateTitle: "No projects found",
            emptyStateDesc: "There are no projects matching the selected status filter.",
            loading: "Loading projects...",
            featuredLabel: "★ HIGHLIGHTED PROJECT",
            sortLabel: "Sort projects",
            sort: {
                featured: "Featured order",
                titleAsc: "Title A–Z",
                titleDesc: "Title Z–A"
            },
            viewDetails: "View details",
            loadErrorTitle: "Projects are temporarily unavailable",
            loadErrorDesc: "Please try again, or come back shortly.",
            retry: "Try again",
            staleNotice: "Showing the last saved catalogue while the latest version is unavailable."
        },
        modal: {
            keyTakeaways: "KEY TAKEAWAYS",
            repo: "⎇ Repo",
            liveDemo: "▶ Live Demo",
            close: "× close",
            statusLabel: "status",
            role: "MY ROLE",
            outcome: "OUTCOME",
            imageFallback: "{title} project image coming soon"
        },
        projectDetail: {
            backToProjects: "Back to projects",
            loading: "Loading project…",
            notFoundTitle: "Project not found",
            notFoundDescription: "This project is not currently available in the public portfolio.",
            quickView: "Quick view"
        },
        notFound: {
            title: "That page isn't here.",
            description: "The address may be incorrect or the page may have moved.",
            backHome: "Back to homepage"
        },
        typingGame: {
            label: "typing test",
            pageTitle: "Typing test",
            easterEgg: "EASTER EGG",
            backToProfile: "Back to profile",
            record: "my record",
            durationLabel: "duration",
            durationOption: "{seconds}s",
            timeLeft: "{seconds} seconds left",
            restart: "Restart test",
            restartHint: "During a test, press Tab then Enter to restart. After a test, Enter starts again.",
            inputPlaceholder: "start typing...",
            inputLabel: "Typing test input",
            you: "you",
            me: "me",
            result: {
                beat: "{wpm} WPM — You beat me! How many tries did it take?",
                near: "{wpm} WPM — So close! You're just short of my record.",
                good: "{wpm} WPM — Not bad! You're getting close to my record.",
                decent: "{wpm} WPM — Good start. A little more practice?",
                warmup: "{wpm} WPM — Looks like your fingers are still warming up."
            }
        },
        contact: {
            title: "Let's Connect",
            subtitle: "Have a project to position, a workflow to automate, or content to produce? Let's talk.",
            elsewhere: "Find Me Elsewhere",
            heading: "Say hi.",
            formName: "Name",
            formEmail: "Email",
            formMessage: "Your project brief",
            formNamePlaceholder: "Your name",
            formEmailPlaceholder: "you@example.com",
            formMessagePlaceholder: "What are you trying to achieve, and where does the work get stuck?",
            formSubmit: "Send brief",
            formSubmitting: "Sending...",
            formSuccess: "Thanks! Your message has been sent successfully.",
            formError: "Oops! There was a problem submitting your message. Please try mail directly.",
            formTitle: "Share a project brief",
            availabilityStatus: "open to work",
            availabilityTypes: "full-time · freelance · side projects",
            responseLabel: "response",
            responseVal: "~24h",
            timezoneVal: "GMT+3 · Istanbul",
            githubDesc: "Where most of my code lives",
            linkedinDesc: "If you're the professional type",
            emailDesc: "Fastest way to actually reach me",
            channels: {
                github: "GitHub",
                linkedin: "LinkedIn",
                email: "Email"
            },
            formInfoLive: "This form sends your brief directly to my inbox via Formspree.",
            formBriefHint: "A few lines on your goal, current process, and desired outcome are enough to start.",
            formInfoDemo: "Demo Mode: Formspree ID is not configured. Submissions will be logged to the console.",
            formPrivacy: "Your name, email, and message are sent to Formspree only to deliver this message.",
            formEmailLink: "Email me directly instead."
        }
    },
    tr: {
        seo: {
            aboutTitle: "Galip Efe Öncü | Yapay Zeka Agent Sistemleri",
            aboutDesc: "Galip Efe Öncü; proje araştırması, konumlandırma ve reklam içeriği iş akışları için yapay zeka agent sistemleri geliştirir.",
            projectsDesc: "Galip Efe Öncü'nün yapay zeka agent sistemlerini, otomasyon iş akışlarını ve deneysel ürünlerini keşfedin.",
            contactDesc: "Yapay zeka agent sistemleri, büyüme otomasyonu veya içerik iş akışları için Galip Efe Öncü ile iletişime geçin.",
            typingTestDesc: "Galip Efe Öncü portfolyosundaki gizli yazma testi easter egg'i.",
            notFoundTitle: "Sayfa Bulunamadı | Galip Efe Öncü",
            notFoundDesc: "Aradığınız sayfa bulunamadı. Galip Efe Öncü'nün portfolyo ana sayfasına dönebilirsiniz."
        },
        admin: {
            staticDeploymentNotice: "Firestore değişiklikleri anında kaydeder. Statik proje sayfaları ve site haritası en son Vercel dağıtımını gösterir.",
            projectSavedPendingDeployment: "Firestore güncellendi. Statik proje sayfaları ve site haritası önceki dağıtımı göstermeye devam ediyor.",
            draftSaved: "Taslak Firestore'a kaydedildi.",
            translationKeyAlreadyUsed: "Bu çeviri anahtarı başka bir projede kullanılıyor.",
            invalidTranslationKey: "İlk karakter harf olmalı; toplam 1–80 harf, rakam veya alt çizgi kullanın.",
            projectArchivedPendingDeployment: "Proje Firestore'da arşivlendi. Statik detay sayfası sonraki dağıtıma kadar erişilebilir olabilir.",
            projectDeletedPendingDeployment: "Proje Firestore'dan silindi. Statik detay sayfası sonraki dağıtıma kadar erişilebilir olabilir."
        },
        app: {
            scrollToTop: "Sayfanın başına dön",
            skipToContent: "Ana içeriğe geç",
            loadingPage: "Sayfa yükleniyor...",
            loadingProject: "Proje ayrıntıları yükleniyor..."
        },
        header: {
            switchToTurkish: "Dili Türkçe yap",
            switchToEnglish: "Dili İngilizce yap",
            switchToLight: "Açık temaya geç",
            switchToDark: "Koyu temaya geç",
            toggleNavigation: "Gezinme menüsünü aç veya kapat",
            primaryNavigation: "Ana gezinme",
            mobileNavigation: "Mobil gezinme"
        },
        footer: {
            builtWith: "Yapay zeka sistemleri ve pratik otomasyon",
            links: "Keşfet"
        },
        nav: {
            about: "Hakkımda",
            projects: "Projeler",
            contact: "İletişim"
        },
        hero: {
            welcome: "Merhaba, ben",
            role: "Yapay Zeka Agent Sistemleri Geliştiricisi",
            desc: "Bir projeyi araştırmadan konumlandırmaya, kampanya fikrinden kullanılabilir reklam içeriğine taşıyan yapay zeka agent sistemleri tasarlıyorum.",
            interests: {
                gaming: "Oyun",
                walking: "Yürüyüş",
                reading: "Kitap",
                fitness: "Spor"
            }
        },
        agentWorkflow: {
            label: "Örnek agent iş akışı",
            eyebrow: "İŞ AKIŞI KONSOLU",
            title: "Sinyalden kullanılabilir çıktıya.",
            state: "insan onayı dahil",
            outputLabel: "AKTİF ADIM",
            steps: {
                research: { label: "Araştırma", title: "İşi gerçek sinyallere dayandır.", desc: "Öneri üretmeden önce brief'i, pazar bağlamını ve kaynak materyali bir araya getir." },
                build: { label: "Claude Code", title: "Kararı çalışan çıktıya dönüştür.", desc: "Onaylanan yön doğrultusunda siteyi, iş akışını veya destekleyici aracı bir uygulama agent'ıyla şekillendir." },
                orchestrate: { label: "n8n", title: "Tekrarlanan adımları bağla.", desc: "Araştırma, içerik ve takip işlerinin güvenilir bir akışta ilerlemesi için geçişleri orkestre et." },
                review: { label: "İnsan onayı", title: "Muhakemeyi doğru yerde tut.", desc: "Müşteriyle buluşacak her şeyden önce iddiaları, tonu ve teslimi kontrol et." },
                deliver: { label: "Teslim", title: "Kullanılabilir bir sonraki adımı teslim et.", desc: "Onaylanan çıktıyı net bir brief, kampanya yönü veya uygulamaya hazır varlık olarak paketle." }
            }
        },
        about: {
            title: "Hakkımda",
            bio1: "<strong>{age}</strong> yaşındayım ve <strong>Konya</strong>'dayım. Bir projeyi fikir aşamasından daha net, tekrarlanabilir bir uygulama planına taşıyan yapay zeka agent sistemleri geliştiriyorum.",
            bio2: "<strong>Fırat Üniversitesi</strong> Yazılım Mühendisliği altyapım; bu sistemleri net girdiler, güvenilir araçlar ve gerçekten kullanılabilir iş akışlarıyla kurmama yardımcı oluyor.",
            bio3: "Şu an odağım yapay zeka agent sistemleri. Tekrarlanan işleri; araştırma, proje konumlandırması, kampanya planı ve içerik üretimi için net iş akışlarına dönüştürüyorum. Benim için otomasyonun gösterişli olmasından çok, gerçekten kullanılabilir olması önemli.",
            facts: {
                locationVal: "Konya, Türkiye",
                universityVal: "Fırat Üniversitesi · Yazılım Müh.",
                languagesVal: "Türkçe (ana dil) · İngilizce (B2)"
            },
            cta: {
                projectsTitle: "Neler kuruyorum",
                projectsDesc: "Agent iş akışları, otomasyonlar ve uygulanabilir ürün deneyleri.",
                briefTitle: "Proje brief'ini paylaş",
                briefDesc: "Neyi otomatikleştirmek, netleştirmek veya kullanılabilir bir çıktıya dönüştürmek istediğini anlat."
            },
            interestsPanel: "İlgi alanlarım",
            stackPanel: "Kullandığım teknolojiler",
            skillCategories: {
                agentSystems: "Yapay zeka agent sistemleri",
                growthAutomation: "Büyüme otomasyonu",
                productDelivery: "Ürün teslimi",
                foundations: "Teknik altyapı"
            },
            kvLocation: "konum",
            kvEdu: "okul",
            kvLang: "dil",
            scrollToDetails: "hakkımda – aşağı kaydır"
        },
        projects: {
            title: "Projeler",
            subtitle: "Fikirleri aksiyona dönüştürmek için geliştirdiğim yapay zeka agent sistemleri, otomasyonlar ve pratik deneyler.",
            filters: {
                all: "Tümü",
                live: "Yayında",
                completed: "Tamamlandı",
                wip: "Geliştiriliyor",
                discontinued: "Sonlandırıldı"
            },
            categoryLabel: "Kategoriye göre filtrele",
            categoryField: "Kategori",
            tagsLabel: "Proje teknolojileri ve konuları",
            category: { all: "Tüm çalışmalar", "AI/Automation": "AI / Otomasyon", Web: "Web", Games: "Oyunlar", Tools: "Araçlar", Other: "Diğer" },
            emptyStateTitle: "Proje bulunamadı",
            emptyStateDesc: "Seçilen filtreye uygun bir proje yok.",
            loading: "Projeler yükleniyor...",
            featuredLabel: "★ ÖNE ÇIKAN PROJE",
            sortLabel: "Projeleri sırala",
            sort: {
                featured: "Öne çıkan sıra",
                titleAsc: "Başlık A–Z",
                titleDesc: "Başlık Z–A"
            },
            viewDetails: "Detayları gör",
            loadErrorTitle: "Projeler geçici olarak görüntülenemiyor",
            loadErrorDesc: "Lütfen yeniden dene veya biraz sonra tekrar gel.",
            retry: "Yeniden dene",
            staleNotice: "Güncel katalog alınamadığı için son kaydedilen sürüm gösteriliyor."
        },
        modal: {
            keyTakeaways: "BU PROJEDE ÖĞRENDİKLERİM",
            repo: "⎇ GitHub",
            liveDemo: "▶ Canlı Demo",
            close: "× Kapat",
            statusLabel: "durum",
            role: "PROJEDEKİ ROLÜM",
            outcome: "ORTAYA ÇIKAN SONUÇ",
            imageFallback: "{title} proje görseli yakında"
        },
        projectDetail: {
            backToProjects: "Projelere dön",
            loading: "Proje yükleniyor…",
            notFoundTitle: "Proje bulunamadı",
            notFoundDescription: "Bu proje şu anda herkese açık portfolyoda bulunmuyor.",
            quickView: "Hızlı görüntüle"
        },
        notFound: {
            title: "Bu sayfa burada değil.",
            description: "Adres hatalı olabilir veya sayfa başka bir yere taşınmış olabilir.",
            backHome: "Ana sayfaya dön"
        },
        typingGame: {
            label: "yazma testi",
            pageTitle: "Yazma testi",
            easterEgg: "EASTER EGG",
            backToProfile: "Profile dön",
            record: "rekorum",
            durationLabel: "süre",
            durationOption: "{seconds} sn",
            timeLeft: "{seconds} saniye kaldı",
            restart: "Testi yeniden başlat",
            restartHint: "Test sırasında yeniden başlatmak için Tab sonra Enter'a bas. Test bitince Enter ile tekrar başla.",
            inputPlaceholder: "yazmaya başla...",
            inputLabel: "Yazma testi girişi",
            you: "sen",
            me: "ben",
            result: {
                beat: "{wpm} WPM — Beni geçtin! Kaçıncı denemendi?",
                near: "{wpm} WPM — Çok yaklaştın! Rekorumu yakalamana az kaldı.",
                good: "{wpm} WPM — Fena değil! Rekoruma yaklaşmışsın.",
                decent: "{wpm} WPM — İyi başlangıç. Biraz daha pratik?",
                warmup: "{wpm} WPM — Parmakların daha yeni ısınıyor gibi."
            }
        },
        contact: {
            title: "İletişim",
            subtitle: "Konumlandırmak istediğin bir proje, otomatikleştirmek istediğin iş akışı veya üretmek istediğin içerik varsa konuşalım.",
            elsewhere: "Diğer hesaplarım",
            formName: "Adın",
            formEmail: "E-posta adresin",
            formMessage: "Proje brief'in",
            formNamePlaceholder: "Adın ve soyadın",
            formEmailPlaceholder: "ornek@eposta.com",
            formMessagePlaceholder: "Hedefin ne, süreç nerede tıkanıyor ve nasıl bir sonuç bekliyorsun?",
            formSubmit: "Brief'i gönder",
            formSubmitting: "Gönderiliyor...",
            formSuccess: "Teşekkürler, mesajın bana ulaştı.",
            formError: "Mesaj gönderilemedi. Biraz sonra tekrar deneyebilir veya doğrudan e-posta gönderebilirsin.",
            formTitle: "Proje brief'ini paylaş",
            availabilityStatus: "iş fırsatlarına açık",
            availabilityTypes: "tam zamanlı · serbest işler · yan projeler",
            responseLabel: "geri dönüş",
            responseVal: "genellikle 24 saat içinde",
            timezoneVal: "GMT+3 · İstanbul",
            githubDesc: "Projelerimin çoğunu burada bulabilirsin",
            linkedinDesc: "Profesyonel profilim",
            emailDesc: "Bana ulaşmanın en hızlı yolu",
            channels: {
                github: "GitHub",
                linkedin: "LinkedIn",
                email: "E-posta"
            },
            heading: "Bana ulaş.",
            formInfoLive: "Bu formdan gönderdiğin brief doğrudan gelen kutuma ulaşır.",
            formBriefHint: "Hedefini, mevcut sürecini ve beklediğin sonucu birkaç cümleyle yazman yeterli.",
            formInfoDemo: "Demo modu: Formspree kimliği ayarlanmamış. Gönderimler yalnızca tarayıcı konsoluna kaydedilir.",
            formPrivacy: "Adın, e-posta adresin ve mesajın yalnızca mesajını iletmek için Formspree'e gönderilir.",
            formEmailLink: "Doğrudan e-posta gönder."
        }
    }
};
