import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AltSatir } from '../Alt.jsx';
import { asset } from '../api.js';
import { useGiris } from '../Giris.jsx';
import Icon from '../icons.jsx';
import Wordmark, { GLYPHS } from '../Wordmark.jsx';

const GECIS_MS = 2200;   // kraliyet.css'teki yürüyüşle aynı

/** Büyük yazı: harflerin bitiştiği yerlerde çizgiler üst üste binmesin diye yalnızca bütünün dış çizgisi görünür. */
function Yazi({ yanan }) {
    const harfler = GLYPHS.slice(0, 4);
    return (
        <svg viewBox="-3 -650 1320 670" aria-hidden="true">
            <defs>
                <linearGradient id="kr-altin" gradientUnits="userSpaceOnUse" x1="0" y1="-500" x2="1310" y2="0">
                    <stop offset="0" stopColor="#c9964a" /><stop offset=".48" stopColor="#f3d998" /><stop offset="1" stopColor="#bd873a" />
                </linearGradient>
                <mask id="kr-cizgi" maskUnits="userSpaceOnUse" x="-20" y="-670" width="1360" height="710">
                    <g fill="none" stroke="#fff" strokeWidth="9">{harfler.map((d, i) => <path key={i} d={d} />)}</g>
                    {harfler.map((d, i) => <path key={i} d={d} fill="#000" />)}
                </mask>
            </defs>
            {harfler.map((d, i) => <path key={i} d={d} className="cam" />)}
            <rect x="-20" y="-670" width="1360" height="710" fill="url(#kr-altin)" mask="url(#kr-cizgi)" />
            {harfler.map((d, i) => <path key={i} d={d} fill="url(#kr-altin)" stroke="url(#kr-altin)" strokeWidth="9" className={i < yanan ? 'dolu' : ''} />)}
        </svg>
    );
}

/**
 * Kraliyet giriş ekranı (deneme, /kraliyet): Kapi.jsx ile aynı yerleşim ve metinler, üst menü yok. Mum ışıklı bir şato
 * salonunun içinde altın "vulu"; yazdıkça harfler dolar, giriş olunca salonun sonundaki kapıya doğru yürünür.
 * Salon bu iş için modellenip ışın izlemeyle çizildi (public/img/kraliyet; sahnenin kaynağı scripts/salon.py).
 */
export default function Kraliyet() {
    const navigate = useNavigate();
    const [indirme, setIndirme] = useState(false);
    const [acildi, setAcildi] = useState(false);
    const orta = useRef(null);
    const giris = useGiris(() => setAcildi(true));
    const { username, setUsername, password, setPassword, busy, msg, sifre, ad, submit } = giris;
    const devam = indirme ? '/launcher' : '/hesap';

    useEffect(() => {
        if (!acildi) return undefined;
        const id = setTimeout(() => navigate(devam, { replace: true }), GECIS_MS);
        return () => clearTimeout(id);
    }, [acildi, devam, navigate]);

    function launcherSec(event) {
        if (event.ctrlKey || event.metaKey || event.shiftKey) return;   // yeni sekmede açmak isteyene karışma
        event.preventDefault();
        setIndirme(true);
        orta.current?.querySelector(ad ? 'input[type=password]' : 'input')?.focus();
    }

    const yanan = acildi ? 4 : (ad.length > 0) + (ad.length > 2) + (password.length > 0) + (password.length > 3);

    return (
        <section className={'kr' + (acildi ? ' acildi' : '')} aria-labelledby="kr-baslik">
            <picture className="kr-salon" aria-hidden="true">
                <source media="(max-aspect-ratio: 4/5)" srcSet={asset('img/kraliyet/salon-dik.webp')} width="960" height="2000" />
                <img src={asset('img/kraliyet/salon.webp')} alt="" width="2240" height="1400" fetchPriority="high" />
            </picture>
            <div className="kr-golge" aria-hidden="true" />
            <div className="kr-orta" ref={orta}>
                <h1 id="kr-baslik" className="kr-logo">
                    <Yazi yanan={yanan} />
                    <span className="sr-only">vulu, giriş yap</span>
                </h1>
                <form className="kr-form" onSubmit={submit} noValidate>
                    <label>
                        Kullanıcı adı
                        <input value={username} onChange={e => setUsername(e.target.value)} autoComplete="username" autoCapitalize="none" spellCheck="false" maxLength={32} readOnly={busy} />
                    </label>
                    <label>
                        Şifre
                        <input ref={sifre} type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" maxLength={200} readOnly={busy} />
                    </label>
                    <button disabled={busy}>{indirme ? 'Giriş yap ve indir' : 'Giriş yap'}</button>
                </form>
                <p className={'kr-durum' + (msg?.error ? ' hata' : '')} role={msg?.error ? 'alert' : 'status'}>
                    {msg?.text || <>Hesabın yok mu? <Link to="/kayit">Katılma isteği gönder</Link></>}
                </p>
                <Link to="/launcher" className={'kr-launcher' + (indirme ? ' secili' : '')} onClick={launcherSec}>
                    <img src={asset('img/launcher-0.32.webp')} alt="" width="1280" height="800" />
                    <span>
                        <Wordmark parca="tam" /><span className="sr-only">vulu Launcher</span>
                        <small role="status">{indirme ? 'Giriş yapınca indirebilirsin' : 'İndirmek için giriş yap'}</small>
                    </span>
                    <Icon name="download" size={22} />
                </Link>
            </div>
            <AltSatir />
        </section>
    );
}
