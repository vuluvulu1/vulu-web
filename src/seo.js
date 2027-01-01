// Sayfa başlıkları, açıklamalar ve arama motorları için yapılandırılmış veri (JSON-LD).
// Hem derleme sırasındaki ön çizim (scripts/prerender.mjs) hem de site içi gezinme (App.jsx) buradan okur.
// vulu kapalı bir topluluk: başlıklar ve açıklamalar kısa, tanıtım dili yok.

export const SITE_URL = 'https://vuluvulu.com.tr';
const OG_IMAGE = `${SITE_URL}/img/og-vulu.png`;
const LICENSE = 'https://www.gnu.org/licenses/agpl-3.0.html';

/** Arama motorlarına açık sayfalar; sitemap.xml ve ön çizim bu listeden üretilir. */
export const PUBLIC_PAGES = {
    '/': {
        title: 'vulu',
        description: 'vulu topluluğu. Üyeler launcher hesabıyla giriş yapar.',
        jsonLd: {
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: 'vulu',
            url: SITE_URL,
            inLanguage: 'tr',
        },
    },
    '/launcher': {
        title: 'vulu Launcher',
        description: 'vulu\'nun Minecraft launcher\'ı. Windows ve Linux için.',
        jsonLd: app({
            name: 'vulu Launcher',
            url: `${SITE_URL}/launcher`,
            category: 'GameApplication',
            os: 'Windows 10, Windows 11, Linux',
            image: `${SITE_URL}/img/logo-512.png`,
            screenshot: `${SITE_URL}/img/launcher-0.32.webp`,
            description: 'vulu\'nun Minecraft launcher\'ı.',
        }),
    },
    '/liderlik': {
        title: 'Liderlik – vulu',
        description: 'vulu sunucusunun liderlik tablosu.',
    },
};

function app({ name, url, category, os, image, screenshot, description }) {
    return {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name, url, description, image, screenshot,
        applicationCategory: category,
        operatingSystem: os,
        inLanguage: 'tr',
        license: LICENSE,
        author: { '@type': 'Organization', name: 'vulu', url: SITE_URL },
    };
}

/** Arama motorlarına kapalı uygulama sayfaları için genel başlıklar. */
const PRIVATE_TITLES = [
    [/^\/giris$/, 'Giriş yap – vulu'],
    [/^\/kraliyet\/?$/, 'vulu'],
    [/^\/kayit$/, 'Katıl – vulu'],
    [/^\/dogrula$/, 'E-posta doğrulama – vulu'],
    [/^\/hesap\/admin$/, 'Admin – vulu'],
    [/^\/hesap\/profil$/, 'Profil – vulu'],
    [/^\/hesap\/paketler/, 'Paketler – vulu'],
    [/^\/hesap\/mesajlar/, 'Mesajlar – vulu'],
    [/^\/hesap\/sunucu$/, 'Sunucu – vulu'],
    [/^\/hesap\/akis$/, 'Akış – vulu'],
    [/^\/hesap\/liderlik$/, 'Liderlik – vulu'],
    [/^\/hesap\/arkadaslar$/, 'Arkadaşlar – vulu'],
    [/^\/hesap\/geri-bildirim$/, 'Geri bildirim – vulu'],
    [/^\/hesap\/harita$/, 'Harita – vulu'],
    [/^\/hesap\/?$/, 'Hoş geldin – vulu'],
    [/^\/hesap/, 'Hesabım – vulu'],
    [/^\/u\/([^/]+)$/, m => `${decodeURIComponent(m[1])} – vulu`],
];

/** Bir adresin başlığı, açıklaması ve dizine eklenip eklenmeyeceği. */
export function pageMeta(pathname) {
    const page = PUBLIC_PAGES[pathname];
    if (page) return { ...page, canonical: SITE_URL + (pathname === '/' ? '/' : pathname), index: true, image: OG_IMAGE };
    for (const [re, title] of PRIVATE_TITLES) {
        const m = pathname.match(re);
        if (m) return { title: typeof title === 'function' ? title(m) : title, index: false };
    }
    return { title: 'Sayfa bulunamadı – vulu', index: false };
}
