const MESSAGES = {
    'deploy-hook-not-configured': 'Site yenileme henüz kurulmamış: Vercel’de Deploy Hook oluşturup VERCEL_DEPLOY_HOOK_URL değişkenini ekleyin, ardından siteyi bir kez yeniden yayınlayın. Adımlar docs/firebase-admin.md içinde.',
    'deploy-hook-invalid': 'VERCEL_DEPLOY_HOOK_URL geçerli bir Vercel Deploy Hook adresi değil. Vercel ayarlarındaki değeri kontrol edin.',
    'auth-not-configured': 'Sunucuda VITE_FIREBASE_API_KEY bulunamadı. Vercel ortam değişkenlerini kontrol edin.',
    'auth-unavailable': 'Oturum şu anda doğrulanamadı. Biraz sonra yeniden deneyin.',
    unauthenticated: 'Oturumunuz geçersiz veya süresi dolmuş. Çıkış yapıp yeniden giriş yapın.',
    forbidden: 'Bu hesabın siteyi yenileme yetkisi yok.',
    cooldown: 'Site az önce yenilendi. Yaklaşık bir dakika sonra yeniden deneyin.',
    'deploy-failed': 'Vercel yenileme isteğini kabul etmedi. Deploy Hook’un silinmediğini kontrol edip yeniden deneyin.',
};

/** Asks the server to rebuild the static site. Resolves to a message for the panel. */
export async function requestRedeploy(user) {
    let response;
    try {
        const token = await user.getIdToken();
        response = await fetch('/api/redeploy', { method: 'POST', headers: { Authorization: `Bearer ${token}` } });
    } catch {
        return { ok: false, message: 'Sunucuya ulaşılamadı; yenilemenin başlayıp başlamadığı bilinmiyor. Bağlantıyı kontrol edin.' };
    }
    if (response.status === 202) {
        return { ok: true, message: 'Site yenileniyor. Statik sayfalar ve site haritası birkaç dakika içinde güncellenir; ilerlemeyi Vercel panelinden izleyebilirsiniz.' };
    }
    if (response.status === 404) {
        return { ok: false, message: 'Yenileme servisi bu ortamda çalışmıyor; canlı sitedeki panelden deneyin.' };
    }
    const body = await response.json().catch(() => null);
    return { ok: false, message: MESSAGES[body?.error] ?? `Site yenilenemedi (hata ${response.status}).` };
}
