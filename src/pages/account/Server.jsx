import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api.js';
import { Avatar, Empty, clock, dayLabel, useLoad, useUsers } from '../../components.jsx';
import Icon from '../../icons.jsx';
import { playersOn, usePresence } from '../../social.js';

/** Sunucular: seçili sunucunun oyun içi sohbeti, yanında adres, paket ve şu an oynayanlar. */
export default function Server() {
    const { data: servers, error, loading } = useLoad(() => api.servers());
    const [selected, setSelected] = useState(null);

    if (loading) return <div className="skeleton" style={{ height: 420 }} aria-label="Yükleniyor" />;
    if (error) return <Empty icon="server" title="Sunucular alınamadı">{error}</Empty>;
    if (!servers.length) return <Empty icon="server" title="Henüz sunucu yok">Bir sunucu eklendiğinde burada görünür.</Empty>;

    const server = servers.find(s => s.id === selected) || servers.find(s => s.chat) || servers[0];
    return (
        <>
            {servers.length > 1 && (
                <div className="tabs" role="tablist" aria-label="Sunucular">
                    {servers.map(s => <button key={s.id} role="tab" aria-selected={s === server} className={'tab' + (s === server ? ' active' : '')} onClick={() => setSelected(s.id)}>{s.name}</button>)}
                </div>
            )}
            <div className="sunucu" key={server.id}>
                {server.chat ? <Chat server={server} /> : <div className="panel"><Empty icon="chat">Bu sunucunun sohbeti siteye bağlı değil.</Empty></div>}
                <ServerInfo server={server} />
            </div>
        </>
    );
}

export function CopyAddress({ address }) {
    const [copied, setCopied] = useState(false);
    async function copy() {
        try { await navigator.clipboard.writeText(address); setCopied(true); setTimeout(() => setCopied(false), 1600); } catch { /* izin yok */ }
    }
    return <button type="button" className="copy-btn" onClick={copy} title="Adresi kopyala"><Icon name={copied ? 'check' : 'copy'} size={14} /><span>{copied ? 'Kopyalandı' : address}</span></button>;
}

function ServerInfo({ server }) {
    const users = useUsers();
    const here = playersOn(server, usePresence());
    const { data: pack } = useLoad(() => (server.packId ? api.packs().then(l => l.find(p => p.id === server.packId) || null).catch(() => null) : Promise.resolve(null)), [server.packId]);
    return (
        <aside className="sunucu-yan">
            <section className="panel">
                <h2 className="label">{server.name}</h2>
                {server.description && <p className="small">{server.description}</p>}
                <CopyAddress address={server.address} />
                <dl className="bilgi">
                    {(pack?.mcVersion || server.mcVersion) && <div><dt>Minecraft</dt><dd>{pack?.mcVersion || server.mcVersion}</dd></div>}
                    {pack && <div><dt>Paket</dt><dd><Link to={`/hesap/paketler/${pack.id}`}>{pack.name}</Link></dd></div>}
                </dl>
                <p className="muted small">Girmek için launcher'da sağ üstteki Sunucular'ı aç, Katıl'a bas.</p>
            </section>
            <section className="panel">
                <h2 className="label">Şu an içeride{here.length > 0 && <span> {here.length}</span>}</h2>
                {!here.length && <p className="muted small">Launcher'la giren kimse yok.</p>}
                <ul className="people">
                    {here.map(p => (
                        <li key={p.username}>
                            <Avatar username={p.username} version={users[p.username]?.avatarVersion} size={30} state="playing" />
                            <Link to={`/u/${p.username}`}><b>{p.username}</b></Link>
                        </li>
                    ))}
                </ul>
            </section>
        </aside>
    );
}

const POLL = 3000;
export const EVENTS = { join: 'oyuna girdi', leave: 'oyundan çıktı' };

/** Son satırlar ve yenileri; ekran arkadayken sorulmaz. limit verilirse yalnızca son o kadarı tutulur. */
export function useServerChat(id, limit) {
    const [state, setState] = useState({ messages: null, more: false, error: null });
    const seq = useRef(null);
    const load = useRef(() => {});
    useEffect(() => {
        let cancelled = false, busy = false;
        load.current = async () => {
            if (busy || (document.hidden && seq.current != null)) return;
            busy = true;
            try {
                const r = await api.serverChat(id, seq.current != null ? { after: seq.current } : {});
                if (cancelled) return;
                const first = seq.current == null;
                seq.current = r.seq;
                setState(s => ({
                    messages: first ? r.messages : r.messages.length ? merge(s.messages, r.messages) : s.messages,
                    more: first ? r.more : s.more, error: null,
                }));
            } catch (err) {
                if (!cancelled) setState(s => ({ ...s, error: s.messages ? null : err.message }));
            } finally { busy = false; }
        };
        load.current();
        const timer = setInterval(() => load.current(), POLL);
        return () => { cancelled = true; clearInterval(timer); };
    }, [id]);
    async function older() {
        const r = await api.serverChat(id, { before: state.messages[0].seq });
        setState(s => ({ ...s, messages: merge(r.messages, s.messages), more: r.more }));
    }
    return { ...state, messages: limit ? state.messages?.slice(-limit) : state.messages, older, refresh: () => load.current() };
}

const merge = (a, b) => [...new Map([...(a || []), ...b].map(m => [m.seq, m])).values()].sort((x, y) => x.seq - y.seq);

export function ChatLine({ m, users }) {
    const time = <time dateTime={m.at} title={dayLabel(m.at)}>{clock(m.at)}</time>;
    if (m.kind === 'join' || m.kind === 'leave') return <li className="olay">{time}<span><b>{m.name}</b> {EVENTS[m.kind]}</span></li>;
    if (m.kind === 'server') return <li className="olay">{time}<span>{m.text}</span></li>;
    return (
        <li>
            {time}
            <Avatar username={m.name || '?'} version={users[m.name]?.avatarVersion} size={22} />
            <span><b>{users[m.name] ? <Link to={`/u/${m.name}`}>{m.name}</Link> : m.name}</b>{m.kind === 'launcher' && <i title="Launcher'dan ya da siteden yazdı">dışarıdan</i>} {m.text}</span>
        </li>
    );
}

function Chat({ server }) {
    const users = useUsers();
    const { messages, more, error, older, refresh } = useServerChat(server.id);
    const [oldError, setOldError] = useState(null);
    const box = useRef(null);
    const stick = useRef(true);
    const height = useRef(null);

    useLayoutEffect(() => {
        const el = box.current;
        if (!el) return;
        if (height.current != null) { el.scrollTop += el.scrollHeight - height.current; height.current = null; }
        else if (stick.current) el.scrollTop = el.scrollHeight;
    }, [messages]);

    async function loadOlder() {
        height.current = box.current.scrollHeight;
        try { await older(); } catch (err) { height.current = null; setOldError(err.message); }
    }

    return (
        <section className="panel sohbet" aria-label="Oyun içi sohbet">
            <h2 className="label">Oyun içi sohbet</h2>
            <div className="sohbet-akis" ref={box} onScroll={e => { const el = e.currentTarget; stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 60; }}>
                {more && <button type="button" className="btn btn-quiet btn-sm eskiler" onClick={loadOlder}>Daha eski</button>}
                {error && <p className="status error">{error}</p>}
                {oldError && <p className="status error">{oldError}</p>}
                {!messages && !error && <p className="muted small orta">Yükleniyor…</p>}
                {messages?.length === 0 && <p className="muted small orta">Henüz bir şey yazılmamış.</p>}
                <ul className="satirlar">{messages?.map(m => <ChatLine key={m.seq} m={m} users={users} />)}</ul>
            </div>
            <ChatForm server={server} onSent={() => { stick.current = true; refresh(); }} />
        </section>
    );
}

/** Oyundakilere yazma satırı (ana ekranda ve Sunucu sayfasında). */
export function ChatForm({ server, onSent }) {
    const [text, setText] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState(null);
    async function send(e) {
        e.preventDefault();
        const body = text.trim();
        if (!body || busy) return;
        setBusy(true);
        setError(null);
        try { await api.sendServerChat(server.id, body); setText(''); onSent(); } catch (err) { setError(err.message); } finally { setBusy(false); }
    }
    return (
        <form className="yaz" onSubmit={send}>
            {error && <p className="status error" role="alert">{error}</p>}
            <input value={text} onChange={e => setText(e.target.value)} maxLength={200} placeholder="Oyundakilere yaz" aria-label="Oyundakilere yaz" />
            <button className="btn btn-primary" disabled={busy || !text.trim()}>Gönder</button>
        </form>
    );
}
