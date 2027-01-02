// GitHub Pages önizlemesi: sitenin aynısı, ama sunucuya hiç bağlanmaz; her şey onizleme/sahte.js'teki uydurma veriden gelir.
// Canlı site bu dosyayı kullanmaz. Derlemek için: npm run onizleme
import { copyFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const yol = p => fileURLToPath(new URL(p, import.meta.url));

// Kaynakta değişmesi gerekenler. Aranan metin bulunamazsa derleme durur: yoksa gerçek bir bağlantı fark edilmeden sızabilir.
const DEGISIM = {
    'src/api.js': [
        ["'https://github.com/vuluvulu1/vulu-launcher/releases/latest'", "'#'"],
        ["'curl -fsSL https://vuluvulu.com.tr/releases/rs/install.sh | sh'", "'(önizlemede kapalı)'"],
    ],
    'src/Alt.jsx': [["'vuluvulu'", "'ornek'"], ['https://github.com/vuluvulu1', 'https://github.com']],
    'src/seo.js': [['index: true', 'index: false']],
    'index.html': [
        ['src="/src/main.jsx"', 'src="/onizleme/main.jsx"'],
        ['<title>vulu</title>', '<title>vulu (önizleme)</title>\n    <meta name="robots" content="noindex" />'],
        ['    <meta property="og:url" content="https://vuluvulu.com.tr/" />\n', ''],
    ],
};
function degistir(metin, dosya) {
    for (const [eski, yeni] of DEGISIM[dosya]) {
        if (!metin.includes(eski)) throw new Error(`onizleme: ${dosya} içinde bulunamadı: ${eski}`);
        metin = metin.replaceAll(eski, yeni);
    }
    return metin;
}

export default defineConfig({
    root: yol('..'),
    base: process.env.BASE_PATH || '/vulu-web/',
    plugins: [
        react(),
        {
            name: 'onizleme',
            enforce: 'pre',
            // Mesajların şifrelemesi yerine düz metin: örnek mesajların gerçek anahtarı yok
            resolveId: kaynak => (kaynak.endsWith('/dm.js') ? yol('./dm.js') : null),
            transform(kod, id) {
                const dosya = id.split('?')[0].replace(yol('../'), '');
                return DEGISIM[dosya] && dosya !== 'index.html' ? { code: degistir(kod, dosya), map: null } : null;
            },
            transformIndexHtml: { order: 'pre', handler: (html, { path }) => (path.endsWith('kareler.html') ? html : degistir(html, 'index.html')) },
            // Pages bilmediği adreste 404.html'i açar; aynı sayfa konunca /hesap/harita gibi adresler de çalışır
            // Launcher görselinin önizlemedeki kopyasında gerçek kullanıcı adı yok
            writeBundle() {
                copyFileSync(yol('../dist-onizleme/index.html'), yol('../dist-onizleme/404.html'));
                copyFileSync(yol('./launcher.webp'), yol('../dist-onizleme/img/launcher-0.32.webp'));
            },
        },
    ],
    build: { outDir: yol('../dist-onizleme'), emptyOutDir: true },
    worker: { format: 'es' },
    server: { port: 5174, strictPort: true },
});
