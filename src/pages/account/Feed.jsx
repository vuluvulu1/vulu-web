import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api.js';
import { AuthImage, Avatar, Empty, timeAgo, useLoad, useUsers } from '../../components.jsx';
import Icon from '../../icons.jsx';
import { friendAction, useFriends } from '../../social.js';
import { ChangeCounts } from './Packs.jsx';
import ShareShot from './ShareShot.jsx';
import { ShotDialog, useLike, useShotPages, useShotViewer } from './ShotDialog.jsx';

/** Akış: paylaşılan kareler bir duvarda; yanda sana gelenler ve paket güncellemeleri. */
export default function Feed() {
    const users = useUsers();
    const list = useShotPages();
    const [viewer, open] = useShotViewer(list);

    return (
        <div className="akis">
            <div className="akis-ana">
                <ShareShot onShared={list.add} />
                <ShotFeed list={list} users={users} open={open} />
            </div>
            <aside className="akis-yan">
                <Inbox users={users} onOpenShot={shot => open(shot, { comment: true })} />
                <PackUpdates />
            </aside>
            {viewer && <ShotDialog {...viewer} users={users} />}
        </div>
    );
}

const EVENT_DAYS = 3;

/** "Sana gelenler": arkadaşlık istekleri ve son günlerde ekran görüntülerine gelen beğeni ve yorumlar. Boşsa görünmez. */
function Inbox({ users, onOpenShot }) {
    const friends = useFriends();
    const [events, setEvents] = useState([]);
    const [busy, setBusy] = useState(null);

    useEffect(() => {
        api.shotEvents(new Date(Date.now() - EVENT_DAYS * 86400000).toISOString())
            .then(r => setEvents(r.events.slice().reverse()))
            .catch(() => {});
    }, []);

    async function act(kind, username, e) {
        setBusy(username);
        try { await friendAction(kind, username); } catch { /* liste yine de tazelenir */ } finally { setBusy(null); }
    }

    async function openShot(id) {
        try { onOpenShot(await api.shot(id)); } catch { /* görüntü silinmiş olabilir */ }
    }

    const requests = friends?.incoming || [];
    if (!requests.length && !events.length) return null;

    return (
        <section className="inbox" aria-label="Sana gelenler">
            <h2 className="label">Sana gelenler</h2>
            <ul className="lines">
                {requests.map(name => (
                    <li key={'r' + name} className="line">
                        <Avatar username={name} version={users[name]?.avatarVersion} size={34} />
                        <span className="grow"><Link to={`/u/${name}`}><b>{name}</b></Link> seni arkadaş olarak eklemek istiyor.</span>
                        <span className="line-actions">
                            <button className="btn btn-primary btn-sm" disabled={busy === name} onClick={e => act('accept', name, e)}>Kabul et</button>
                            <button className="btn btn-quiet btn-sm" disabled={busy === name} onClick={() => act('drop', name)}>Reddet</button>
                        </span>
                    </li>
                ))}
                {events.slice(0, 6).map(e => (
                    <li key={e.id} className="line">
                        <Avatar username={e.from} version={users[e.from]?.avatarVersion} size={34} />
                        <span className="grow">
                            <Link to={`/u/${e.from}`}><b>{e.from}</b></Link>{' '}
                            {e.kind === 'like' ? 'ekran görüntünü beğendi.' : <>yorum yazdı: <q>{e.text}</q></>}
                            <small className="muted"> · {timeAgo(e.createdAt)}</small>
                        </span>
                        <button className="btn btn-sm" onClick={() => openShot(e.shotId)}>Gör</button>
                    </li>
                ))}
            </ul>
        </section>
    );
}

function ShotFeed({ list, users, open }) {
    const { shots, more, loading, error, loadMore, update } = list;

    if (!loading && !error && !shots.length) {
        return (
            <Empty icon="image" title="Henüz paylaşım yok">
                İlk ekran görüntüsünü yukarıdan sen paylaş.
            </Empty>
        );
    }

    return (
        <>
            <div className="duvar">
                {shots.map((shot, i) => (
                    <Kare key={shot.id} shot={shot} buyuk={i === 0} users={users} onOpen={opts => open(shot, opts)} onChange={c => update(shot.id, c)} />
                ))}
                {loading && !shots.length && [0, 1].map(i => <div key={i} className="skeleton kare" />)}
            </div>
            {error && <p className="status error">{error}</p>}
            {loading && shots.length > 0 && <p className="muted small">Yükleniyor…</p>}
            {more && !loading && <button className="btn load-more" onClick={loadMore}>Daha eski paylaşımlar</button>}
        </>
    );
}

/** Duvardaki bir kare: resmin kendisi, üstünde paylaşan, açıklama, beğeni ve yorum. En yenisi büyük durur. */
function Kare({ shot, buyuk, users, onOpen, onChange }) {
    const [toggleLike, error] = useLike(shot, onChange);
    const bilgi = [timeAgo(shot.createdAt), shot.packName, shot.mcVersion].filter(Boolean).join(' · ');
    return (
        <article className={'kare' + (buyuk ? ' buyuk' : '')}>
            <button type="button" className="kare-resim" onClick={() => onOpen()} aria-label={`${shot.author} paylaştı${shot.caption ? `: ${shot.caption}` : ''}. Büyüt`}>
                <AuthImage path={api.shotImagePath(shot.id, buyuk ? 'image' : 'thumb')} width={shot.width} height={shot.height} alt="" />
            </button>
            <div className="kare-alt">
                <Avatar username={shot.author} version={users[shot.author]?.avatarVersion} size={32} />
                <div className="grow">
                    <Link to={`/u/${shot.author}`} title={bilgi}><b>{shot.author}</b></Link>
                    <small>{error || shot.caption || bilgi}</small>
                </div>
                <button type="button" className={'like-btn' + (shot.liked ? ' on' : '')} onClick={toggleLike} aria-pressed={!!shot.liked} aria-label={`Beğen, ${shot.likes} beğeni`}>
                    <Icon name="heart" size={18} /> {shot.likes}
                </button>
                <button type="button" className="like-btn" onClick={() => onOpen({ comment: true })} aria-label={`Yorumlar, ${shot.commentCount || 0}`}>
                    <Icon name="comment" size={18} /> {shot.commentCount || 0}
                </button>
            </div>
        </article>
    );
}

function PackUpdates() {
    const { data: packs, error } = useLoad(() => api.packs());
    const recent = (packs || []).slice().sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)).slice(0, 4);
    return (
        <section className="rail-card">
            <h2 className="label">Paket güncellemeleri</h2>
            {!packs && !error && <p className="muted small">Yükleniyor…</p>}
            {error && <p className="muted small">{error}</p>}
            {packs && !packs.length && <p className="muted small">Henüz paylaşılan bir paket yok.</p>}
            <ul className="pack-updates">
                {recent.map(pack => {
                    const latest = [...pack.changelog].sort((a, b) => b.revision - a.revision)[0];
                    return (
                        <li key={pack.id}>
                            <div className="row-tight">
                                <Link to={`/hesap/paketler/${pack.id}`} className="grow"><b>{pack.name}</b></Link>
                                <small className="muted"><span className="mono">r{pack.revision}</span> · {timeAgo(pack.updatedAt)}</small>
                            </div>
                            {latest ? <ChangeCounts change={latest} /> : <small className="muted">Değişiklik kaydı yok.</small>}
                        </li>
                    );
                })}
            </ul>
            {packs?.length > 0 && <Link className="card-link" to="/hesap/paketler">Tüm paketler</Link>}
        </section>
    );
}
