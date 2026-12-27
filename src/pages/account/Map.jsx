import { useEffect, useRef, useState } from 'react';
import { api, fetchAuthImage } from '../../api.js';
import { Avatar, timeAgo, useLoad, useUsers } from '../../components.jsx';
import Icon from '../../icons.jsx';

const DIMS = [['overworld', 'Dünya'], ['the_nether', 'Nether'], ['the_end', 'End']];
const TILE = 512;                    // karonun kenarı (piksel); en yakın düzeyde 1 blok = 1 piksel
const MIN = .06, MAX = 6;            // ekran pikseli / blok
const PLAYERS = 5000;

/**
 * Canlı dünya haritası; üye bölümünün zeminidir ve ana ekranda (acik) gezilir. Sürükleyerek gez, tekerlek ya da iki parmakla
 * yakınlaş. Kendin ve arkadaşların görünür. Harita yoksa hiçbir şey çizmez, yerinde günün teması kalır (onHazir ile bildirilir).
 */
export default function WorldMap({ acik, onHazir }) {
    const { data } = useLoad(() => api.mapInfo().catch(() => null));
    const [dim, setDim] = useState('overworld');
    const dims = DIMS.filter(([key]) => data?.enabled && data.dims[key]);
    const hazir = dims.length > 0;
    useEffect(() => { onHazir(hazir); }, [hazir]);
    if (!hazir) return null;
    const current = data.dims[dim] ? dim : dims[0][0];
    return <Viewer key={current} acik={acik} dim={current} info={data.dims[current]} dims={dims} setDim={setDim} />;
}

/** Karo belleği: bir kez indirilen karo sayfa açık kaldıkça saklanır. Olmayan karo null'dır. */
function useTiles(onLoad) {
    const tiles = useRef(new Map());
    useEffect(() => () => { for (const t of tiles.current.values()) if (t.url) URL.revokeObjectURL(t.url); tiles.current.clear(); }, []);
    return (path, wanted) => {
        const hit = tiles.current.get(path);
        if (hit || !wanted) return hit?.img || null;
        const entry = { img: null, url: null };
        tiles.current.set(path, entry);
        fetchAuthImage(path).then(url => {
            entry.url = url;
            const img = new Image();
            img.onload = () => { entry.img = img; onLoad(); };
            img.src = url;
        }).catch(err => { if (err.status !== 404) tiles.current.delete(path); });
        return null;
    };
}

function Viewer({ acik, dim, info, dims, setDim }) {
    const users = useUsers();
    const canvas = useRef(null), layer = useRef(null);
    const view = useRef({ x: 0, z: 0, scale: .5 });      // ortadaki blok ve ölçek
    const frame = useRef(0);
    const gezdi = useRef(false);                         // elle gezildiyse harita kendiliğinden kaymaz
    const [players, setPlayers] = useState([]);
    const [cursor, setCursor] = useState(null);
    const redraw = () => { frame.current ||= requestAnimationFrame(() => { frame.current = 0; draw(); }); };
    const tile = useTiles(redraw);
    const zooms = info.zooms ?? 3;
    const regions = info.regions || {};

    function draw() {
        const el = canvas.current;
        if (!el) return;
        const ratio = Math.min(2, devicePixelRatio || 1), w = el.clientWidth, h = el.clientHeight;
        if (el.width !== Math.round(w * ratio) || el.height !== Math.round(h * ratio)) { el.width = Math.round(w * ratio); el.height = Math.round(h * ratio); }
        const g = el.getContext('2d'), { x, z, scale } = view.current;
        g.setTransform(ratio, 0, 0, ratio, 0, 0);
        g.clearRect(0, 0, w, h);
        // Ekranda bir piksele yaklaşık bir karo pikseli düşen düzey
        const zoom = Math.max(0, Math.min(zooms, Math.floor(Math.log2(1 / scale) + .3)));
        const span = TILE << zoom, size = span * scale;
        g.imageSmoothingEnabled = scale * (1 << zoom) < 1;
        const left = x - w / 2 / scale, top = z - h / 2 / scale;
        for (let tx = Math.floor(left / span); tx * span < left + w / scale; tx++) {
            for (let tz = Math.floor(top / span); tz * span < top + h / scale; tz++) {
                if (!exists(regions, tx, tz, zoom)) continue;
                const px = (tx * span - left) * scale, pz = (tz * span - top) * scale;
                const img = tile(api.mapTilePath(dim, zoom, tx, tz), true);
                if (img) { g.drawImage(img, px, pz, size + .5, size + .5); continue; }
                // İnene kadar daha uzak düzeyin aynı parçası gösterilir
                for (let up = 1; zoom + up <= zooms; up++) {
                    const far = tile(api.mapTilePath(dim, zoom + up, tx >> up, tz >> up), false);
                    if (!far) continue;
                    const part = TILE >> up;
                    g.drawImage(far, (tx & ((1 << up) - 1)) * part, (tz & ((1 << up) - 1)) * part, part, part, px, pz, size + .5, size + .5);
                    break;
                }
            }
        }
        for (const pin of layer.current.children) {
            pin.style.transform = `translate(${(pin.dataset.x - left) * scale}px, ${(pin.dataset.z - top) * scale}px)`;
        }
    }

    const zoomAt = (factor, px, pz) => {
        const v = view.current, r = canvas.current.getBoundingClientRect();
        const dx = (px ?? r.width / 2) - r.width / 2, dz = (pz ?? r.height / 2) - r.height / 2;
        gezdi.current = true;
        const scale = Math.max(MIN, Math.min(MAX, v.scale * factor));
        view.current = { x: v.x + dx / v.scale - dx / scale, z: v.z + dz / v.scale - dz / scale, scale };
        redraw();
    };
    // Telefonda alt yarıyı sohbet kapladığı için oyuncu biraz yukarıya ortalanır
    const goTo = (p, scale = Math.max(1.5, view.current.scale)) => {
        const kay = canvas.current.clientWidth <= 900 ? canvas.current.clientHeight * .16 / scale : 0;
        gezdi.current = true;
        view.current = { x: p.x, z: p.z + kay, scale };
        redraw();
    };

    useEffect(() => {
        const el = canvas.current, fingers = new Map();
        const at = e => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
        const down = e => { el.setPointerCapture(e.pointerId); fingers.set(e.pointerId, at(e)); };
        const move = e => {
            const [px, pz] = at(e), v = view.current;
            setCursor([Math.floor(v.x + (px - el.clientWidth / 2) / v.scale), Math.floor(v.z + (pz - el.clientHeight / 2) / v.scale)]);
            const old = fingers.get(e.pointerId);
            if (!old) return;
            const other = [...fingers].find(([id]) => id !== e.pointerId)?.[1];
            fingers.set(e.pointerId, [px, pz]);
            gezdi.current = true;
            const share = fingers.size > 1 ? .5 : 1;
            view.current = { ...v, x: v.x - (px - old[0]) * share / v.scale, z: v.z - (pz - old[1]) * share / v.scale };
            if (other) {
                const before = Math.hypot(old[0] - other[0], old[1] - other[1]), now = Math.hypot(px - other[0], pz - other[1]);
                if (before > 10) zoomAt(now / before, (px + other[0]) / 2, (pz + other[1]) / 2);
            }
            redraw();
        };
        const up = e => fingers.delete(e.pointerId);
        const wheel = e => { e.preventDefault(); zoomAt(Math.exp(-e.deltaY * .0015), ...at(e)); };
        el.addEventListener('pointerdown', down);
        el.addEventListener('pointermove', move);
        el.addEventListener('pointerup', up);
        el.addEventListener('pointercancel', up);
        el.addEventListener('wheel', wheel, { passive: false });
        const size = new ResizeObserver(redraw);
        size.observe(el);
        return () => {
            el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move);
            el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); el.removeEventListener('wheel', wheel);
            size.disconnect(); cancelAnimationFrame(frame.current); frame.current = 0;
        };
    }, []);

    useEffect(() => {
        if (!acik) return;
        let cancelled = false;
        const load = () => { if (!document.hidden) api.mapPlayers().then(r => { if (!cancelled) setPlayers(r.players); }).catch(() => {}); };
        load();
        const timer = setInterval(load, PLAYERS);
        return () => { cancelled = true; clearInterval(timer); };
    }, [acik]);
    const here = players.filter(p => p.dim === dim);
    useEffect(() => {
        // İlk açılışta oyunda biri varsa harita onun olduğu yerden başlar
        if (here.length && !gezdi.current) goTo(here[0], 1);
        else redraw();
    }, [players]);

    return (
        <div className="harita">
            <canvas ref={canvas} tabIndex={0} aria-label="Dünya haritası. Ok tuşlarıyla gez, artı ve eksiyle yakınlaş."
                onPointerLeave={() => setCursor(null)}
                onKeyDown={e => {
                    const step = 80 / view.current.scale, go = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
                    if (go) { e.preventDefault(); view.current = { ...view.current, x: view.current.x + go[0], z: view.current.z + go[1] }; redraw(); }
                    else if (e.key === '+' || e.key === '=') zoomAt(1.4);
                    else if (e.key === '-') zoomAt(1 / 1.4);
                }} />
            <div className="harita-kisiler" ref={layer} aria-hidden="true">
                {here.map(p => <span key={p.name} data-x={p.x} data-z={p.z}><i><Avatar username={p.name} version={users[p.name]?.avatarVersion} size={34} /><b>{p.name}</b></i></span>)}
            </div>
            <div className="harita-golge" aria-hidden="true" />
            <div className="harita-arac">
                <div className="segmented">
                    <button type="button" onClick={() => zoomAt(1.5)} aria-label="Yakınlaş"><Icon name="plus" size={18} /></button>
                    <button type="button" onClick={() => zoomAt(1 / 1.5)} aria-label="Uzaklaş"><Icon name="minus" size={18} /></button>
                </div>
                {dims.length > 1 && <div className="segmented">{dims.map(([key, name]) => <button key={key} type="button" className={key === dim ? 'on' : ''} aria-pressed={key === dim} onClick={() => setDim(key)}>{name}</button>)}</div>}
                {players.map(p => (
                    <button key={p.name} type="button" className="harita-git" title="Haritada göster" onClick={() => (p.dim === dim ? goTo(p) : setDim(p.dim))}>
                        <Avatar username={p.name} version={users[p.name]?.avatarVersion} size={20} />{p.you ? 'Sen' : p.name}
                    </button>
                ))}
            </div>
            <p className="harita-alt">{cursor ? <span className="mono">{cursor[0]}, {cursor[1]}</span> : <>Son çizim {timeAgo(info.updatedAt)}</>}</p>
        </div>
    );
}

/** Bu karoda çizilmiş en az bir bölge var mı? Yoksa hiç istenmez. */
function exists(regions, tx, tz, zoom) {
    const n = 1 << zoom;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (`${tx * n + i},${tz * n + j}` in regions) return true;
    return false;
}
