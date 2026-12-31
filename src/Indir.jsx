import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { API_URL, api } from './api.js';
import Icon from './icons.jsx';

/** Ziyaretçiye indirme yerine gösterilen düğme; girişten sonra aynı sayfaya döner. */
export function KilitliIndir({ ad }) {
    const { pathname } = useLocation();
    return (
        <>
            <Link className="btn-altin" to="/giris" state={{ devam: pathname }}><Icon name="lock" size={20} /> İndirmek için giriş yap</Link>
            <p className="t-not">{ad} yalnızca vulu üyelerine açık.</p>
        </>
    );
}

/** Launcher indirmesi: API'den kısa ömürlü bir bağlantı alır (giriş ister) ve dosyayı indirir. */
export function useIndir() {
    const [busy, setBusy] = useState(false);
    const [hata, setHata] = useState(null);
    async function indir(tur) {
        if (busy) return;
        setBusy(true);
        setHata(null);
        try {
            const { path } = await api.downloadLink(tur);
            window.location.assign(API_URL + path);
        } catch (err) {
            setHata(err.status === 401 ? 'Oturumun kapanmış. Sayfayı yenileyip tekrar giriş yap.' : err.message);
        } finally {
            setBusy(false);
        }
    }
    return { indir, busy, hata };
}
