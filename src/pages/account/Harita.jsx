import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api.js';
import { useAuth } from '../../auth.jsx';
import { AuthImage, Avatar, useLoad, useUsers } from '../../components.jsx';
import { describePresence, playersOn, sortOnline, usePresence } from '../../social.js';
import { ChatForm, CopyAddress, EVENTS, useServerChat } from './Server.jsx';
import { ShotDialog, useShotPages, useShotViewer } from './ShotDialog.jsx';

/** Harita sekmesi: haritanın üstünde solda oyundaki gibi sohbet, sağda yeni kareler ve çevrimiçi olanlar. */
export default function Harita() {
    const users = useUsers();
    const { data: servers } = useLoad(() => api.servers().catch(() => []));
    const server = servers?.find(s => s.chat) || servers?.[0];
    return (
        <div className="ev">
            {server && <ServerLine server={server} />}
            <div className="ev-sol">
                <Announcement />
                {server?.chat && <Chat key={server.id} server={server} users={users} />}
            </div>
            <aside className="ev-sag">
                <Online users={users} />
                <Shots users={users} />
            </aside>
        </div>
    );
}

function ServerLine({ server }) {
    const here = playersOn(server, usePresence());
    return (
        <div className="ev-sunucu">
            <Link to="/hesap/sunucu"><b>{server.name}</b></Link>
            <span>{here.length ? `${here.length} kişi içeride` : 'Şu an içeride kimse yok'}</span>
            <CopyAddress address={server.address} />
        </div>
    );
}

export function Announcement() {
    const { data: a } = useLoad(() => api.announcement());
    if (!a) return null;
    return <p className="ev-duyuru" role="note"><b>Duyuru</b> {a.text}</p>;
}

function Chat({ server, users }) {
    const { messages, refresh } = useServerChat(server.id, 40);
    const box = useRef(null);
    useEffect(() => { if (box.current) box.current.scrollTop = box.current.scrollHeight; }, [messages?.at(-1)?.seq]);
    return (
        <section className="mc" aria-label="Oyun içi sohbet">
            {messages?.length > 0 && (
                <ul ref={box} tabIndex={0} aria-label="Son yazılanlar">
                    {messages.map(m => {
                        if (m.kind === 'join' || m.kind === 'leave') return <li key={m.seq} className="olay">{m.name} {EVENTS[m.kind]}</li>;
                        if (m.kind === 'server') return <li key={m.seq} className="olay">{m.text}</li>;
                        return <li key={m.seq}><b>{users[m.name] ? <Link to={`/u/${m.name}`}>{m.name}</Link> : m.name}</b> {m.text}</li>;
                    })}
                </ul>
            )}
            <ChatForm server={server} onSent={refresh} />
        </section>
    );
}

export function Online({ users }) {
    const { user } = useAuth();
    const online = usePresence();
    if (online === undefined) return null;
    const others = sortOnline(online || [], user.username);
    return (
        <section className="ev-kisiler" aria-label="Çevrimiçi">
            <h2>Çevrimiçi</h2>
            {!others.length && <p>{online ? 'Şu an başka kimse yok.' : 'Şu an alınamadı.'}</p>}
            <ul>
                {others.slice(0, 6).map(p => (
                    <li key={p.username}>
                        <Link to={`/u/${p.username}`} title={describePresence(p)}>
                            <Avatar username={p.username} version={users[p.username]?.avatarVersion} size={36} state={p.state} />
                            <span><b>{p.username}</b><small className={p.state === 'playing' ? 'playing' : ''}>{describePresence(p)}</small></span>
                        </Link>
                    </li>
                ))}
            </ul>
            {others.length > 6 && <Link className="ev-hepsi" to="/hesap/arkadaslar">{others.length - 6} kişi daha</Link>}
        </section>
    );
}

function Shots({ users }) {
    const list = useShotPages();
    const [viewer, open] = useShotViewer(list);
    if (!list.shots.length) return null;
    return (
        <section className="ev-kareler" aria-label="Yeni kareler">
            <h2><Link to="/hesap/akis">Yeni kareler</Link></h2>
            {list.shots.slice(0, 3).map(s => (
                <button key={s.id} type="button" onClick={() => open(s)} aria-label={`${s.author}${s.caption ? `: ${s.caption}` : ''}`}>
                    <AuthImage path={api.shotImagePath(s.id, 'thumb')} width={s.width} height={s.height} alt="" />
                    <span>{s.author}</span>
                </button>
            ))}
            {viewer && <ShotDialog {...viewer} users={users} />}
        </section>
    );
}
