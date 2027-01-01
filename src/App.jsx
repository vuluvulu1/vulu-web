import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AltSatir } from './Alt.jsx';
import { api } from './api.js';
import { useAuth } from './auth.jsx';
import Sancak from './Sancak.jsx';
import { TemaKutu } from './tema.jsx';
import Kapi from './pages/Kapi.jsx';
import Kraliyet from './pages/Kraliyet.jsx';
import Launcher from './pages/Launcher.jsx';
import Register from './pages/Register.jsx';
import AccountLayout from './pages/account/Layout.jsx';
import Uye from './pages/account/Uye.jsx';
import Home from './pages/account/Home.jsx';
import Harita from './pages/account/Harita.jsx';
import Feed from './pages/account/Feed.jsx';
import Friends from './pages/account/Friends.jsx';
import Messages from './pages/account/Messages.jsx';
import Server from './pages/account/Server.jsx';
import Packs from './pages/account/Packs.jsx';
import PackDetail from './pages/account/PackDetail.jsx';
import Feedback from './pages/account/Feedback.jsx';
import Admin from './pages/account/Admin.jsx';
import UserProfile from './pages/UserProfile.jsx';
import Leaderboard from './pages/Leaderboard.jsx';
import NotFound from './pages/NotFound.jsx';
import Verify from './pages/Verify.jsx';
import { pageMeta } from './seo.js';

export default function App() {
    const { pathname } = useLocation();
    const { status } = useAuth();

    // API'yi önceden ısıt: kullanıcı formu doldururken bağlantı hazır olsun
    useEffect(() => { api.ping().catch(() => {}); }, []);
    useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
    useEffect(() => { applyMeta(pageMeta(pathname)); }, [pathname]);

    const sayfalar = (
        <Routes>
            <Route path="/" element={<Kapi />} />
            <Route path="/launcher" element={<Launcher />} />
            <Route path="/giris" element={<Kapi />} />
            <Route path="/kraliyet" element={<Kraliyet />} />
            <Route path="/kayit" element={<Register />} />
            <Route path="/dogrula" element={<Verify />} />
            <Route path="/hesap" element={<AccountLayout />}>
                <Route index element={<Home />} />
                <Route path="akis" element={<Feed />} />
                <Route path="mesajlar/:username?" element={<Messages />} />
                <Route path="sunucu" element={<Server />} />
                <Route path="harita" element={<Harita />} />
                <Route path="arkadaslar" element={<Friends />} />
                <Route path="ekran-goruntuleri" element={<Navigate to="/hesap/akis" replace />} />
                <Route path="paketler" element={<Packs />} />
                <Route path="paketler/:id" element={<PackDetail />} />
                <Route path="liderlik" element={<Leaderboard uye />} />
                <Route path="geri-bildirim" element={<Feedback />} />
                <Route path="profil" element={<OwnProfile />} />
                <Route path="admin" element={<Admin />} />
            </Route>
            <Route path="/u/:username" element={<UserProfile />} />
            <Route path="/liderlik" element={<Leaderboard />} />
            <Route path="*" element={<NotFound />} />
        </Routes>
    );

    // Üye sayfaları haritalı iskelette açılır; oturum sorulurken o sayfalarda yalnızca tema görünür
    const uyeSayfasi = /^\/(hesap|u)(\/|$)/.test(pathname);
    if (uyeSayfasi && status === 'loading') return <TemaKutu><span className="sr-only">Yükleniyor</span></TemaKutu>;
    if (uyeSayfasi && status === 'in') return <><a className="skip" href="#main">İçeriğe geç</a><Uye sayfa={pageKey(pathname)}>{sayfalar}</Uye></>;
    return (
        <div className="genel">
            <a className="skip" href="#main">İçeriğe geç</a>
            {!KRALIYET.test(pathname) && <Sancak />}
            <main id="main">
                {/* Her sayfa değişiminde içerik yumuşakça belirir */}
                <div className="page-enter" key={pageKey(pathname)}>{sayfalar}</div>
            </main>
            {!KAPI.test(pathname) && !KRALIYET.test(pathname) && <AltSatir />}
        </div>
    );
}

/** Giriş ekranı (Kapi.jsx): alt satırı kendi içinde çizer. */
const KAPI = /^\/(giris\/?)?$/;

/** Kraliyet giriş ekranı denemesi: üst menüsü yok, alt satırı kendi içinde. */
const KRALIYET = /^\/kraliyet\/?$/;

/** Geçiş animasyonu için sayfanın kimliği. Yazışmalar arasında geçerken kişi listesi yeniden kurulmasın diye mesajlar tek sayfa sayılır. */
const pageKey = pathname => pathname.replace(/^(\/hesap\/mesajlar)\/.*/, '$1').replace(/\/$/, '') || '/';

/** Eski "Profil" sekmesinin adresi: artık profil kendi sayfasında düzenleniyor. */
function OwnProfile() {
    const { user } = useAuth();
    return <Navigate to={`/u/${user.username}`} replace />;
}

/**
 * Site içinde gezinirken sayfa başlığını, açıklamayı, kanonik adresi ve dizinleme kuralını günceller.
 * İlk yüklemede bunlar zaten ön çizilmiş HTML'de vardır (scripts/prerender.mjs).
 */
function applyMeta(meta) {
    document.title = meta.title;
    const set = (selector, create, attr, value) => {
        let el = document.head.querySelector(selector);
        if (value == null) { el?.remove(); return; }
        if (!el) { el = create(); document.head.appendChild(el); }
        el.setAttribute(attr, value);
    };
    const metaTag = (name, prop) => () => { const m = document.createElement('meta'); m.setAttribute(prop ? 'property' : 'name', name); return m; };
    set('meta[name="description"]', metaTag('description'), 'content', meta.description ?? null);
    set('meta[property="og:title"]', metaTag('og:title', true), 'content', meta.index ? meta.title : null);
    set('meta[property="og:description"]', metaTag('og:description', true), 'content', meta.description ?? null);
    set('meta[property="og:url"]', metaTag('og:url', true), 'content', meta.canonical ?? null);
    set('meta[name="robots"]', metaTag('robots'), 'content', meta.index ? null : 'noindex');
    set('link[rel="canonical"]', () => { const l = document.createElement('link'); l.rel = 'canonical'; return l; }, 'href', meta.canonical ?? null);
}
