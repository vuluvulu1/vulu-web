import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import { TemaArkaPlan, TemaKutu } from '../tema.jsx';
import Wordmark from '../Wordmark.jsx';
import { AltSatir } from '../Alt.jsx';
import Karsilama from './Karsilama.jsx';

const PERDE_MS = 900;   // acilis.css'teki .kapi-perde geçişiyle aynı

/** Girişten sonra dönülecek adres: yalnızca site içi bir yol olabilir. */
const devamAdresi = devam => (typeof devam === 'string' && /^\/(?![/\\])/.test(devam) ? devam : '/');

let perdeAni = 0;   // perdenin kapandığı an: karşılama ekranı hemen ardından açılıyorsa perdeyi o kaldırır

/**
 * Siteyi açanı karşılayan ekran (/ ve /giris): temanın önünde dev "vulu" ve giriş. Harfler çizgi hâlinde başlar,
 * kullanıcı adı ilk ikisini, şifre son ikisini doldurur; giriş olunca temanın vurgu rengi ekranı kaplar.
 * Üye / adresinde giriş yerine karşılama ekranını (Karsilama.jsx) görür.
 */
export default function Kapi() {
    const { status, login } = useAuth();
    const navigate = useNavigate();
    const { pathname, state } = useLocation();
    const devam = devamAdresi(state?.devam);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [busy, setBusy] = useState(false);
    const [acildi, setAcildi] = useState(false);
    const [msg, setMsg] = useState(null);
    const sifre = useRef(null);

    useEffect(() => {
        if (!acildi) return undefined;
        const hareketsiz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const id = setTimeout(() => {
            perdeAni = Date.now();
            navigate(devam, { replace: true });
            setBusy(false);
        }, hareketsiz ? 0 : PERDE_MS);
        return () => clearTimeout(id);
    }, [acildi, devam, navigate]);

    // Girişi bu ekran yapıyorsa (busy) önce perde kapanır; zaten girişli gelen doğrudan içeri geçer
    if (!busy && status === 'in' && pathname === '/') return <Karsilama perde={Date.now() - perdeAni < 1000} />;
    if (!busy && status === 'in') return <Navigate to={devam} replace />;
    if (!busy && status === 'loading') return <TemaKutu><span className="sr-only">Yükleniyor</span></TemaKutu>;

    const ad = username.trim();
    const yanan = acildi ? 4 : (ad.length > 0) + (ad.length > 2) + (password.length > 0) + (password.length > 3);

    async function submit(event) {
        event.preventDefault();
        if (busy) return;
        if (!ad || !password) { setMsg({ text: 'Kullanıcı adı ve şifre gerekli.', error: true }); return; }
        setBusy(true);
        setMsg({ text: 'Giriş yapılıyor…' });
        try {
            await login(ad, password, {
                onSlow: () => setMsg({ text: 'Sunucu biraz geç yanıt veriyor, birkaç saniye bekle…' }),
            });
            setMsg({ text: `Hoş geldin, ${ad}` });
            setAcildi(true);
        } catch (err) {
            setMsg({ text: err.message, error: true });
            if (err.status === 401) setPassword('');
            setBusy(false);
            sifre.current?.focus();
        }
    }

    return (
        <section className={'afis kapi' + (acildi ? ' acildi' : '')} aria-labelledby="kapi-baslik">
            <TemaArkaPlan karartma={false} />
            <div className="kapi-perde" aria-hidden="true" />
            <div className="afis-orta">
                <h1 id="kapi-baslik" className="afis-logo">
                    <Wordmark parca="vulu" className="wm-dev" yanan={yanan} />
                    <span className="sr-only">vulu, giriş yap</span>
                </h1>
                <form className="kapi-form" onSubmit={submit} noValidate>
                    <label>
                        Kullanıcı adı
                        <input value={username} onChange={e => setUsername(e.target.value)} autoComplete="username" autoCapitalize="none" spellCheck="false" maxLength={32} readOnly={busy} />
                    </label>
                    <label>
                        Şifre
                        <input ref={sifre} type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" maxLength={200} readOnly={busy} />
                    </label>
                    <button className="btn-altin" disabled={busy}>Giriş yap</button>
                </form>
                <p className={'kapi-durum' + (msg?.error ? ' hata' : '')} role={msg?.error ? 'alert' : 'status'}>
                    {msg?.text || <>Hesabın yok mu? <Link to="/kayit">Katılma isteği gönder</Link></>}
                </p>
            </div>
            <AltSatir />
        </section>
    );
}
