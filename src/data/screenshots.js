// Files live in public/assets/screenshots/<slug>/<n>.webp; the slug is the last part of the project's address.
// Every entry is one image, in order, with its description in both languages. At most three per project.
export const SCREENSHOTS = {
    tzqxffwgmq7zly31rzwc: [
        { en: 'Shared balance and recent activity', tr: 'Ortak bakiye ve son hareketler' },
        { en: 'Who pays whom at the end of a period', tr: 'Dönem sonunda kimin kime ödeyeceği' },
        { en: 'The app on a phone', tr: 'Uygulamanın telefondaki hali' },
    ],
    2: [
        { en: 'Popular games', tr: 'Popüler oyunlar' },
        { en: 'Game details', tr: 'Oyun detayı' },
    ],
    3: [
        { en: "Today's prayer times", tr: 'Günün namaz vakitleri' },
        { en: 'Verse of the day and calendar', tr: 'Günün ayeti ve takvim' },
    ],
    4: [{ en: 'Gold rocks and the pickaxe in the game', tr: 'Oyundaki altınlı kayalar ve kazma' }],
    5: [
        { en: 'Main menu', tr: 'Ana menü' },
        { en: 'Falling words during play', tr: 'Oyun sırasında düşen kelimeler' },
        { en: 'Game over screen', tr: 'Oyun bitti ekranı' },
    ],
    6: [{ en: 'Requirement input screen', tr: 'Gereksinim giriş ekranı' }],
    7: [{ en: 'File upload screen', tr: 'Dosya yükleme ekranı' }],
    11: [
        { en: 'Drink categories', tr: 'İçki kategorileri' },
        { en: 'The rakı page', tr: 'Rakı sayfası' },
    ],
};

export const screenshotPath = (slug, index) => `assets/screenshots/${slug}/${index + 1}.webp`;
