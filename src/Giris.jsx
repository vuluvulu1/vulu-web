import { useRef, useState } from 'react';
import { useAuth } from './auth.jsx';

const SOZLER = {
    eksik: 'Kullanıcı adı ve şifre gerekli.',
    bekle: 'Giriş yapılıyor…',
    yavas: 'Sunucu biraz geç yanıt veriyor, birkaç saniye bekle…',
    girdi: ad => `Hoş geldin, ${ad}`,
    hata: err => err.message,
};

/**
 * Giriş formunun durumu: giriş ekranı (Kapi.jsx) ve Launcher sayfası aynı formu kullanır. onGirdi başarılı girişten sonra çağrılır.
 * sozler: ekranın kendi diliyle konuşması için SOZLER'in yerine geçecek metinler (Kraliyet.jsx).
 */
export function useGiris(onGirdi, sozler) {
    const soz = { ...SOZLER, ...sozler };
    const { login } = useAuth();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [busy, setBusy] = useState(false);
    const [msg, setMsg] = useState(null);
    const sifre = useRef(null);
    const ad = username.trim();

    async function submit(event) {
        event.preventDefault();
        if (busy) return;
        if (!ad || !password) { setMsg({ text: soz.eksik, error: true }); return; }
        setBusy(true);
        setMsg({ text: soz.bekle });
        try {
            await login(ad, password, {
                onSlow: () => setMsg({ text: soz.yavas }),
            });
            setMsg({ text: soz.girdi(ad) });
            onGirdi?.();
        } catch (err) {
            setMsg({ text: soz.hata(err), error: true });
            if (err.status === 401) setPassword('');
            setBusy(false);
            sifre.current?.focus();
        }
    }

    return { username, setUsername, password, setPassword, busy, msg, sifre, ad, submit };
}

export function GirisFormu({ giris, dugme = 'Giriş yap' }) {
    const { username, setUsername, password, setPassword, busy, sifre, submit } = giris;
    return (
        <form className="kapi-form" onSubmit={submit} noValidate>
            <label>
                Kullanıcı adı
                <input value={username} onChange={e => setUsername(e.target.value)} autoComplete="username" autoCapitalize="none" spellCheck="false" maxLength={32} readOnly={busy} />
            </label>
            <label>
                Şifre
                <input ref={sifre} type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" maxLength={200} readOnly={busy} />
            </label>
            <button className="btn-altin" disabled={busy}>{dugme}</button>
        </form>
    );
}
