import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../auth.jsx';
import { Avatar, Empty, dayLabel, clock, timeAgo, useUsers } from '../../components.jsx';
import { MAX_TEXT } from '../../dm.js';
import Icon from '../../icons.jsx';
import { deleteMessage, loadThread, sendMessage, unlockMessages, useMessages, useThread } from '../../mesaj.js';
import { describePresence, useFriends, usePresence } from '../../social.js';

/** Mesajlar: solda kişiler, sağda yazışma. Telefonda ikisi ayrı ekrandır. Adres: /hesap/mesajlar/:username */
export default function Messages() {
    const { username: peer } = useParams();
    const { key, error } = useMessages();
    useThread(peer);

    if (key === 'idle' || key === 'loading') return <div className="skeleton" style={{ height: 420 }} aria-label="Yükleniyor" />;
    if (key === 'error') return <Empty icon="chat" title="Mesajlar açılamadı">{error}</Empty>;
    if (key !== 'ready') return <Unlock fresh={key === 'new'} />;
    return (
        <div className={'mesajlar' + (peer ? ' acik' : '')}>
            <People active={peer} />
            {peer ? <Thread key={peer} peer={peer} /> : <div className="yazisma yazisma-bos"><Icon name="chat" size={28} /><p>Yazışmak için soldan birini seç.</p></div>}
        </div>
    );
}

/** Mesajlar uçtan uca şifreli; bu tarayıcıda bir kez vulu şifresiyle açılır. */
function Unlock({ fresh }) {
    const { user } = useAuth();
    const [password, setPassword] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState(null);

    async function submit(e) {
        e.preventDefault();
        setBusy(true);
        setError(null);
        try { await unlockMessages(password); } catch (err) { setError(err.message); setBusy(false); }
    }

    return (
        <form className="panel kilit" onSubmit={submit}>
            <Icon name="lock" size={26} />
            <h2>{fresh ? 'Mesajları kur' : 'Mesajları aç'}</h2>
            <p className="muted">
                Mesajlar uçtan uca şifreli; sunucu da okuyamaz. {fresh ? 'Anahtarın vulu şifrenle kilitlenir.' : 'Bu tarayıcıda bir kez vulu şifrenle açman gerekiyor.'}
            </p>
            <input type="text" autoComplete="username" value={user.username} readOnly hidden />
            <label>
                vulu şifren
                <input type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} maxLength={200} autoFocus />
            </label>
            {error && <p className="status error" role="alert">{error}</p>}
            <button className="btn btn-primary" disabled={busy || !password}>{busy ? 'Açılıyor…' : 'Aç'}</button>
        </form>
    );
}

/** Yazışılan kişiler (son mesaja göre), altta henüz yazışılmamış arkadaşlar. */
function People({ active }) {
    const { conversations } = useMessages();
    const friends = useFriends();
    const users = useUsers();
    const online = usePresence();
    const [query, setQuery] = useState('');
    const { user } = useAuth();

    const known = new Set((conversations || []).map(c => c.username));
    const q = query.trim().toLocaleLowerCase('tr');
    const rows = q
        ? Object.keys(users).filter(n => n !== user.username && n.toLocaleLowerCase('tr').includes(q)).slice(0, 20).map(username => ({ username, ...conversations?.find(c => c.username === username) }))
        : [...(conversations || []), ...(friends?.friends || []).filter(n => !known.has(n)).map(username => ({ username }))];

    return (
        <nav className="kisiler" aria-label="Yazışmalar">
            <label className="search-box">
                <Icon name="search" size={18} />
                <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Üye ara" maxLength={32} aria-label="Üye ara" />
            </label>
            {conversations && !rows.length && <p className="muted small">{q ? 'Bu adla bir üye yok.' : <>Henüz kimse yok. Önce <Link to="/hesap/arkadaslar">arkadaş ekle</Link> ya da yukarıdan birini ara.</>}</p>}
            <ul>
                {rows.map(c => {
                    const p = online?.find(x => x.username === c.username);
                    return (
                        <li key={c.username}>
                            <Link to={`/hesap/mesajlar/${c.username}`} className={c.username === active ? 'active' : ''} aria-current={c.username === active || undefined}>
                                <Avatar username={c.username} version={users[c.username]?.avatarVersion} size={38} state={p?.state} />
                                <span className="grow"><b>{c.username}</b><small className={p?.state === 'playing' ? 'playing' : ''}>{p ? describePresence(p) : c.lastAt ? timeAgo(c.lastAt) : 'Yeni yazışma'}</small></span>
                                {c.unread > 0 && <span className="num" aria-label={`${c.unread} okunmamış`}>{c.unread}</span>}
                            </Link>
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
}

function Thread({ peer }) {
    const { user } = useAuth();
    const users = useUsers();
    const online = usePresence();
    const navigate = useNavigate();
    const thread = useMessages().threads[peer];
    const messages = thread?.messages || [];
    const presence = online?.find(p => p.username === peer);
    const box = useRef(null);
    const stick = useRef(true);          // en alttaysa yeni mesajda altta kal
    const height = useRef(null);         // eskiler eklenince görünen yer kaymasın

    useLayoutEffect(() => {
        const el = box.current;
        if (height.current != null) { el.scrollTop += el.scrollHeight - height.current; height.current = null; }
        else if (stick.current) el.scrollTop = el.scrollHeight;
    }, [messages]);

    function older() {
        height.current = box.current.scrollHeight;
        loadThread(peer, true);
    }

    return (
        <section className="yazisma" aria-label={`${peer} ile yazışma`}>
            <header>
                <button type="button" className="icon-btn geri" onClick={() => navigate('/hesap/mesajlar')} aria-label="Yazışmalara dön"><Icon name="left" size={20} /></button>
                <Avatar username={peer} version={users[peer]?.avatarVersion} size={36} state={presence?.state} />
                <div className="grow">
                    <Link to={`/u/${peer}`}><b>{peer}</b></Link>
                    <small className={presence?.state === 'playing' ? 'playing' : ''}>{presence ? describePresence(presence) : users[peer]?.lastSeenAt ? `Son görülme ${timeAgo(users[peer].lastSeenAt)}` : 'Çevrimdışı'}</small>
                </div>
                <span className="sifreli" title="Uçtan uca şifreli: yalnızca ikiniz okuyabilirsiniz"><Icon name="lock" size={15} /></span>
            </header>
            <div className="mesaj-akis" ref={box} onScroll={e => { const el = e.currentTarget; stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 60; }}>
                {thread?.more && <button type="button" className="btn btn-quiet btn-sm eskiler" onClick={older} disabled={thread.loading}>Daha eski</button>}
                {thread?.loaded && !messages.length && <p className="muted small orta">Henüz mesaj yok. İlk mesajı sen yaz.</p>}
                {!thread?.loaded && thread?.loading && <p className="muted small orta">Yükleniyor…</p>}
                {messages.map((m, i) => (
                    <Message key={m.id} m={m} mine={m.from === user.username} prev={messages[i - 1]} last={i === messages.length - 1} onDelete={() => deleteMessage(peer, m.id)} />
                ))}
            </div>
            {thread?.error && <p className="status error">{thread.error}</p>}
            <Composer peer={peer} onSent={() => { stick.current = true; }} />
        </section>
    );
}

function Message({ m, mine, prev, last, onDelete }) {
    const [error, setError] = useState(null);
    const newDay = !prev || dayLabel(prev.at) !== dayLabel(m.at);
    // Aynı kişinin arka arkaya yazdıkları tek öbek görünür
    const joined = !newDay && prev?.from === m.from && new Date(m.at) - new Date(prev.at) < 5 * 60 * 1000;

    async function remove() {
        if (!confirm('Bu mesaj ikinizden de silinsin mi?')) return;
        try { await onDelete(); } catch (err) { setError(err.message); }
    }

    return (
        <>
            {newDay && <p className="gun"><span>{dayLabel(m.at)}</span></p>}
            <div className={'mesaj' + (mine ? ' benim' : '') + (joined ? ' bitisik' : '')}>
                <div className="balon">
                    {!m.body && <i className="muted">Bu mesaj başka bir anahtarla yazılmış, burada açılamıyor.</i>}
                    {m.body?.card && <span className="davet"><Icon name="server" size={15} /> Davet: {m.body.card}</span>}
                    {m.body?.image && <span className="davet"><Icon name="image" size={15} /> Resim (sitede açılamıyor)</span>}
                    {m.body?.text}
                    <small>{clock(m.at)}{mine && last && m.read && ' · görüldü'}</small>
                </div>
                {mine && <button type="button" className="mesaj-sil" onClick={remove} aria-label="Mesajı sil" title="Mesajı sil"><Icon name="trash" size={14} /></button>}
            </div>
            {error && <p className="status error">{error}</p>}
        </>
    );
}

function Composer({ peer, onSent }) {
    const [text, setText] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState(null);
    const input = useRef(null);

    // Kutu yazdıkça büyür
    useEffect(() => { const el = input.current; el.style.height = 'auto'; el.style.height = Math.min(el.scrollHeight, 160) + 'px'; }, [text]);

    async function send(e) {
        e?.preventDefault();
        const body = text.trim();
        if (!body || busy) return;
        setBusy(true);
        setError(null);
        onSent();
        try { await sendMessage(peer, body); setText(''); } catch (err) { setError(err.message); } finally { setBusy(false); input.current?.focus(); }
    }

    return (
        <form className="yaz" onSubmit={send}>
            {error && <p className="status error" role="alert">{error}</p>}
            <textarea ref={input} rows={1} value={text} onChange={e => setText(e.target.value)} maxLength={MAX_TEXT} placeholder={`${peer} kişisine yaz`} aria-label="Mesaj" autoFocus={matchMedia('(min-width: 761px)').matches}
                onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) send(e); }} />
            <button className="btn btn-primary" disabled={busy || !text.trim()}>Gönder</button>
        </form>
    );
}
