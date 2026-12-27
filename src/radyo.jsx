import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { api, fetchAuthImage } from './api.js';
import Icon from './icons.jsx';

// vulu Radyo: üst çubuktaki küçük çalar. Ses öğesi React'in dışında durur; sayfalar arasında gezerken müzik kesilmez.
// Liste her açılışta karışık sırayla çalar, bitince baştan karışır.

const VOLUME = 'vulu.radyo.ses';
let state = { songs: null, current: null, playing: false, loading: false, error: null, volume: .6 };
let audio = null, queue = [], url = null, turn = 0;
const listeners = new Set();
const set = changes => { state = { ...state, ...changes }; listeners.forEach(fn => fn()); };
const useRadio = () => useSyncExternalStore(fn => { listeners.add(fn); return () => listeners.delete(fn); }, () => state, () => state);

function player() {
    if (audio) return audio;
    try { const v = parseFloat(localStorage.getItem(VOLUME)); if (v >= 0 && v <= 1) set({ volume: v }); } catch { /* gizli pencere */ }
    audio = new Audio();
    audio.volume = state.volume;
    audio.onplay = () => set({ playing: true });
    audio.onpause = () => set({ playing: false });
    audio.onended = next;
    return audio;
}

async function loadSongs() {
    player();
    try { set({ songs: await api.songs(), error: null }); } catch (err) { set({ error: err.message }); }
}

async function play(song) {
    const mine = ++turn;
    set({ current: song, loading: true, error: null });
    try {
        const file = await fetchAuthImage(api.songPath(song.id));
        if (mine !== turn) { URL.revokeObjectURL(file); return; }
        if (url) URL.revokeObjectURL(url);
        url = file;
        player().src = file;
        await audio.play();
    } catch {
        if (mine === turn) set({ error: 'Şarkı çalınamadı.' });
    } finally {
        if (mine === turn) set({ loading: false });
    }
}

function next() {
    const songs = state.songs || [];
    if (!songs.length) return;
    if (!queue.length) {
        queue = songs.map(s => [Math.random(), s]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
        if (queue.length > 1 && queue[0].id === state.current?.id) queue.push(queue.shift());
    }
    play(queue.shift());
}

const toggle = () => { if (!state.current) next(); else if (state.playing) audio.pause(); else audio.play().catch(() => set({ error: 'Şarkı çalınamadı.' })); };

function setVolume(volume) {
    player().volume = volume;
    set({ volume });
    try { localStorage.setItem(VOLUME, volume); } catch { /* gizli pencere */ }
}

/** Çıkış yapınca radyo susar. */
export function stopRadio() {
    turn++;
    queue = [];
    if (audio) { audio.pause(); audio.removeAttribute('src'); }
    if (url) { URL.revokeObjectURL(url); url = null; }
    set({ songs: null, current: null, playing: false, loading: false, error: null });
}

export default function Radyo() {
    const r = useRadio();
    const ref = useRef(null);
    const [open, setOpen] = useState(false);
    useEffect(() => {
        const close = e => { if (ref.current?.open && !ref.current.contains(e.target)) ref.current.removeAttribute('open'); };
        document.addEventListener('click', close);
        return () => document.removeEventListener('click', close);
    }, []);
    useEffect(() => { if (open) loadSongs(); }, [open]);

    return (
        <details className="menu radyo" ref={ref} onToggle={e => setOpen(e.currentTarget.open)}>
            <summary aria-label="vulu Radyo" title="vulu Radyo" className={r.playing ? 'caliyor' : ''}><Icon name="radio" size={20} />{r.current && <span className="radyo-ad">{r.current.title}</span>}</summary>
            <div className="menu-panel radyo-panel">
                <div className="radyo-simdi">
                    <button type="button" className="radyo-cal" onClick={toggle} disabled={r.loading || !r.songs?.length} aria-label={r.playing ? 'Duraklat' : 'Çal'}>
                        <Icon name={r.playing ? 'pause' : 'play'} size={18} />
                    </button>
                    <span className="grow"><b>{r.current?.title || 'vulu Radyo'}</b><small>{r.loading ? 'Yükleniyor…' : r.current ? r.current.artist || 'vulu Radyo' : 'Karışık çalar'}</small></span>
                    <button type="button" className="icon-btn" onClick={next} disabled={!r.songs?.length} aria-label="Sonraki şarkı"><Icon name="next" size={18} /></button>
                </div>
                <label className="radyo-ses"><Icon name="volume" size={16} /><input type="range" min="0" max="1" step=".02" value={r.volume} onChange={e => setVolume(+e.target.value)} aria-label="Ses" /></label>
                {r.error && <p className="status error">{r.error}</p>}
                {r.songs?.length === 0 && <p className="muted small">Henüz şarkı yok.</p>}
                <ul className="radyo-liste">
                    {r.songs?.map(s => (
                        <li key={s.id}><button type="button" className={s.id === r.current?.id ? 'on' : ''} onClick={() => play(s)}><b>{s.title}</b>{s.artist && <small>{s.artist}</small>}</button></li>
                    ))}
                </ul>
            </div>
        </details>
    );
}
