import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AltSatir } from '../Alt.jsx';
import { asset } from '../api.js';
import { useGiris } from '../Giris.jsx';
import Icon from '../icons.jsx';
import Wordmark from '../Wordmark.jsx';

const ACILIS_MS = 3000;   // kraliyet.css'teki kanat açılışıyla aynı
const resim = ad => asset(`img/kraliyet/${ad}.webp`);

const SOZLER = {
    eksik: 'Önce kendinizi tanıtın: kullanıcı adı ve şifre.',
    bekle: 'Bekleyin. Deftere bakılıyor…',
    yavas: 'Bekletiliyorsunuz. Sunucu geç yanıt veriyor.',
    girdi: ad => `Girebilirsiniz, ${ad}.`,
    hata: err => (err.status === 401 ? 'Sizi tanımıyoruz. Kullanıcı adı ya da şifre yanlış.' : err.message),
};

/** Duvarın yarısı. İki kanat da duvarın tamamını çizer ve kendi yarısına kırpılır; giriş olunca ortadan ikiye açılırlar. */
function Kanat({ yon, yanan }) {
    return (
        <div className={`kr-kanat ${yon}`} aria-hidden="true">
            <div className="kr-ceviz" /><div className="kr-ceviz ayna" />
            <div className="kr-pano sol" /><div className="kr-pano sag" />
            <div className="kr-arma">
                <img src={resim('oyma')} alt="" width="1360" height="690" />
                {[1, 2, 3, 4].map(i => (
                    <img key={i} className={`kr-varak v${i}` + (i <= yanan ? ' dolu' : '')} src={resim(`varak-${i}`)} alt="" width="1360" height="690" />
                ))}
                <img className="kr-tac" src={resim('tac')} alt="" width="520" height="356" />
            </div>
            <div className="kr-mum" />
            <div className="kr-cerceve" />
        </div>
    );
}

/**
 * Kraliyet giriş ekranı (deneme, /kraliyet): Kapi.jsx ile aynı yerleşim, üst menü yok. Ceviz duvara oyulmuş "vulu"
 * yazdıkça altın varakla dolar; imleç duvarı mum gibi aydınlatır; giriş olunca duvar ortadan ikiye açılır.
 * Görseller public/img/kraliyet içinde.
 */
export default function Kraliyet() {
    const navigate = useNavigate();
    const [indirme, setIndirme] = useState(false);
    const [acildi, setAcildi] = useState(false);
    const kok = useRef(null);
    const giris = useGiris(() => setAcildi(true), SOZLER);
    const { username, setUsername, password, setPassword, busy, msg, sifre, ad, submit } = giris;
    const devam = indirme ? '/launcher' : '/hesap';

    useEffect(() => {
        if (!acildi) return undefined;
        const hareketsiz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const id = setTimeout(() => navigate(devam, { replace: true }), hareketsiz ? 600 : ACILIS_MS);
        return () => clearTimeout(id);
    }, [acildi, devam, navigate]);

    // Mum ışığı imleci izler; dokunmatik ekranda yerinde durur
    useEffect(() => {
        if (!window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return undefined;
        let kare = 0;
        const izle = e => {
            cancelAnimationFrame(kare);
            kare = requestAnimationFrame(() => {
                const el = kok.current;
                if (!el) return;
                const r = el.getBoundingClientRect();
                el.style.setProperty('--mx', `${e.clientX - r.left}px`);
                el.style.setProperty('--my', `${e.clientY - r.top}px`);
            });
        };
        window.addEventListener('pointermove', izle, { passive: true });
        return () => { cancelAnimationFrame(kare); window.removeEventListener('pointermove', izle); };
    }, []);

    function launcherSec(event) {
        if (event.ctrlKey || event.metaKey || event.shiftKey) return;   // yeni sekmede açmak isteyene karışma
        event.preventDefault();
        setIndirme(true);
        kok.current?.querySelector(ad ? 'input[type=password]' : 'input')?.focus();
    }

    const yanan = acildi ? 4 : (ad.length > 0) + (ad.length > 2) + (password.length > 0) + (password.length > 3);

    return (
        <section ref={kok} className={'kr' + (acildi ? ' acildi' : '')} aria-labelledby="kr-baslik">
            <div className="kr-isik" aria-hidden="true" />
            <Kanat yon="sol" yanan={yanan} />
            <Kanat yon="sag" yanan={yanan} />
            <div className="kr-ic">
                <h1 id="kr-baslik" className="sr-only">vulu, giriş yap</h1>
                <p className="kr-soz">Vulu kimseyi çağırmaz.</p>
                <form className="kr-form" onSubmit={submit} noValidate>
                    <label>
                        Kullanıcı adınız
                        <input value={username} onChange={e => setUsername(e.target.value)} autoComplete="username" autoCapitalize="none" spellCheck="false" maxLength={32} readOnly={busy} />
                    </label>
                    <label>
                        Şifreniz
                        <input ref={sifre} type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" maxLength={200} readOnly={busy} />
                    </label>
                    <button className="kr-dugme" disabled={busy}>Huzura çık</button>
                </form>
                <p className={'kr-durum' + (msg?.error ? ' hata' : '')} role={msg?.error ? 'alert' : 'status'}>
                    {msg?.text || <>Adınız defterde yok mu? <Link to="/kayit">Kabul dileyin</Link></>}
                </p>
                <Link to="/launcher" className={'kr-launcher' + (indirme ? ' secili' : '')} onClick={launcherSec}>
                    <span className="kr-tablo"><img src={asset('img/launcher-0.32.webp')} alt="" width="1280" height="800" /></span>
                    <span className="kr-launcher-yazi">
                        <Wordmark parca="tam" /><span className="sr-only">vulu Launcher</span>
                        <small role="status">{indirme ? 'Önce kendinizi tanıtın' : 'Yalnızca kabul edilenlere'}</small>
                    </span>
                    <Icon name="download" size={24} />
                </Link>
            </div>
            <AltSatir />
        </section>
    );
}
