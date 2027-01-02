import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AltSatir } from '../Alt.jsx';
import { asset } from '../api.js';
import { useGiris } from '../Giris.jsx';
import Icon from '../icons.jsx';
import Wordmark, { GLYPHS } from '../Wordmark.jsx';

const GECIS_MS = 2200;   // kraliyet.css'teki geçişle aynı

/** Büyük yazı: harflerin bitiştiği yerlerde çizgiler üst üste binmesin diye yalnızca bütünün dış çizgisi görünür. */
function Yazi({ yanan }) {
    const harfler = GLYPHS.slice(0, 4);
    return (
        <svg viewBox="-3 -650 1320 670" aria-hidden="true">
            <defs>
                <linearGradient id="kr-altin" gradientUnits="userSpaceOnUse" x1="0" y1="-500" x2="1310" y2="0">
                    <stop offset="0" className="y1" /><stop offset=".48" className="y2" /><stop offset="1" className="y3" />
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

// Bu temaların sahnesi beğenilmedi; yerlerini yeni dünyalar aldı. Onaylanırsa sitedeki temalar da bu adlara çevrilir.
const YERINE = { marki: 'katedral', plak: 'okyanus', serigrafi: 'lav', riso: 'firtina' };
const TEMASIZ = ['sato', ...Object.values(YERINE)];   // sitede henüz teması olmayan sahneler

/** Günün temasının hareketli sahnesi (src/sahne). Ayrı yüklenir; WebGL yoksa temanın düz zemini kalır. */
function Sahne({ ad, yanan, acildi }) {
    const tuval = useRef(null);
    const sahne = useRef(null);
    const isik = useRef(0);
    isik.current = yanan / 4;

    useEffect(() => {
        if (!ad) return undefined;
        let bitti = false;
        const dik = window.innerWidth / window.innerHeight < .8;
        import('../sahne/cizer.js').then(({ sahneCiz }) => {
            if (bitti) return;
            sahne.current = sahneCiz(tuval.current, ad, ad === 'sato' ? asset(`img/kraliyet/salon${dik ? '-dik' : ''}.webp`) : undefined);
            sahne.current?.isik(isik.current);
        }).catch(() => { /* sahne yüklenmezse düz zemin kalır, giriş çalışır */ });
        return () => { bitti = true; sahne.current?.kapat(); sahne.current = null; };
    }, [ad]);
    useEffect(() => { sahne.current?.isik(yanan / 4); }, [yanan]);
    useEffect(() => { if (acildi) sahne.current?.gir(); }, [acildi]);

    return <canvas key={ad} ref={tuval} className="kr-sahne" aria-hidden="true" />;
}

/**
 * Hareketli giriş ekranı (deneme, /kraliyet): Kapi.jsx ile aynı yerleşim ve metinler, üst menü yok. Arkada günün
 * temasının sahnesi oynar; yazdıkça harfler dolar ve sahne aydınlanır, giriş olunca sahne hızlanıp içine çeker.
 * ?tema=neon gibi bir temayı, ?tema=sato, katedral, okyanus, lav ve firtina yeni dünyaları açar.
 */
export default function Kraliyet({ tema }) {
    const navigate = useNavigate();
    const [indirme, setIndirme] = useState(false);
    const [acildi, setAcildi] = useState(false);
    const [secilen, setSecilen] = useState(null);
    const orta = useRef(null);
    const giris = useGiris(() => setAcildi(true));
    const { username, setUsername, password, setPassword, busy, msg, sifre, ad, submit } = giris;
    const devam = indirme ? '/launcher' : '/hesap';

    // Sunucunun hazırladığı HTML temayı bilmez; sahne adı ancak tarayıcıda okunur
    useEffect(() => {
        const istenen = new URLSearchParams(window.location.search).get('tema');
        const gunun = document.documentElement.dataset.tema || 'serigrafi';
        setSecilen(TEMASIZ.includes(istenen) ? istenen : YERINE[gunun] || gunun);
    }, []);
    const sahne = tema || secilen;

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
        <section className={'kr' + (acildi ? ' acildi' : '')} data-sahne={sahne || undefined} aria-labelledby="kr-baslik">
            <Sahne ad={sahne} yanan={yanan} acildi={acildi} />
            <div className="kr-orta" ref={orta}>
                <h1 id="kr-baslik" className="kr-logo">
                    <Yazi yanan={yanan} />
                    <span className="sr-only">vulu, giriş yap</span>
                </h1>
                <form className="kr-form" onSubmit={submit} noValidate>
                    <label>
                        Kullanıcı adı
                        <span className="kr-kutu"><input value={username} onChange={e => setUsername(e.target.value)} autoComplete="username" autoCapitalize="none" spellCheck="false" maxLength={32} readOnly={busy} /></span>
                    </label>
                    <label>
                        Şifre
                        <span className="kr-kutu"><input ref={sifre} type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" maxLength={200} readOnly={busy} /></span>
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
