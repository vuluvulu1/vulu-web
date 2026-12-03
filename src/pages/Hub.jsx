import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, asset, githubRelease, latestRelease } from '../api.js';
import { Avatar, formatDate } from '../components.jsx';
import { PRODUCTS } from '../products.js';
import { TemaArkaPlan } from '../tema.jsx';
import Wordmark from '../Wordmark.jsx';

/** Ana sayfa: temanın afişi (odakta launcher), ardından bu haftanın birincileri ve diğer araçlar. */
export default function Hub() {
    const canli = useCanli();
    return (
        <div className="tema-sayfa">
            <Afis canli={canli} />
            <div className="t-alt">
                <Birinciler board={canli.board} />
                <Araclar />
            </div>
        </div>
    );
}

const NUMBERS_REFRESH = 30 * 1000;

/** Afişte ve altta gösterilen canlı veriler: çevrimiçi sayısı, son sürüm, bu haftanın birincileri. */
function useCanli() {
    const [stats, setStats] = useState(null);
    const [release, setRelease] = useState(null);
    const [board, setBoard] = useState(null);
    useEffect(() => {
        latestRelease().then(setRelease);
        api.leaderboard('week').then(setBoard).catch(() => setBoard({ categories: [] }));
        let cancelled = false;
        const load = () => api.stats().then(s => { if (!cancelled) setStats(s); }).catch(() => {});
        load();
        const id = setInterval(load, NUMBERS_REFRESH);
        return () => { cancelled = true; clearInterval(id); };
    }, []);
    const leaders = (board?.categories || []).map(c => ({ key: c.key, name: c.name, row: c.rows[0] })).filter(x => x.row);
    return { stats, release, board: board && leaders };
}

/** Temanın afişi: dev "vulu", el yazısı "Launcher", ekran görüntüsü ve altta canlı verilerin aktığı şerit. */
function Afis({ canli: { stats, release, board } }) {
    const surum = release?.tag;
    return (
        <section className="afis" aria-labelledby="afis-baslik">
            <TemaArkaPlan karartma={false} />
            <div className="tema-ust" aria-hidden="true" />
            <div className="afis-ic">
                <Wordmark className="afis-dev" />
                <h1 id="afis-baslik" className="afis-baslik">
                    <Wordmark parca="vulu" className="wm-vulu" />
                    <Wordmark parca="launcher" className="wm-launcher" />
                    <span className="sr-only">vulu Launcher</span>
                </h1>
                <div className="afis-yazi">
                    <p className="afis-giris">Minecraft'ı modlu ya da modsuz oynamak için.</p>
                    <div className="afis-eylem">
                        <Link className="btn-afis" to="/launcher">İndir</Link>
                        <span className="afis-meta">{surum ? <b>{surum}</b> : 'Beta'} · Windows ve Linux</span>
                    </div>
                </div>
                <figure className="afis-foto foto">
                    <img src={asset('img/launcher-shot.webp')} alt="vulu Launcher'ın Oyna ekranı" width="1584" height="984" />
                    <figcaption>Oyna ekranı{surum && <>, {surum}</>}</figcaption>
                </figure>
            </div>
            <Serit stats={stats} release={release} leaders={board} />
        </section>
    );
}

/** Afişin altındaki şerit: canlı veriler yan yana akar (azaltılmış harekette durur ve satıra sığar). */
function Serit({ stats, release, leaders }) {
    const parcalar = [];
    if (stats) parcalar.push(stats.online
        ? <><span className="fire" /><b>{stats.online}</b> kişi çevrimiçi</>
        : <><span className="fire out" />Şu an çevrimiçi kimse yok</>);
    if (release) parcalar.push(<>son sürüm <b>{release.tag}</b>{release.publishedAt && <> · {formatDate(release.publishedAt)}</>}</>);
    for (const l of leaders || []) parcalar.push(<>{l.name.toLocaleLowerCase('tr')}: <b>{l.row.username}</b> · {l.row.display}</>);
    if (!parcalar.length) parcalar.push(<>vulu Minecraft sunucusu</>);
    // Akış kesintisiz görünsün diye satır geniş ekranı dolduracak kadar tekrarlanır; tekrarlar ekran okuyucudan gizlidir
    const tekrar = Math.ceil(6 / parcalar.length);
    const satir = gizli => (
        <ul className="serit-satir" aria-hidden={gizli || undefined}>
            {Array.from({ length: tekrar }, (_, t) => parcalar.map((p, i) => (
                <li key={t + '-' + i} aria-hidden={(!gizli && t > 0) || undefined}>{p}</li>
            )))}
        </ul>
    );
    return (
        <div className="serit">
            <div className="serit-akis">{satir(false)}{satir(true)}</div>
        </div>
    );
}

/** Bu haftanın birincileri: numaralı liste. */
function Birinciler({ board }) {
    return (
        <section className="t-liste" aria-labelledby="birinciler-baslik">
            <h2 id="birinciler-baslik">Bu hafta</h2>
            <ol className="t-siralar" aria-busy={!board}>
                {!board && [0, 1, 2].map(i => <li key={i} className="t-sira t-sira-bos" aria-hidden="true" />)}
                {board?.map((l, i) => (
                    <li key={l.key} className="t-sira">
                        <span className="t-sira-no" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                        <Avatar username={l.row.username} version={l.row.avatarVersion} size={40} />
                        <span className="t-sira-ad"><b>{l.row.username}</b><small>{l.name.toLocaleLowerCase('tr')}</small></span>
                        <span className="t-sira-deger">{l.row.display}</span>
                    </li>
                ))}
            </ol>
            {board && board.length === 0 && <p className="t-not">Bu hafta henüz kimse oynamadı.</p>}
            <Link className="t-devam" to="/liderlik">Liderlik tablosu</Link>
        </section>
    );
}

const TOOLS = PRODUCTS.filter(p => p.repo);

function Araclar() {
    const [versions, setVersions] = useState({});
    useEffect(() => {
        for (const p of TOOLS) githubRelease(p.repo, p.asset).then(r => r && setVersions(v => ({ ...v, [p.slug]: r.tag })));
    }, []);
    return (
        <section className="t-liste" aria-labelledby="araclar-baslik">
            <h2 id="araclar-baslik">Diğer araçlar</h2>
            <div className="t-araclar">
                {TOOLS.map(p => <AracKarti key={p.slug} product={p} version={versions[p.slug]} />)}
            </div>
        </section>
    );
}

export function AracKarti({ product: p, version }) {
    return (
        <Link to={'/' + p.slug} className="t-arac">
            <img src={asset(p.shot[0])} alt="" width="160" height="100" loading="lazy" style={{ objectPosition: p.slug === 'server-panel' ? 'left top' : 'center top' }} />
            <span className="t-arac-ad">
                <b>{p.short || p.name}</b>
                <span className="mono">{version || p.platforms}</span>
            </span>
            <span className="t-ok" aria-hidden="true">→</span>
        </Link>
    );
}
