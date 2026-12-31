// Liderlik: vulu sunucusunun istatistiklerinden (API: /progress/leaderboard). Herkese açık.
// Bir anda tek dal gösterilir: ilk üç oyuncu kürsüde skinleriyle durur, kalanlar yanda sıralanır.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { Avatar, colorOf, Empty, timeAgo, useLoad, useUsers } from '../components.jsx';
import { SkinPreview } from '../images.jsx';
import { TemaArkaPlan } from '../tema.jsx';

const PERIODS = [['week', 'Bu hafta'], ['season', 'Sezon'], ['all', 'Tüm zamanlar']];

// Dalın çizgi simgesi (API emoji gönderir; emojiler her sistemde farklı göründüğü için kullanılmaz)
const SIMGELER = {
    playtime: <><circle cx="12" cy="13" r="8" /><path d="M12 9v4l3 2M9 2h6" /></>,
    diamonds: <><path d="M6 3h12l3 6-9 12L3 9z" /><path d="M3 9h18M9 3l3 18 3-18" /></>,
    deaths: <><path d="M12 3a7 7 0 0 0-7 7v4l2 2v3h10v-3l2-2v-4a7 7 0 0 0-7-7z" /><circle cx="9" cy="11" r="1.5" /><circle cx="15" cy="11" r="1.5" /></>,
    distance: <><circle cx="12" cy="12" r="9" /><path d="M15.5 8.5l-2 5-5 2 2-5z" /></>,
};
function Simge({ dal, size = 22 }) {
    if (!SIMGELER[dal]) return null;
    return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round">{SIMGELER[dal]}</svg>;
}

/** Hotbar'dan açılınca pencerenin içinde (uye), /liderlik adresinde temanın önünde durur. */
function Cerceve({ uye, children }) {
    if (uye) return <div className="lb"><div className="lb-ic">{children}</div></div>;
    return (
        <section className="tema-kahraman lb">
            <TemaArkaPlan karartma={false} />
            <div className="tema-ust" aria-hidden="true" />
            <div className="lb-ic"><h1 className="t-baslik">Liderlik</h1><div className="lb-pano">{children}</div></div>
        </section>
    );
}

export default function Leaderboard({ uye = false }) {
    const [period, setPeriod] = useState('week');
    const [secili, setSecili] = useState(null);
    const { status, user } = useAuth();
    const { data, error, loading } = useLoad(() => api.leaderboard(period), [period]);
    const dallar = data?.categories || [];
    const dal = dallar.find(c => c.key === secili) || dallar[0];

    return (
        <Cerceve uye={uye}>
            <header className="lb-head">
                <p className="lb-sure">{data && data.period === period && <Sure data={data} />}</p>
                <div className="lb-donem" role="group" aria-label="Dönem">
                    {PERIODS.map(([key, label]) => (
                        <button key={key} type="button" aria-pressed={period === key} className={period === key ? 'on' : ''} onClick={() => setPeriod(key)}>{label}</button>
                    ))}
                </div>
            </header>

            {error && <Empty icon="trophy" title="Tablo alınamadı">{error}</Empty>}
            {loading && !data && <div className="skeleton lb-bekle"><span className="sr-only">Yükleniyor</span></div>}
            {data && !dal && <Empty icon="trophy" title="Şu an açık bir dal yok" />}
            {dal && (
                <div className={'lb-govde' + (loading ? ' yenileniyor' : '')} aria-busy={loading}>
                    <div className="lb-dallar" role="group" aria-label="Dal">
                        {dallar.map(c => (
                            <button key={c.key} type="button" aria-pressed={c === dal} className={c === dal ? 'on' : ''} onClick={() => setSecili(c.key)}>
                                <Simge dal={c.key} size={26} />
                                <span><b>{c.name}</b><small>{c.rows[0]?.username || 'Henüz kimse yok'}</small></span>
                            </button>
                        ))}
                    </div>
                    <Dal key={`${data.period}-${dal.key}`} dal={dal} period={data.period} uyeMi={status === 'in'} ben={user?.username} />
                    {data.period === 'week' && <GecenHafta hafta={data.lastWeek} uyeMi={status === 'in'} />}
                </div>
            )}
        </Cerceve>
    );
}

/** Dönemin ne zaman biteceği: "Bitmesine 3 gün 5 saat". */
function Sure({ data }) {
    const [, tazele] = useState(0);
    useEffect(() => { const t = setInterval(() => tazele(n => n + 1), 60 * 1000); return () => clearInterval(t); }, []);
    const guncel = data.updatedAt && <small>Son güncelleme {timeAgo(data.updatedAt)}</small>;
    if (data.period === 'all') return <><b>Sunucunun başından beri</b>{guncel}</>;
    if (data.period === 'season' && !data.season) return <b>Şu an süren bir sezon yok</b>;
    const bitis = data.period === 'week' ? data.weekEnd : data.season.endsAt;
    return (
        <>
            <b>{data.period === 'season' && `${data.season.name}: `}{kalan(bitis)}</b>
            <small>{data.period === 'week' ? 'Birinciler Haftanın Şampiyonu pelerinini alır' : new Date(bitis).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }) + ' günü biter'}</small>
        </>
    );
}

function kalan(iso) {
    const dk = Math.floor((new Date(iso) - Date.now()) / 60000);
    if (dk <= 0) return 'Yeni dönem başlamak üzere';
    const gun = Math.floor(dk / 1440), saat = Math.floor(dk / 60) % 24;
    if (gun) return `Bitmesine ${gun} gün${saat ? ` ${saat} saat` : ''}`;
    return saat ? `Bitmesine ${saat} saat ${dk % 60} dk` : `Bitmesine ${dk} dk`;
}

function Ad({ r, uyeMi }) {
    return uyeMi ? <Link to={`/u/${r.username}`} title={r.username}>{r.username}</Link> : <span title={r.username}>{r.username}</span>;
}

/** Seçili dal: kürsü ve dördüncüden sonrası. */
function Dal({ dal, period, uyeMi, ben }) {
    const kursu = dal.rows.slice(0, 3), kalanlar = dal.rows.slice(3);
    if (!kursu.length) return <Empty icon="trophy" title="Kürsü boş">Bu dalda henüz kimsenin puanı yok.</Empty>;
    const Kursu = uyeMi ? UyeKursu : KursuSahne;
    return (
        <div className={'lb-dal' + (kalanlar.length ? '' : ' tek')}>
            <Kursu rows={kursu} uyeMi={uyeMi} />
            <div className="lb-yan">
                {uyeMi && <Durumum dal={dal} period={period} ben={ben} />}
                {kalanlar.length > 0 && (
                    <ol className="lb-rows" start={4}>
                        {kalanlar.map(r => (
                            <li key={r.username} className={r.username === ben ? 'ben' : ''} style={{ '--oran': r.value / dal.rows[0].value }}>
                                <span className="lb-rank">{r.rank}</span>
                                <Avatar username={r.username} version={r.avatarVersion} size={30} />
                                <span className="lb-ad"><Ad r={r} uyeMi={uyeMi} /></span>
                                <span className="lb-deger">{r.display}</span>
                            </li>
                        ))}
                    </ol>
                )}
            </div>
        </div>
    );
}

/** Skin bilgisi üye listesinden gelir ve giriş ister; girişsiz sayfada herkes düz karakterle durur. */
function UyeKursu(props) {
    return <KursuSahne {...props} users={useUsers()} />;
}

function KursuSahne({ rows, uyeMi, users }) {
    return (
        <ol className="lb-kursu">
            {rows.map(r => (
                <li key={r.username} className={'k' + r.rank}>
                    <Karakter username={r.username} profil={users?.[r.username]} />
                    <div className="lb-blok">
                        <span className="lb-sira">{r.rank}</span>
                        <b className="lb-ad"><Ad r={r} uyeMi={uyeMi} /></b>
                        <span className="lb-deger">{r.display}</span>
                    </div>
                </li>
            ))}
        </ol>
    );
}

/** Oyuncunun skiniyle önden duruşu; skini yoksa ya da açılmazsa adının renginde düz bir karakter. */
function Karakter({ username, profil }) {
    const [olmadi, setOlmadi] = useState(false);
    return (
        <div className="lb-karakter" aria-hidden="true">
            {profil?.skinHash && !olmadi
                ? <SkinPreview hash={profil.skinHash} model={profil.skinModel} onError={() => setOlmadi(true)} />
                : (
                    <svg viewBox="0 0 16 32" shapeRendering="crispEdges" style={{ color: colorOf(username) }}>
                        <path fill="#b4846c" d="M4 0h8v8H4zM0 12h4v8H0zM12 12h4v8h-4z" />
                        <path fill="#2a1d10" d="M4 0h8v2H4zM4 2h1v1H4zM11 2h1v1h-1z" />
                        <path fill="#f3ece2" d="M5 4h1v1H5zM10 4h1v1h-1z" /><path fill="#2a1d10" d="M6 4h1v1H6zM9 4h1v1H9z" />
                        <path fill="currentColor" d="M0 8h16v4H0zM4 12h8v8H4z" />
                        <path fill="#34303f" d="M4 20h8v12H4z" /><path fill="#24212d" d="M8 20h4v12H8zM4 30h8v2H4z" />
                    </svg>
                )}
        </div>
    );
}

/** Üyenin bu daldaki yeri ve bir üst sıraya ne kadar kaldığı. */
function Durumum({ dal, period, ben }) {
    const i = dal.rows.findIndex(r => r.username === ben);
    const sinir = period === 'all' ? 25 : 10;   // API'nin gönderdiği satır sayısı
    let baslik, not;
    if (i > 0) {
        const ust = dal.rows[i - 1];
        baslik = `${i + 1}. sıradasın`;
        not = `${ust.username} ile aranda ${miktar(dal.unit, ust.value - dal.rows[i].value)} var.`;
    } else if (i === 0) {
        baslik = 'Birincisin';
        not = dal.rows[1] ? `${dal.rows[1].username} ${miktar(dal.unit, dal.rows[0].value - dal.rows[1].value)} arkanda.` : 'Şimdilik rakibin yok.';
    } else if (dal.rows.length < sinir) {
        baslik = 'Henüz sıralamada değilsin';
        not = 'Sunucuda oynadıkça buraya girersin.';
    } else {
        baslik = `İlk ${sinir} içinde değilsin`;
        not = `Son sıradaki ${dal.rows.at(-1).username}: ${dal.rows.at(-1).display}`;
    }
    return <p className="lb-ben"><b>{baslik}</b><span>{not}</span></p>;
}

/** İki sıra arasındaki fark, dalın biriminde (API'deki display ile aynı biçim). */
function miktar(unit, n) {
    if (unit === 'time') {
        const dk = Math.floor(n / 1200), sa = Math.floor(dk / 60);
        return sa ? `${sa} sa ${dk % 60} dk` : dk ? `${dk} dk` : '1 dakikadan az';
    }
    if (unit === 'distance') return n >= 100000 ? `${(n / 100000).toFixed(1).replace('.', ',')} km` : `${Math.round(n / 100)} m`;
    return `${n} fark`;
}

function GecenHafta({ hafta, uyeMi }) {
    const kazananlar = hafta?.winners.filter(w => w.winner) || [];
    if (!kazananlar.length) return null;
    return (
        <section className="lb-gecen">
            <h2>Geçen haftanın şampiyonları</h2>
            <ul>
                {kazananlar.map(w => (
                    <li key={w.key}><Simge dal={w.key} /><span><small>{w.name}</small><b className="lb-ad"><Ad r={w.winner} uyeMi={uyeMi} /></b></span></li>
                ))}
            </ul>
        </section>
    );
}
