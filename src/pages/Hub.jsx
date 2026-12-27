import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, latestRelease } from '../api.js';
import { useAuth } from '../auth.jsx';
import { TemaArkaPlan } from '../tema.jsx';
import Wordmark from '../Wordmark.jsx';
import { AltSatir } from '../Alt.jsx';

const YENILE = 30 * 1000;

/** Ana sayfa tek ekrandır: temanın kendisi, ortasında "vulu Launcher" ve indirme. */
export default function Hub() {
    const { status } = useAuth();
    const [stats, setStats] = useState(null);
    const [release, setRelease] = useState(null);
    useEffect(() => {
        latestRelease().then(setRelease);
        const load = () => { if (!document.hidden) api.stats().then(setStats).catch(() => {}); };
        load();
        const id = setInterval(load, YENILE);
        return () => clearInterval(id);
    }, []);

    return (
        <section className="afis" aria-labelledby="afis-baslik">
            <TemaArkaPlan karartma={false} />
            <div className="afis-orta">
                <h1 id="afis-baslik" className="afis-logo">
                    <Wordmark parca="vulu" className="wm-dev" />
                    <Wordmark parca="launcher" className="wm-launcher" />
                    <span className="sr-only">vulu Launcher</span>
                </h1>
                <p className="afis-giris">Minecraft'ı modlu ya da modsuz oynamak için.</p>
                <div className="afis-eylem">
                    <Link className="btn-afis" to="/launcher">İndir</Link>
                    {status === 'in'
                        ? <Link className="btn-cizgi" to="/hesap">Haritaya gir</Link>
                        : <Link className="btn-cizgi" to="/kayit">Katıl</Link>}
                </div>
                <p className="afis-meta">
                    {release?.tag && <span>{release.tag}</span>}
                    <span>Windows ve Linux</span>
                    {stats && <span>{stats.online ? <><i className="fire" />{stats.online} kişi çevrimiçi</> : 'Şu an çevrimiçi kimse yok'}</span>}
                </p>
            </div>
            <AltSatir />
        </section>
    );
}
