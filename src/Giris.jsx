import { useRef, useState } from 'react';
import { useAuth } from './auth.jsx';

/** Giriş formunun durumu: giriş ekranı (Kapi.jsx) ve Launcher sayfası aynı formu kullanır. onGirdi başarılı girişten sonra çağrılır. */
export function useGiris(onGirdi) {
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
        if (!ad || !password) { setMsg({ text: 'Kullanıcı adı ve şifre gerekli.', error: true }); return; }
        setBusy(true);
        setMsg({ text: 'Giriş yapılıyor…' });
        try {
            await login(ad, password, {
                onSlow: () => setMsg({ text: 'Sunucu biraz geç yanıt veriyor, birkaç saniye bekle…' }),
            });
            setMsg({ text: `Hoş geldin, ${ad}` });
            onGirdi?.();
        } catch (err) {
            setMsg({ text: err.message, error: true });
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
