import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { useLoad } from '../components.jsx';
import Icon from '../icons.jsx';
import { useMessagePolling, useMessages } from '../mesaj.js';
import { playersOn, sortOnline, useFriends, usePresence } from '../social.js';
import { TemaArkaPlan } from '../tema.jsx';
import Wordmark from '../Wordmark.jsx';
import { AltSatir } from '../Alt.jsx';

/**
 * Üyenin ana sayfası (/): giriş ekranının devamı. Aynı sahnede "vulu"nun bütün harfleri yanıktır; altında üyenin adı,
 * haritaya ve launcher'a kısa yollar, bir de o an neler olduğu yazar. perde: girişte kapanan renk burada açılır.
 */
export default function Karsilama({ perde = false }) {
    const { user } = useAuth();
    const [perdeli] = useState(perde);
    useMessagePolling(user.username);
    const { data: duyuru } = useLoad(() => api.announcement().catch(() => null));

    return (
        <section className="afis kapi karsilama" aria-labelledby="karsilama-baslik">
            <TemaArkaPlan karartma={false} />
            <div className="afis-orta">
                <div className="afis-logo" aria-hidden="true"><Wordmark parca="vulu" className="wm-dev" yanan={4} /></div>
                <h1 id="karsilama-baslik" className="t-baslik">Hoş geldin, <span>{user.username}</span></h1>
                <div className="kars-yollar">
                    <Link className="btn-altin" to="/hesap"><Icon name="map" size={20} /> Haritayı aç</Link>
                    <Link className="btn-cizgi" to="/launcher"><Icon name="download" size={20} /> Launcher'ı indir</Link>
                </div>
                <Durum />
                {duyuru && <p className="kars-duyuru" role="note"><b>Duyuru</b> {duyuru.text}</p>}
            </div>
            <AltSatir />
            {perdeli && <div className="kapi-perde acilan" aria-hidden="true" />}
        </section>
    );
}

/** Şu an neler oluyor: sunucudakiler, okunmamış mesajlar, çevrimiçi üyeler. Her biri kendi bölümünü açar. */
function Durum() {
    const { user } = useAuth();
    const online = usePresence();
    const friends = useFriends();
    const { unread } = useMessages();
    const { data: servers } = useLoad(() => api.servers().catch(() => []));
    const server = servers?.find(s => s.chat) || servers?.[0];
    const icerde = playersOn(server || {}, online).length;
    const cevrimici = sortOnline(online || [], user.username).length;
    const istek = friends?.incoming.length || 0;

    return (
        <nav className="kars-durum" aria-label="Şu an">
            {server && <Link to="/hesap/sunucu"><b>{server.name}</b><span>{icerde ? `${icerde} kişi içeride` : 'Şu an kimse yok'}</span></Link>}
            <Link to="/hesap/mesajlar" className={unread ? 'yeni' : ''}><b>Mesajlar</b><span>{unread ? `${unread} okunmamış mesaj` : 'Yeni mesaj yok'}</span></Link>
            <Link to="/hesap/arkadaslar" className={istek ? 'yeni' : ''}><b>Arkadaşlar</b><span>{istek ? `${istek} yeni istek` : cevrimici ? `${cevrimici} kişi çevrimiçi` : 'Şu an başka kimse yok'}</span></Link>
        </nav>
    );
}
