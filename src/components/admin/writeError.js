const UNKNOWN_RESULT_CODES = ['project/write-unknown', 'unknown', 'unavailable', 'deadline-exceeded', 'internal'];

/**
 * Turkish message for a failed admin write. A timeout or a dropped connection
 * does not prove that Firestore rejected the write, so it is never called a failure.
 */
export function describeWriteError(action, error) {
    if (UNKNOWN_RESULT_CODES.includes(error?.code)) {
        return `${action} sonucu bilinmiyor: Firestore’dan yanıt alınamadı, işlem tamamlanmış olabilir. Bağlantıyı kontrol edip “Listeyi yenile” ile sonucu görün. Aynı işlemi tekrarlamak kopya oluşturmaz.`;
    }
    if (error?.code === 'permission-denied') {
        return `${action} başarısız: Firestore kuralları işlemi reddetti. Yönetici yetkisini ve alanları kontrol edin.`;
    }
    if (['aborted', 'failed-precondition', 'already-exists', 'invalid-argument'].includes(error?.code)) {
        return `${action} başarısız: Kayıt başka bir sekmede değişmiş veya bir alan geçersiz olabilir. Listeyi yenileyip yeniden deneyin.`;
    }
    return `${action} başarısız: ${error?.message || 'Beklenmeyen hata.'}`;
}
