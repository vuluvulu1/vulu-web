import { Link } from 'react-router-dom';
import { api, asset } from '../../api.js';
import { useAuth } from '../../auth.jsx';
import { AuthImage, timeAgo, useLoad, useUsers } from '../../components.jsx';
import Icon from '../../icons.jsx';
import { useMessages } from '../../mesaj.js';
import { playersOn, useFriends, usePresence } from '../../social.js';
import { Announcement, Online } from './Harita.jsx';
import { CopyAddress } from './Server.jsx';
import { ShotDialog, useShotPages, useShotViewer } from './ShotDialog.jsx';

/** Üye bölümünün ilk sekmesi: üyeyi adıyla karşılar; solda son kareler, sağda sunucu, yenilikler ve çevrimiçi olanlar. */
export default function Home() {
    const { user } = useAuth();
    const users = useUsers();
    return (
        <div className="hg">
            <div className="hg-ana">
                <h1 className="t-baslik">Hoş geldin, <span>{user.username}</span></h1>
                <Yenilikler />
                <Announcement />
                <SonKareler users={users} />
            </div>
            <aside className="hg-yan">
                <Sunucu />
                <Online users={users} />
                <Link className="hg-launcher" to="/launcher"><Icon name="download" size={20} /> Launcher'ı indir</Link>
            </aside>
        </div>
    );
}

/** Seni bekleyenler: okunmamış mesajlar ve arkadaşlık istekleri. Yoksa tek satırla bunu söyler. */
function Yenilikler() {
    const { unread } = useMessages();
    const istek = useFriends()?.incoming.length || 0;
    if (!unread && !istek) return <p className="hg-yeni">Yeni mesajın ya da arkadaşlık isteğin yok.</p>;
    return (
        <p className="hg-yeni">
            {unread > 0 && <Link to="/hesap/mesajlar"><Icon name="chat" size={18} /> {unread} okunmamış mesaj</Link>}
            {istek > 0 && <Link to="/hesap/arkadaslar"><Icon name="users" size={18} /> {istek} arkadaşlık isteği</Link>}
        </p>
    );
}

function Sunucu() {
    const online = usePresence();
    const { data: servers } = useLoad(() => api.servers().catch(() => []));
    const server = servers?.find(s => s.chat) || servers?.[0];
    const here = server ? playersOn(server, online) : [];
    return (
        <section className="hg-sunucu">
            {server && <>
                <h2><Link to="/hesap/sunucu">{server.name}</Link></h2>
                <p className={here.length ? 'dolu' : ''}>{here.length ? `${here.length} kişi içeride` : 'Şu an içeride kimse yok.'}</p>
                <CopyAddress address={server.address} />
            </>}
            <Link className="btn btn-primary" to="/hesap/harita"><Icon name="map" size={18} /> Haritayı aç</Link>
        </section>
    );
}

/** Son üç kare: yenisi büyük, öncekiler altında. Hiç kare yoksa yerinde launcher'ın görüntüsü durur. */
function SonKareler({ users }) {
    const list = useShotPages();
    const [viewer, open] = useShotViewer(list);
    if (list.loading && !list.shots.length) return <div className="hg-bekle" />;
    if (!list.shots.length) return <img className="hg-bos" src={asset('img/launcher-0.32.webp')} alt="vulu Launcher'ın Oyna ekranı" width="1280" height="800" />;
    return (
        <section aria-labelledby="hg-kareler">
            <h2 id="hg-kareler"><Link to="/hesap/akis">Son kareler</Link></h2>
            <div className={'hg-kareler n' + Math.min(list.shots.length, 3)}>
                {list.shots.slice(0, 3).map((s, i) => (
                    <figure className="kare" key={s.id}>
                        <button type="button" className="kare-resim" onClick={() => open(s)} aria-label={`${s.author}${s.caption ? `: ${s.caption}` : ''}`}>
                            <AuthImage path={api.shotImagePath(s.id, i ? 'thumb' : 'image')} width={s.width} height={s.height} alt="" />
                        </button>
                        <figcaption className="kare-alt"><span className="grow"><b>{s.author}</b><small>{s.caption || timeAgo(s.createdAt)}</small></span></figcaption>
                    </figure>
                ))}
            </div>
            {viewer && <ShotDialog {...viewer} users={users} />}
        </section>
    );
}
