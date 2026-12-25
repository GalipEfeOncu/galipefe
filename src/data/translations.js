export const translations = {
    en: {
        seo: {
            aboutTitle: "Galip Efe Öncü | Software Developer",
            aboutDesc: "Galip Efe Öncü is a software developer who uses AI tools to turn ideas into working web apps, desktop tools, and AI-powered software.",
            projectsDesc: "Web apps, desktop tools, AI-powered software, and games built by Galip Efe Öncü.",
            contactDesc: "Get in touch with Galip Efe Öncü about a project idea, a job offer, or a question.",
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
            loadingPage: "Loading page..."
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
            builtWith: "Web apps & AI-powered software",
            links: "Explore"
        },
        nav: {
            about: "About",
            projects: "Projects",
            contact: "Contact"
        },
        hero: {
            welcome: "Hi there, I'm",
            role: "Software Developer",
            desc: "I use AI tools to turn ideas into working products. I build web apps, desktop tools, and AI-powered software.",
            interests: {
                gaming: "Gaming",
                walking: "Walking",
                reading: "Reading",
                fitness: "Fitness"
            }
        },
        home: {
            showcase: "Featured project",
            tryLive: "Try it live",
            selectedProjects: "Selected projects",
            allProjects: "All projects"
        },
        about: {
            title: "About Me",
            bio1: "I'm <strong>{age}</strong> and based in <strong>Konya</strong>, Turkey, with a software engineering background from <strong>Fırat University</strong>. I have built web apps, desktop tools, and games in areas ranging from shared household expenses to requirements analysis.",
            bio2: "I use AI tools when I code. I decide what gets built, where its limits are, and when it is good enough. That lets me turn an idea into something people can try in a short time.",
            facts: {
                locationVal: "Konya, Turkey",
                universityVal: "Fırat University - Software Eng.",
                languagesVal: "Turkish (Native) · English (B2)"
            },
            cta: {
                projectsTitle: "See my projects",
                briefTitle: "Get in touch",
                briefDesc: "Have an idea, a job offer, or a question? Write to me."
            },
            interestsPanel: "interests",
            stackPanel: "What I work with",
            skillCategories: {
                web: "Web",
                backend: "Backend & Data",
                ai: "AI",
                products: "Desktop, Games & Delivery"
            },
            kvLocation: "location",
            kvEdu: "edu",
            kvLang: "lang",
            scrollToDetails: "about me – scroll down"
        },
        projects: {
            title: "Projects",
            subtitle: "Web apps, desktop tools, AI-powered software, and games I have built.",
            filters: {
                all: "All",
                live: "Live",
                completed: "Completed",
                wip: "Work in Progress",
                discontinued: "Discontinued"
            },
            categoryLabel: "Filter by category",
            statusLabel: "Filter by status",
            filterToggle: "Filter",
            categoryField: "Category",
            tagsLabel: "Project technologies and topics",
            category: { all: "All work", "AI/Automation": "AI / Automation", Web: "Web", Games: "Games", Tools: "Tools", Other: "Other" },
            emptyStateTitle: "No projects found",
            emptyStateDesc: "No project matches the selected filters.",
            loading: "Loading projects...",
            featuredLabel: "HIGHLIGHTED PROJECT",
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
            repo: "Repo",
            liveDemo: "Live Demo",
            close: "close",
            statusLabel: "status",
            role: "MY ROLE",
            outcome: "OUTCOME",
            imageFallback: "{title} project image coming soon"
        },
        projectDetail: {
            backToProjects: "Back to projects",
            otherProjects: "Other projects",
            previous: "Previous project",
            next: "Next project",
            loading: "Loading project…",
            notFoundTitle: "Project not found",
            notFoundDescription: "This project is not currently available in the public portfolio."
        },
        gallery: {
            label: "Screenshots",
            previous: "Previous image",
            next: "Next image",
            enlarge: "Enlarge image: {title}"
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
            subtitle: "Have an idea, a job offer, or a question? Write to me.",
            elsewhere: "Find Me Elsewhere",
            heading: "Say hi.",
            formName: "Name",
            formEmail: "Email",
            formMessage: "Your message",
            formNamePlaceholder: "Your name",
            formEmailPlaceholder: "you@example.com",
            formMessagePlaceholder: "What would you like to talk about?",
            formSubmit: "Send message",
            formSubmitting: "Sending...",
            formSuccess: "Thanks! Your message has been sent successfully.",
            formError: "Oops! There was a problem submitting your message. Please try mail directly.",
            formTitle: "Send me a message",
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
            formInfoLive: "Your message goes straight to my inbox via Formspree.",
            formBriefHint: "If it is about a project, a few lines on what you want to make are enough.",
            formInfoDemo: "Demo Mode: Formspree ID is not configured. Submissions will be logged to the console.",
            formPrivacy: "Your name, email, and message are sent to Formspree only to deliver this message.",
            formEmailLink: "Email me directly instead."
        }
    },
    tr: {
        seo: {
            aboutTitle: "Galip Efe Öncü | Yazılım Geliştirici",
            aboutDesc: "Yazılım geliştirici Galip Efe Öncü, yapay zekâ araçlarını kullanarak fikirleri çalışan web uygulamalarına, masaüstü araçlarına ve yazılımlara dönüştürüyor.",
            projectsDesc: "Galip Efe Öncü'nün geliştirdiği web uygulamaları, masaüstü araçları, yapay zekâ destekli yazılımlar ve oyunlar.",
            contactDesc: "Proje fikri, iş teklifi veya soruların için Galip Efe Öncü ile iletişime geç.",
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
            loadingPage: "Sayfa yükleniyor..."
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
            builtWith: "Web uygulamaları ve yapay zekâ destekli yazılımlar",
            links: "Keşfet"
        },
        nav: {
            about: "Hakkımda",
            projects: "Projeler",
            contact: "İletişim"
        },
        hero: {
            welcome: "Merhaba, ben",
            role: "Yazılım Geliştirici",
            desc: "Yapay zekâ araçlarını kullanarak fikirleri çalışan ürünlere dönüştürüyorum. Web uygulamaları, masaüstü araçları ve yapay zekâ destekli yazılımlar geliştiriyorum.",
            interests: {
                gaming: "Oyun",
                walking: "Yürüyüş",
                reading: "Kitap",
                fitness: "Spor"
            }
        },
        home: {
            showcase: "Öne çıkan proje",
            tryLive: "Canlı dene",
            selectedProjects: "Seçtiğim projeler",
            allProjects: "Tüm projeler"
        },
        about: {
            title: "Hakkımda",
            bio1: "<strong>{age}</strong> yaşındayım ve <strong>Konya</strong>'dayım. Yazılım mühendisliği altyapım <strong>Fırat Üniversitesi</strong>'nden geliyor. Ortak ev harcamalarından gereksinim analizine kadar farklı alanlarda web uygulamaları, masaüstü araçları ve oyunlar geliştirdim.",
            bio2: "Kod yazarken yapay zekâ araçlarından yararlanıyorum. Neyin yapılacağına, sınırlarına ve ne zaman yeterince iyi olduğuna ben karar veriyorum. Böylece bir fikri kısa sürede denenebilir bir ürüne dönüştürebiliyorum.",
            facts: {
                locationVal: "Konya, Türkiye",
                universityVal: "Fırat Üniversitesi · Yazılım Müh.",
                languagesVal: "Türkçe (ana dil) · İngilizce (B2)"
            },
            cta: {
                projectsTitle: "Projelerime bak",
                briefTitle: "Bana yaz",
                briefDesc: "Bir fikrin, iş teklifin veya sormak istediğin bir şey varsa yaz."
            },
            interestsPanel: "ilgi alanları",
            stackPanel: "Kullandığım teknolojiler",
            skillCategories: {
                web: "Web",
                backend: "Sunucu ve veri",
                ai: "Yapay zekâ",
                products: "Masaüstü, oyun ve yayın"
            },
            kvLocation: "konum",
            kvEdu: "okul",
            kvLang: "dil",
            scrollToDetails: "hakkımda – aşağı kaydır"
        },
        projects: {
            title: "Projeler",
            subtitle: "Geliştirdiğim web uygulamaları, masaüstü araçları, yapay zekâ destekli yazılımlar ve oyunlar.",
            filters: {
                all: "Tümü",
                live: "Yayında",
                completed: "Tamamlandı",
                wip: "Geliştiriliyor",
                discontinued: "Sonlandırıldı"
            },
            categoryLabel: "Kategoriye göre filtrele",
            statusLabel: "Duruma göre filtrele",
            filterToggle: "Filtrele",
            categoryField: "Kategori",
            tagsLabel: "Proje teknolojileri ve konuları",
            category: { all: "Tüm çalışmalar", "AI/Automation": "AI / Otomasyon", Web: "Web", Games: "Oyunlar", Tools: "Araçlar", Other: "Diğer" },
            emptyStateTitle: "Proje bulunamadı",
            emptyStateDesc: "Seçilen filtreye uygun bir proje yok.",
            loading: "Projeler yükleniyor...",
            featuredLabel: "ÖNE ÇIKAN PROJE",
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
            repo: "GitHub",
            liveDemo: "Canlı Demo",
            close: "Kapat",
            statusLabel: "durum",
            role: "PROJEDEKİ ROLÜM",
            outcome: "ORTAYA ÇIKAN SONUÇ",
            imageFallback: "{title} proje görseli yakında"
        },
        projectDetail: {
            backToProjects: "Projelere dön",
            otherProjects: "Diğer projeler",
            previous: "Önceki proje",
            next: "Sonraki proje",
            loading: "Proje yükleniyor…",
            notFoundTitle: "Proje bulunamadı",
            notFoundDescription: "Bu proje şu anda herkese açık portfolyoda bulunmuyor."
        },
        gallery: {
            label: "Ekran görüntüleri",
            previous: "Önceki görsel",
            next: "Sonraki görsel",
            enlarge: "Görseli büyüt: {title}"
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
            subtitle: "Bir fikrin, iş teklifin veya sormak istediğin bir şey varsa yaz.",
            elsewhere: "Diğer hesaplarım",
            formName: "Adın",
            formEmail: "E-posta adresin",
            formMessage: "Mesajın",
            formNamePlaceholder: "Adın ve soyadın",
            formEmailPlaceholder: "ornek@eposta.com",
            formMessagePlaceholder: "Ne hakkında konuşmak istersin?",
            formSubmit: "Mesajı gönder",
            formSubmitting: "Gönderiliyor...",
            formSuccess: "Teşekkürler, mesajın bana ulaştı.",
            formError: "Mesaj gönderilemedi. Biraz sonra tekrar deneyebilir veya doğrudan e-posta gönderebilirsin.",
            formTitle: "Bana mesaj gönder",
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
            formInfoLive: "Mesajın doğrudan gelen kutuma ulaşır.",
            formBriefHint: "Konu bir projeyse ne yapmak istediğini birkaç cümleyle anlatman yeterli.",
            formInfoDemo: "Demo modu: Formspree kimliği ayarlanmamış. Gönderimler yalnızca tarayıcı konsoluna kaydedilir.",
            formPrivacy: "Adın, e-posta adresin ve mesajın yalnızca mesajını iletmek için Formspree'e gönderilir.",
            formEmailLink: "Doğrudan e-posta gönder."
        }
    }
};
