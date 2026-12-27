// vulu-api istemcisi. Site veritabanına doğrudan bağlanmaz; launcher'la aynı API'yi kullanır,
// böylece hesaplar, kayıt istekleri ve kurallar tek yerde kalır.

// API sitenin yanında, aynı sunucuda /api altında durur (CORS gerekmez). Geliştirirken Vite /api'yi sunucuya yönlendirir.
export const API_URL = (import.meta.env.VITE_API_URL || import.meta.env.BASE_URL + 'api').replace(/\/$/, '');

/** public/ klasöründeki bir dosyanın adresi; site alt klasörde yayınlansa da doğru çalışır. */
export const asset = path => import.meta.env.BASE_URL + path;

// İndirme düğmeleri API'nin sayacından geçer: sayaç artar, sonra /releases/ altındaki dosyaya yönlendirilir.
// (Launcher kendi güncellemelerini doğrudan /releases/'ten alır; onlar sayılmaz.)
export const DOWNLOAD_URL = `${API_URL}/download/windows`;
// Yedek: her sürüm GitHub'a da yüklenir; vulu sunucusundan indirme takılırsa oradan indirilir (dosya adları sürümlü,
// bu yüzden son sürümün sayfası)
export const GITHUB_DOWNLOAD_URL = 'https://github.com/vuluvulu1/vulu-launcher/releases/latest';
// Linux: kendini kuran tek dosya; çalıştırınca launcher'ı ~/.local/share/vulu altına kurar. Tek satırlık kurulum da var.
export const LINUX_DOWNLOAD_URL = `${API_URL}/download/linux`;
export const LINUX_GITHUB_DOWNLOAD_URL = GITHUB_DOWNLOAD_URL;
export const LINUX_SETUP_FILE = 'vulu-x86_64';
export const LINUX_INSTALL_COMMAND = 'curl -fsSL https://vuluvulu.com.tr/releases/rs/install.sh | sh';

/** Ziyaretçi Linux masaüstünden mi geliyor? (Android de Linux der; o sayılmaz.) */
export function isLinuxDesktop() {
    if (typeof navigator === 'undefined') return false;
    const platform = navigator.userAgentData?.platform || navigator.platform || '';
    const agent = navigator.userAgent || '';
    if (/android/i.test(agent) || /android/i.test(platform)) return false;
    return /linux/i.test(platform) || (/linux|x11/i.test(agent) && !/windows|mac os|cros/i.test(agent));
}


const TOKEN_KEY = 'vulu.token';

export function getToken() {
    try { return localStorage.getItem(TOKEN_KEY); } catch { return null; }
}

export function setToken(token) {
    try {
        if (token) localStorage.setItem(TOKEN_KEY, token);
        else localStorage.removeItem(TOKEN_KEY);
    } catch { /* gizli pencerede oturum yalnızca bu sekmede kalır */ }
}

export class ApiError extends Error {
    constructor(message, status) {
        super(message);
        this.status = status;
    }
}

/**
 * JSON isteği. Bağlantı yavaşsa ya da sunucu yeniden başlıyorsa istek uzun sürebilir;
 * `onSlow` o durumda kullanıcıya açıklama göstermek için birkaç saniye sonra çağrılır.
 */
export async function request(path, { method = 'GET', body, raw, auth = false, onSlow, base = API_URL } = {}) {
    const headers = {};
    if (raw) headers['Content-Type'] = raw.type || 'application/octet-stream';
    else if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (auth) {
        const token = getToken();
        if (token) headers.Authorization = `Bearer ${token}`;
    }

    const slowTimer = onSlow ? setTimeout(onSlow, 4000) : null;
    let res;
    try {
        res = await fetch(base + path, {
            method,
            headers,
            body: raw || (body === undefined ? undefined : JSON.stringify(body)),
        });
    } catch {
        throw new ApiError('Sunucuya ulaşılamadı. İnternet bağlantını kontrol edip tekrar dene.', 0);
    } finally {
        clearTimeout(slowTimer);
    }

    const data = await res.json().catch(() => null);
    if (!res.ok) throw new ApiError(data?.error || `Sunucu hatası (${res.status}).`, res.status);
    return data;
}

export const api = {
    ping: opts => request('/ping', opts),
    login: (username, password, opts) => request('/auth/login', { method: 'POST', body: { username, password }, ...opts }),
    register: (username, email, password, opts) => request('/auth/register', { method: 'POST', body: { username, email, password }, ...opts }),
    verifyEmail: token => request('/auth/verify-email', { method: 'POST', body: { token } }),
    resendVerification: email => request('/auth/resend-verification', { method: 'POST', body: { email } }),
    fixRegistrationEmail: (username, password, email) => request('/auth/registration/email', { method: 'POST', body: { username, password, email } }),
    me: () => request('/users/me', { auth: true }),
    /** Herkese açık sayılar: üye, paket, ekran görüntüsü, çevrimiçi ve oyunda olanlar. */
    stats: () => request('/stats'),
    avatarUrl: (username, version) => `${API_URL}/users/${encodeURIComponent(username)}/avatar?v=${version}`,

    users: () => request('/users', { auth: true }),
    /** Şu an çevrimiçi olanlar; durum sunucusuna ulaşılamazsa null. */
    presence: () => request('/users/presence', { auth: true }).catch(() => null),
    announcement: () => request('/announcements', { auth: true }).then(d => d.announcement),

    // Arkadaşlar: { friends, incoming, outgoing } kullanıcı adları
    friends: () => request('/friends', { auth: true }),
    requestFriend: username => request('/friends/requests', { method: 'POST', body: { username }, auth: true }),
    acceptFriend: username => request(`/friends/requests/${encodeURIComponent(username)}/accept`, { method: 'POST', auth: true }),
    /** Gelen isteği reddeder ya da gönderileni geri alır. */
    dropFriendRequest: username => request(`/friends/requests/${encodeURIComponent(username)}`, { method: 'DELETE', auth: true }),
    removeFriend: username => request(`/friends/${encodeURIComponent(username)}`, { method: 'DELETE', auth: true }),

    packs: () => request('/packs', { auth: true }),
    packCoverUrl: pack => `${API_URL}/packs/${pack.id}/cover?v=${pack.revision}`,

    shots: (before, author) => {
        const q = new URLSearchParams();
        if (before) q.set('before', before);
        if (author) q.set('author', author);
        return request('/shots' + (q.size ? `?${q}` : ''), { auth: true });
    },
    shotComments: id => request(`/shots/${id}/comments`, { auth: true }),
    addComment: (id, text) => request(`/shots/${id}/comments`, { method: 'POST', body: { text }, auth: true }),
    deleteComment: (id, commentId) => request(`/shots/${id}/comments/${commentId}`, { method: 'DELETE', auth: true }),
    likeShot: (id, like) => request(`/shots/${id}/like`, { method: 'POST', body: { like }, auth: true }),
    shotImagePath: (id, size) => `/shots/${id}/${size}`,
    shot: id => request(`/shots/${id}`, { auth: true }),
    /** { image, thumb } base64 (WebP ya da JPEG), caption, packName, packId, width, height */
    postShot: body => request('/shots', { method: 'POST', body, auth: true }),
    deleteShot: id => request(`/shots/${id}`, { method: 'DELETE', auth: true }),
    /** Ekran görüntülerine since'ten beri gelen beğeni ve yorumlar: { events, now } */
    shotEvents: since => request(`/shots/events?since=${encodeURIComponent(since)}`, { auth: true }),

    /** Launcher'ın Sunucular penceresindeki liste (açık mı, kaç kişi var bilgisi launcher'ın kendi yoklamasıdır, burada yok). */
    servers: () => request('/servers', { auth: true }),
    /** Oyun içi sohbet: { messages: [{ seq, at, kind, name, text }], seq, more }. at: { after } ya da { before } */
    serverChat: (id, at = {}) => request(`/servers/${id}/chat?${new URLSearchParams(at)}`, { auth: true }),
    sendServerChat: (id, text) => request(`/servers/${id}/chat`, { method: 'POST', body: { text }, auth: true }),

    // Canlı harita: karolar 512 px, giriş ister (fetchAuthImage ile alınır)
    mapInfo: () => request('/map/info', { auth: true }),
    mapPlayers: () => request('/map/players', { auth: true }),
    mapTilePath: (dim, zoom, x, z) => `/map/tile/${dim}/${zoom}/${x}/${z}`,

    // vulu Radyo
    songs: () => request('/radio/songs', { auth: true }).then(d => d.songs),
    songPath: id => `/radio/songs/${id}/file`,

    // Direkt mesajlar: içerik burada hep şifrelidir (dm.js çözer)
    myMessageKey: () => request('/messages/keys/me', { auth: true }),
    putMessageKey: body => request('/messages/keys/me', { method: 'PUT', body, auth: true }),
    messageKey: username => request(`/messages/keys/${encodeURIComponent(username)}`, { auth: true }),
    conversations: () => request('/messages/conversations', { auth: true }),
    messagesWith: (username, before) => request(`/messages/with/${encodeURIComponent(username)}${before ? `?before=${encodeURIComponent(before)}` : ''}`, { auth: true }),
    messageUpdates: since => request('/messages/updates' + (since ? `?since=${encodeURIComponent(since)}` : ''), { auth: true }),
    sendMessage: body => request('/messages', { method: 'POST', body, auth: true }),
    readMessages: username => request(`/messages/with/${encodeURIComponent(username)}/read`, { method: 'POST', auth: true }),
    deleteMessage: id => request(`/messages/${id}`, { method: 'DELETE', auth: true }),

    // Profiller
    profile: username => request(`/users/${encodeURIComponent(username)}`, { auth: true }),
    bannerUrl: (username, version) => `${API_URL}/users/${encodeURIComponent(username)}/banner?v=${version}`,
    skinUrl: hash => `${API_URL}/yggdrasil/textures/${hash}`,
    setBio: bio => request('/users/me', { method: 'PUT', body: { bio }, auth: true }),
    setAvatar: file => request('/users/me/avatar', { method: 'PUT', raw: file, auth: true }),
    removeAvatar: () => request('/users/me/avatar', { method: 'DELETE', auth: true }),
    setBanner: file => request('/users/me/banner', { method: 'PUT', raw: file, auth: true }),
    removeBanner: () => request('/users/me/banner', { method: 'DELETE', auth: true }),
    setSkin: (file, model) => request(`/users/me/skin?model=${model}`, { method: 'PUT', raw: file, auth: true }),
    setSkinModel: model => request('/users/me/skin/model', { method: 'PUT', body: { model }, auth: true }),
    removeSkin: () => request('/users/me/skin', { method: 'DELETE', auth: true }),
    // Dolap (kayıtlı skinler), seviye/sezon, vulu Pelerinleri ve liderlik tablosu (herkese açık)
    wardrobe: () => request('/users/me/wardrobe', { auth: true }),
    wearSkin: hash => request(`/users/me/wardrobe/${hash}`, { method: 'PUT', body: { apply: true }, auth: true }),
    removeFromWardrobe: hash => request(`/users/me/wardrobe/${hash}`, { method: 'DELETE', auth: true }),
    progress: username => request(username ? `/progress/user/${encodeURIComponent(username)}` : '/progress/me', { auth: true }),
    setCape: key => request('/progress/me/cape', { method: 'PUT', body: { key }, auth: true }),
    leaderboard: period => request(`/progress/leaderboard?period=${period}`),

    // Geri bildirim: pack = paket kimliği ya da 'general'
    feedback: pack => request(`/feedback?pack=${encodeURIComponent(pack)}`, { auth: true }),
    feedbackCounts: () => request('/feedback/counts', { auth: true }),
    sendFeedback: (pack, kind, text) => request('/feedback', { method: 'POST', body: { pack, kind, text }, auth: true }),
    updateFeedback: (id, changes) => request(`/feedback/${id}`, { method: 'PATCH', body: changes, auth: true }),
    deleteFeedback: id => request(`/feedback/${id}`, { method: 'DELETE', auth: true }),

    // Admin
    registrations: () => request('/admin/registrations', { auth: true }),
    approveRegistration: id => request(`/admin/registrations/${id}/approve`, { method: 'POST', auth: true }),
    rejectRegistration: id => request(`/admin/registrations/${id}/reject`, { method: 'POST', auth: true }),
    adminUsers: () => request('/admin/users', { auth: true }),
    updateUser: (id, changes) => request(`/admin/users/${id}`, { method: 'PATCH', body: changes, auth: true }),
    deleteUser: id => request(`/admin/users/${id}`, { method: 'DELETE', auth: true }),
    storage: () => request('/admin/storage', { auth: true }),
    postAnnouncement: (text, hours) => request('/announcements', { method: 'POST', body: { text, hours }, auth: true }),
    deleteAnnouncement: id => request(`/announcements/${id}`, { method: 'DELETE', auth: true }),
};

/**
 * Giriş gerektiren bir dosyayı (resim, harita karosu, şarkı) indirip tarayıcıda gösterilebilecek bir adres (blob:) döndürür.
 * <img> etiketi Authorization başlığı gönderemediği için ekran görüntüleri bu yolla yüklenir.
 */
export async function fetchAuthImage(path) {
    const res = await fetch(API_URL + path, { headers: { Authorization: `Bearer ${getToken()}` } });
    if (!res.ok) throw new ApiError('Dosya yüklenemedi.', res.status);
    return URL.createObjectURL(await res.blob());
}

const githubCache = new Map();

/** GitHub'daki son sürüm: etiket, tarih ve (eşleşen) indirme dosyası. Alınamazsa null. */
export function githubRelease(repo, assetPattern) {
    if (!githubCache.has(repo)) {
        githubCache.set(repo, fetch(`https://api.github.com/repos/vuluvulu1/${repo}/releases/latest`)
            .then(res => (res.ok ? res.json() : null))
            .catch(() => null));
    }
    return githubCache.get(repo).then(data => {
        if (!data) return null;
        const file = (data.assets || []).find(a => assetPattern.test(a.name));
        return {
            tag: data.tag_name,
            publishedAt: data.published_at,
            pageUrl: data.html_url,
            notes: data.body || '',
            download: file ? { url: file.browser_download_url, name: file.name, size: file.size } : null,
        };
    });
}

/** Sunucudaki son sürümün etiketi (ör. "v0.31.0"; yeni launcher'ın Windows beslemesi); alınamazsa null. */
export async function latestRelease() {
    try {
        const res = await fetch(asset('releases/rs/vulu-windows.json'));
        if (!res.ok) return null;
        const data = await res.json();
        return { tag: `v${data.version}`, publishedAt: data.publishedAt, notes: data.notes || '' };
    } catch {
        return null;
    }
}
