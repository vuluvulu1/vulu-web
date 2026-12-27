import { useEffect, useSyncExternalStore } from 'react';
import { api } from './api.js';
import { clearIdentities, createIdentity, loadIdentity, open, restore, saveIdentity, seal } from './dm.js';

// Direkt mesajların durumu tek yerde: üst çubuktaki okunmamış sayısı, kişi listesi ve açık yazışma aynı veriyi görür.
// Yeni mesajlar yoklanarak gelir: mesaj sayfası açıkken sık, değilken seyrek; sekme arkadayken hiç.

const EMPTY = {
    key: 'idle',              // idle | loading | locked (şifre ister) | new (hiç kurulmamış) | ready | error
    error: null,
    unread: 0,
    conversations: null,      // [{ username, lastAt, unread }]
    threads: {},              // ad → { messages: [{ id, from, at, read, body }], more, loading, error }
};

let state = EMPTY;
let username = null;
let identity = null;
let generation = 0;           // çıkış yapılınca artar: yoldaki eski yanıtlar yeni hesaba yazılmasın
const peers = new Map();      // ad → { publicKey, keyId }
const listeners = new Set();

const set = changes => { state = { ...state, ...changes }; listeners.forEach(fn => fn()); };
const setThread = (peer, changes) => set({ threads: { ...state.threads, [peer]: { messages: [], more: false, loading: false, error: null, ...state.threads[peer], ...changes } } });

const subscribe = fn => { listeners.add(fn); return () => listeners.delete(fn); };
export const useMessages = () => useSyncExternalStore(subscribe, () => state, () => EMPTY);

/** Çıkış: anahtar bellekten ve tarayıcıdan silinir. */
export function resetMessages() {
    generation++;
    username = null;
    identity = null;
    since = null;
    peers.clear();
    set(EMPTY);
    clearIdentities();
}

let starting = null;

/** Giriş yapan üye için anahtarın durumuna bakar; bu tarayıcıda varsa mesajlar hemen açılır. */
export function startMessages(name) {
    if (username === name) return starting;
    username = name;
    const mine = generation;
    set({ ...EMPTY, key: 'loading' });
    starting = (async () => {
        try {
            const [server, local] = await Promise.all([api.myMessageKey().catch(err => { if (err.status === 404) return null; throw err; }), loadIdentity(name)]);
            if (mine !== generation) return;
            // Başka bir yerde yeni anahtar kurulduysa buradaki işe yaramaz: şifre yeniden istenir
            if (local && server && local.keyId === server.keyId) { identity = local; ready(); }
            else set({ key: server ? 'locked' : 'new' });
        } catch (err) {
            if (mine !== generation) return;
            username = null;
            set({ key: 'error', error: err.message });
        }
    })();
    return starting;
}

function ready() {
    set({ key: 'ready', error: null });
    loadConversations();
}

/** Girişten hemen sonra, şifre elimizdeyken. Yalnızca var olan anahtarı açar; yeni anahtar kurmaz. */
export async function unlockAfterLogin(name, password) {
    const mine = generation;
    await startMessages(name);
    if (mine === generation && state.key === 'locked') unlockMessages(password).catch(() => { /* Mesajlar sayfası şifreyi yeniden ister */ });
}

/**
 * Mesajları vulu şifresiyle açar. Sunucudaki anahtar asla yenisiyle değiştirilmez (eski mesajlar okunamaz olurdu);
 * yenisi yalnızca hiç yoksa ve şifre sunucuca doğrulandıysa kurulur.
 */
export async function unlockMessages(password) {
    const mine = generation, name = username;
    const server = await api.myMessageKey().catch(err => { if (err.status === 404) return null; throw err; });
    let next;
    if (server) {
        next = await restore(server, password);
        if (!next) throw new Error('Mesajlar bu şifreyle açılmadı. Şifren yakın zamanda değiştiyse önce launcher\'a yeni şifrenle bir kez gir.');
    } else {
        await api.login(name, password);
        const made = await createIdentity(password);
        // Bu sırada launcher kurduysa onunki kalsın
        const other = await api.myMessageKey().catch(err => { if (err.status === 404) return null; throw err; });
        if (other) next = await restore(other, password);
        else { await api.putMessageKey({ publicKey: made.identity.publicKey, backup: made.backup }); next = made.identity; }
        if (!next) throw new Error('Mesajlar açılamadı, bir daha dene.');
    }
    if (mine !== generation) return;
    identity = next;
    await saveIdentity(name, next);
    ready();
}

async function peerKey(peer, fresh = false) {
    if (fresh || !peers.has(peer)) {
        const { publicKey, keyId } = await api.messageKey(peer);
        peers.set(peer, { publicKey, keyId });
    }
    return peers.get(peer);
}

async function loadConversations() {
    const mine = generation;
    try {
        // Önce şimdiki an alınır: bundan sonrakileri yoklama getirir, öncekiler kişi listesinde sayılıdır
        const { now } = await api.messageUpdates();
        const conversations = await api.conversations();
        if (mine === generation) since = now;
        if (mine === generation) set({ conversations, unread: conversations.reduce((n, c) => n + c.unread, 0) });
    } catch { if (mine === generation && !state.conversations) set({ conversations: [] }); }
}

async function decode(peer, list) {
    let key = null;
    try { key = await peerKey(peer); } catch { /* karşı taraf hiç kurmamış: çözülemez */ }
    return Promise.all(list.map(async m => ({
        id: m.id, from: m.from, at: m.createdAt, read: !!m.readAt, body: key && await open(identity, key, m),
    })));
}

/** Yazışmayı (ya da öncesini) yükler. */
export async function loadThread(peer, older = false) {
    const mine = generation, thread = state.threads[peer];
    if (thread?.loading) return;
    setThread(peer, { loading: true, error: null });
    try {
        const first = older && thread?.messages[0];
        const list = await api.messagesWith(peer, first ? first.at : undefined);
        const messages = (await decode(peer, list)).reverse();
        if (mine !== generation) return;
        const known = state.threads[peer].messages;
        setThread(peer, { messages: merge(older ? messages : known, older ? known : messages), more: list.length >= 50, loading: false, loaded: true });
        if (!older) markRead(peer);
    } catch (err) {
        if (mine === generation) setThread(peer, { loading: false, error: err.message });
    }
}

const merge = (a, b) => [...new Map([...a, ...b].map(m => [m.id, m])).values()].sort((x, y) => new Date(x.at) - new Date(y.at));

/** Açık yazışmadakiler okundu. Sekme arkadayken okundu sayılmaz. */
export function markRead(peer) {
    if (document.hidden || !state.conversations?.find(c => c.username === peer)?.unread) return;
    const conversations = state.conversations.map(c => (c.username === peer ? { ...c, unread: 0 } : c));
    set({ conversations, unread: conversations.reduce((n, c) => n + c.unread, 0) });
    api.readMessages(peer).catch(() => {});
}

/** Mesajı şifreleyip gönderir; alıcının anahtarı değişmişse yenisiyle bir kez daha dener. */
export async function sendMessage(peer, text) {
    const mine = generation;
    let sent;
    for (const fresh of [false, true]) {
        try {
            sent = await api.sendMessage(await seal(identity, await peerKey(peer, fresh), username, peer, text));
            break;
        } catch (err) {
            if (err.status === 404 && /kullanmadı/.test(err.message)) throw new Error(`${peer} mesajlaşmayı henüz hiç açmamış; launcher'a ya da siteye bir kez girince yazabilirsin.`);
            if (err.status !== 409 || fresh) throw err;
        }
    }
    if (mine !== generation) return;
    setThread(peer, { messages: merge(state.threads[peer]?.messages || [], [{ id: sent.id, from: username, at: sent.createdAt, read: false, body: { text, image: false, card: null } }]) });
    touch(peer, sent.createdAt, 0);
}

export async function deleteMessage(peer, id) {
    await api.deleteMessage(id);
    setThread(peer, { messages: state.threads[peer].messages.filter(m => m.id !== id) });
}

function touch(peer, at, unread) {
    const list = state.conversations || [];
    const old = list.find(c => c.username === peer);
    const conversations = [{ username: peer, lastAt: at, unread: unread + (old?.unread || 0) }, ...list.filter(c => c !== old)];
    set({ conversations, unread: conversations.reduce((n, c) => n + c.unread, 0) });
}

// ── Yoklama ────────────────────────────────────────────────────────────

let since = null, timer = null, polling = false, openPeer = null;
const IDLE = 30 * 1000, ACTIVE = 4 * 1000;

async function poll() {
    if (document.hidden || polling || !['ready', 'locked'].includes(state.key)) return;
    polling = true;
    const mine = generation;
    try {
        // Anahtar açılmadan yalnızca okunmamış sayısı gösterilir
        if (state.key === 'locked') {
            const { unread } = await api.messageUpdates();
            if (mine === generation && state.key === 'locked') set({ unread });
            return;
        }
        if (!since) { await loadConversations(); return; }
        const u = await api.messageUpdates(since);
        if (mine !== generation) return;
        since = u.now;
        const by = {};
        for (const m of u.messages) (by[m.from] ||= []).push(m);
        for (const [peer, list] of Object.entries(by)) {
            if (state.threads[peer]?.loaded) {
                const messages = await decode(peer, list);
                if (mine !== generation) return;
                // Karşı taraf anahtarını yenilediyse eskisiyle çözülemez: bir kez tazelenir
                if (messages.some(m => !m.body)) { peers.delete(peer); messages.splice(0, messages.length, ...await decode(peer, list)); }
                setThread(peer, { messages: merge(state.threads[peer].messages, messages) });
            }
            touch(peer, list[list.length - 1].createdAt, list.length);
            if (peer === openPeer) markRead(peer);
        }
        for (const { peer, upTo } of u.reads) {
            const t = state.threads[peer];
            if (t) setThread(peer, { messages: t.messages.map(m => (m.from === username && new Date(m.at) <= new Date(upTo) ? { ...m, read: true } : m)) });
        }
    } catch { /* bir sonraki turda yeniden denenir */ } finally {
        polling = false;
    }
}

function schedule(ms) {
    clearInterval(timer);
    timer = ms ? setInterval(poll, ms) : null;
}

/** Üye sitedeyken (üst çubukta) bir kez kurulur. */
export function useMessagePolling(name) {
    useEffect(() => {
        startMessages(name)?.then(poll);
        schedule(IDLE);
        const wake = () => { if (!document.hidden) { poll(); if (openPeer) markRead(openPeer); } };
        document.addEventListener('visibilitychange', wake);
        return () => { schedule(0); document.removeEventListener('visibilitychange', wake); };
    }, [name]);
}

/** Mesajlar sayfası açıkken: seçili kişinin yazışması yüklenir, yoklama sıklaşır. */
export function useThread(peer) {
    const { key } = useMessages();
    useEffect(() => {
        if (key !== 'ready') return;
        openPeer = peer || null;
        if (peer) loadThread(peer);
        schedule(ACTIVE);
        return () => { openPeer = null; schedule(IDLE); };
    }, [peer, key]);
}
