// Files live in public/assets/screenshots/<slug>/<n>.webp; the slug is the last part of the project's address.
// Every entry is one image, in order, with its description in both languages. Keep it short: two or three screens, plus one
// promotional image as the last entry for a few finished products.
export const SCREENSHOTS = {
    tzqxffwgmq7zly31rzwc: [
        { en: 'Shared balance and recent activity', tr: 'Ortak bakiye ve son hareketler' },
        { en: 'Who pays whom at the end of a period', tr: 'Dönem sonunda kimin kime ödeyeceği' },
        { en: 'Whose turn it is to clean, and who cleaned what', tr: 'Temizlik sırası kimde, neyi kim temizledi' },
        { en: 'Hesaplaş in short', tr: 'Kısaca Hesaplaş' },
    ],
    2: [
        { en: 'Popular games', tr: 'Popüler oyunlar' },
        { en: 'Game details', tr: 'Oyun detayı' },
        { en: 'GameTracker in short', tr: 'Kısaca GameTracker' },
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
    6: [
        { en: 'Requirements found in the text', tr: 'Metinden çıkarılan gereksinimler' },
        { en: 'Conflicts and gaps between requirements', tr: 'Gereksinimler arasındaki çelişki ve eksikler' },
    ],
    7: [
        { en: 'File upload screen', tr: 'Dosya yükleme ekranı' },
        { en: 'Converting a table to Excel', tr: "Tabloyu Excel'e dönüştürme" },
        { en: 'Viewing and searching a table', tr: 'Tabloyu görüntüleme ve arama' },
    ],
    11: [
        { en: 'Drink categories', tr: 'İçki kategorileri' },
        { en: 'A drink page', tr: 'İçki sayfası' },
        { en: 'Kadeh in short', tr: 'Kısaca Kadeh' },
    ],
    '9b6txdduzzzmwg5r3r4s': [
        { en: 'Research history', tr: 'Araştırma geçmişi' },
        { en: "A candidate's score and its evidence", tr: 'Adayın puanı ve dayandığı kanıtlar' },
        { en: 'Message draft built from the evidence', tr: 'Kanıtlardan hazırlanan mesaj taslağı' },
    ],
};

export const screenshotPath = (slug, index) => `assets/screenshots/${slug}/${index + 1}.webp`;
