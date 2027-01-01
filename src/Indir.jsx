import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { API_URL, api, isLinuxDesktop, latestRelease } from './api.js';
import Icon from './icons.jsx';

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

/** Ana sayfa'daki indirme: bu bilgisayara uygun dosyayı doğrudan indirir; öteki sistem ve kurulum bilgisi Launcher sayfasında. */
export function LauncherIndir() {
    const { indir, busy, hata } = useIndir();
    const [release, setRelease] = useState(null);
    const [linux, setLinux] = useState(false);
    useEffect(() => { setLinux(isLinuxDesktop()); latestRelease().then(setRelease); }, []);
    return (
        <section className="hg-launcher">
            <h2>Launcher</h2>
            <button type="button" className="btn" onClick={() => indir(linux ? 'linux' : 'windows')} disabled={busy}><Icon name="download" size={18} /> {linux ? 'Linux' : 'Windows'} için indir</button>
            {hata && <p className="status error" role="alert">{hata}</p>}
            <p>{release && <>{release.tag} · </>}<Link to="/launcher">{linux ? 'Kurulum ve Windows' : 'Kurulum ve Linux'}</Link></p>
        </section>
    );
}
