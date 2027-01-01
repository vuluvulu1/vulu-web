import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import { GirisFormu, useGiris } from '../Giris.jsx';
import Icon from '../icons.jsx';
import { TemaArkaPlan, TemaKutu } from '../tema.jsx';
import Wordmark from '../Wordmark.jsx';
import { AltSatir } from '../Alt.jsx';
import { asset } from '../api.js';

const PERDE_MS = 900;   // acilis.css'teki .kapi-perde geçişiyle aynı

/** Girişten sonra dönülecek adres: yalnızca site içi bir yol olabilir. */
const devamAdresi = devam => (typeof devam === 'string' && /^\/(?![/\\])/.test(devam) ? devam : '/hesap');

/**
 * Siteyi açanı karşılayan ekran (/ ve /giris): temanın önünde dev "vulu" ve giriş. Harfler çizgi hâlinde başlar,
 * kullanıcı adı ilk ikisini, şifre son ikisini doldurur; giriş olunca temanın vurgu rengi ekranı kaplar.
 */
export default function Kapi() {
    const { status } = useAuth();
    const navigate = useNavigate();
    // Launcher kartına basan kişi girişten sonra doğrudan indirme sayfasına geçer
    const [indirme, setIndirme] = useState(false);
    const gelinen = devamAdresi(useLocation().state?.devam);
    const devam = indirme ? '/launcher' : gelinen;
    const orta = useRef(null);
    const [acildi, setAcildi] = useState(false);
    const giris = useGiris(() => setAcildi(true));
    const { ad, password, busy, msg } = giris;

    useEffect(() => {
        if (!acildi) return undefined;
        const hareketsiz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const id = setTimeout(() => navigate(devam, { replace: true }), hareketsiz ? 0 : PERDE_MS);
        return () => clearTimeout(id);
    }, [acildi, devam, navigate]);

    // Girişi bu ekran yapıyorsa (busy) önce perde kapanır; zaten girişli gelen doğrudan içeri geçer
    if (!busy && status === 'in') return <Navigate to={devam} replace />;
    if (!busy && status === 'loading') return <TemaKutu><span className="sr-only">Yükleniyor</span></TemaKutu>;

    function launcherSec(event) {
        if (event.ctrlKey || event.metaKey || event.shiftKey) return;   // yeni sekmede açmak isteyene karışma
        event.preventDefault();
        setIndirme(true);
        orta.current?.querySelector(ad ? 'input[type=password]' : 'input')?.focus();
    }

    const yanan = acildi ? 4 : (ad.length > 0) + (ad.length > 2) + (password.length > 0) + (password.length > 3);

    return (
        <section className={'afis kapi' + (acildi ? ' acildi' : '')} aria-labelledby="kapi-baslik">
            <TemaArkaPlan karartma={false} />
            <div className="kapi-perde" aria-hidden="true" />
            <div className="afis-orta" ref={orta}>
                <h1 id="kapi-baslik" className="afis-logo">
                    <Wordmark parca="vulu" className="wm-dev" yanan={yanan} />
                    <span className="sr-only">vulu, giriş yap</span>
                </h1>
                <GirisFormu giris={giris} dugme={indirme ? 'Giriş yap ve indir' : undefined} />
                <p className={'kapi-durum' + (msg?.error ? ' hata' : '')} role={msg?.error ? 'alert' : 'status'}>
                    {msg?.text || <>Hesabın yok mu? <Link to="/kayit">Katılma isteği gönder</Link></>}
                </p>
                {!acildi && (
                    <Link to="/launcher" className={'kapi-launcher' + (indirme ? ' secili' : '')} onClick={launcherSec}>
                        <img src={asset('img/launcher-0.32.webp')} alt="" width="1280" height="800" />
                        <span className="kapi-launcher-yazi">
                            <Wordmark parca="tam" murekkep /><span className="sr-only">vulu Launcher</span>
                            <small role="status">{indirme ? 'Giriş yapınca indirebilirsin' : 'İndirmek için giriş yap'}</small>
                        </span>
                        <Icon name="download" size={24} />
                    </Link>
                )}
            </div>
            <AltSatir />
        </section>
    );
}
