import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth.jsx';
import { Avatar } from '../../components.jsx';
import Icon from '../../icons.jsx';
import { useMessagePolling, useMessages } from '../../mesaj.js';
import { useFriends } from '../../social.js';
import { TemaArkaPlan } from '../../tema.jsx';
import Wordmark from '../../Wordmark.jsx';
import WorldMap from './Map.jsx';

// Üye bölümü oyunun kendisi gibi dizilir: altta hotbar, harita sekmesinde tam ekran canlı harita. Öteki bölümler günün
// temasının önünde envanter gibi bir pencerede açılır. İlk sekme karşılama ekranıdır; pencereler Esc ile ona döner,
// hotbar 1–8 tuşlarıyla da çalışır.

const KARSILAMA = /^\/hesap\/?$/;
const HARITA = /^\/hesap\/harita\/?$/;

const BOLMELER = [
    { to: '/hesap', ad: 'Ana sayfa', icon: 'home', end: true },
    { to: '/hesap/harita', ad: 'Harita', icon: 'map' },
    { to: '/hesap/akis', ad: 'Akış', icon: 'image' },
    { to: '/hesap/mesajlar', ad: 'Mesajlar', icon: 'chat' },
    { to: '/hesap/sunucu', ad: 'Sunucu', icon: 'server' },
    { to: '/hesap/arkadaslar', ad: 'Arkadaşlar', icon: 'users' },
    { to: '/hesap/paketler', ad: 'Paketler', icon: 'box' },
    { to: '/hesap/liderlik', ad: 'Liderlik', icon: 'trophy' },
];

// Pencerenin başlığı ve kısa açıklaması; burada olmayan sayfa (profil, paket ayrıntısı) kendi başlığını çizer
const BASLIKLAR = [
    [/^\/hesap\/akis$/, 'Akış'],
    [/^\/hesap\/mesajlar/, 'Mesajlar'],
    [/^\/hesap\/sunucu$/, 'Sunucu'],
    [/^\/hesap\/arkadaslar$/, 'Arkadaşlar'],
    [/^\/hesap\/paketler$/, 'Paketler', 'Kurmak için launcher\'da Paket ekle\'yi aç, vulu Packs\'ten seç.'],
    [/^\/hesap\/geri-bildirim$/, 'Geri bildirim'],
    [/^\/hesap\/admin$/, 'Admin'],
    [/^\/hesap\/liderlik$/, 'Liderlik'],
];

export default function Uye({ children, sayfa }) {
    const { pathname } = useLocation();
    const { user } = useAuth();
    const [haritaVar, setHaritaVar] = useState(false);
    const evde = HARITA.test(pathname);
    useMessagePolling(user.username);
    useTuslar(!evde && !KARSILAMA.test(pathname));

    return (
        <div className={'uye' + (evde ? ' evde' : '') + (haritaVar ? ' haritali' : '')}>
            <TemaArkaPlan karartma={false} />
            <WorldMap acik={evde} onHazir={setHaritaVar} />
            <header className="uye-ust">
                <Link to="/hesap" className="brand" aria-label="vulu ana sayfa"><Wordmark /></Link>
                <div className="uye-sag"><HesapMenusu /></div>
            </header>
            <main id="main">
                {evde ? children : <Pencere key={sayfa} pathname={pathname}>{children}</Pencere>}
            </main>
            <Hotbar />
        </div>
    );
}

function Pencere({ pathname, children }) {
    const karsilama = KARSILAMA.test(pathname);
    const [, baslik, aciklama] = BASLIKLAR.find(([re]) => re.test(pathname)) || [];
    return (
        <section className="pencere">
            {!karsilama && <header className={'pencere-ust' + (baslik ? '' : ' bassiz')}>
                {baslik && <h1 className="t-baslik">{baslik}</h1>}
                {aciklama && <p>{aciklama}</p>}
                <Link to="/hesap" className="icon-btn pencere-kapat" aria-label="Kapat, ana sayfaya dön" title="Kapat (Esc)"><Icon name="x" size={22} /></Link>
            </header>}
            <div className="pencere-ic">{children}</div>
        </section>
    );
}

/** 1–8 hotbar'daki bölümü açar, Esc pencereyi kapatır. Yazı yazarken ve açık bir iletişim kutusu varken karışmaz. */
function useTuslar(kapanir) {
    const navigate = useNavigate();
    useEffect(() => {
        const bas = e => {
            if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
            if (e.target.closest?.('input, textarea, select, [contenteditable]') || document.querySelector('dialog[open], .menu[open]')) return;
            const bolme = /^[1-9]$/.test(e.key) && BOLMELER[e.key - 1];
            if (bolme) navigate(bolme.to);
            else if (e.key === 'Escape' && kapanir) navigate('/hesap');
        };
        // Yakalama aşamasında: Esc menüyü kapatırken pencere de kapanmasın
        document.addEventListener('keydown', bas, true);
        return () => document.removeEventListener('keydown', bas, true);
    }, [kapanir, navigate]);
}

function Hotbar() {
    const friends = useFriends();
    const { unread } = useMessages();
    const sayi = { '/hesap/mesajlar': [unread, 'okunmamış mesaj'], '/hesap/arkadaslar': [friends?.incoming.length || 0, 'yeni istek'] };
    return (
        <nav className="hotbar" aria-label="Ana menü">
            {BOLMELER.map((b, i) => {
                const [n, ne] = sayi[b.to] || [0];
                return (
                    <NavLink key={b.to} to={b.to} end={b.end}>
                        <kbd aria-hidden="true">{i + 1}</kbd>
                        <Icon name={b.icon} size={26} />
                        <span>{b.ad}</span>
                        {n > 0 && <span className="num" aria-label={`${n} ${ne}`}>{n}</span>}
                    </NavLink>
                );
            })}
        </nav>
    );
}

/** Sağ üstteki kullanıcı menüsü: profil, geri bildirim, admin ve çıkış. Dışarı tıklayınca ya da sayfa değişince kapanır. */
function HesapMenusu() {
    const { user, logout } = useAuth();
    const ref = useRef(null);
    const { pathname } = useLocation();

    useEffect(() => { ref.current?.removeAttribute('open'); }, [pathname]);
    useEffect(() => {
        const close = e => { if (ref.current?.open && !ref.current.contains(e.target)) ref.current.removeAttribute('open'); };
        const esc = e => { if (e.key === 'Escape') ref.current?.removeAttribute('open'); };
        document.addEventListener('click', close);
        document.addEventListener('keydown', esc);
        return () => { document.removeEventListener('click', close); document.removeEventListener('keydown', esc); };
    }, []);

    return (
        <details className="menu" ref={ref}>
            <summary aria-label="Hesap menüsü">
                <Avatar username={user.username} version={user.avatarVersion} size={32} />
                <span className="menu-name">{user.username}</span>
                <Icon name="chevron" size={16} />
            </summary>
            <div className="menu-panel">
                <Link to={`/u/${user.username}`} className="menu-me">
                    <Avatar username={user.username} version={user.avatarVersion} size={40} />
                    <span><b>{user.username}</b><small>Profilini gör ve düzenle</small></span>
                </Link>
                <Link to="/hesap/geri-bildirim"><Icon name="comment" size={18} />Geri bildirim</Link>
                {user.isAdmin && <Link to="/hesap/admin"><Icon name="shield" size={18} />Admin</Link>}
                <Link to="/launcher"><Icon name="download" size={18} />Launcher'ı indir</Link>
                <hr />
                <button type="button" onClick={logout}><Icon name="logout" size={18} />Çıkış yap</button>
            </div>
        </details>
    );
}
