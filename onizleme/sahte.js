// vulu-api'nin yerine geçen örnek veri. Buradaki kişilerin, yazıların, konumların ve sayıların hepsi uydurmadır.
// Sayfanın /api'ye ve /releases'e giden bütün istekleri burada yanıtlanır, hiçbiri ağa çıkmaz. Yapılan değişiklikler
// (mesaj, beğeni, arkadaşlık...) yalnızca sayfa yenilenene kadar durur.
import { API_URL, api, asset } from '../src/api.js';
import { bolgeler } from './dunya.js';
import { avatar, pelerin, skin } from './gorsel.js';

const kareDosyalari = import.meta.glob('./kareler/*.webp', { eager: true, query: '?url', import: 'default' });
const kareUrl = (ad, kucuk) => kareDosyalari[`./kareler/${ad}${kucuk ? '-kucuk' : ''}.webp`];

const DK = 60000, SAAT = 60 * DK, GUN = 24 * SAAT;
const acilis = Date.now();
const once = ms => new Date(acilis - ms).toISOString();
const simdi = () => new Date().toISOString();
let sayac = 1;
const kimlik = () => 'ornek' + sayac++;

// ── Üyeler ─────────────────────────────────────────────────────────────
const BEN = 'misafir';
const KISILER = {
    misafir: [{ ten: '#d9a582', sac: '#3a2618', goz: '#3b6ea5', ust: '#8e1b2b', alt: '#2f3344', ayak: '#1c1a1e', serit: '#e8b64c' }, 'Bu profil örnek. Gezip düğmeleri deneyebilirsin.', 212],
    kuzey_isigi: [{ ten: '#e8c1a0', sac: '#d8d2c4', goz: '#2b9c8a', ust: '#1f6f78', alt: '#23303d', ayak: '#111820', uzun: true, serit: '#9ff4ff' }, 'Kar biyomunda yaşıyorum, sıcak çorba getirene kapım açık.', 340],
    TasUstasi: [{ ten: '#b98463', sac: '#2a1d14', goz: '#5a3a1a', ust: '#6b6f76', alt: '#4a3a2a', ayak: '#221a14', sakal: true }, 'Kale işi alınır. Taş senden, işçilik benden.', 505],
    lodos: [{ ten: '#c99371', sac: '#7a3b1d', goz: '#3f6b2f', ust: '#d0682a', alt: '#3b4a6b', ayak: '#20242f' }, 'Haritanın sonunu arıyorum.', 268],
    baykus: [{ ten: '#8a5a3c', sac: '#15110f', goz: '#e0a83a', ust: '#3a2a52', alt: '#1b1826', ayak: '#0d0b12', uzun: true }, 'Gece vardiyası.', 187],
    sarmasik: [{ ten: '#e3b594', sac: '#5b2f16', goz: '#3f7a3a', ust: '#4f8a3c', alt: '#6a4f2f', ayak: '#33251a', uzun: true }, 'Bahçe, çiftlik, kiraz ağaçları.', 154],
    cakiltasi: [{ ten: '#d6a98a', sac: '#8a8f96', goz: '#54606e', ust: '#b9bdc4', alt: '#5a6069', ayak: '#2e3238' }, '', 96],
    yakamoz: [{ ten: '#c08a68', sac: '#1c2b4a', goz: '#4f9fe0', ust: '#234a8c', alt: '#16233f', ayak: '#0c1322', serit: '#8fd0ff' }, 'Denizin altında bir üs kuruyoruz.', 121],
    KomurMadeni: [{ ten: '#a8785a', sac: '#111', goz: '#333', ust: '#2b2b30', alt: '#3a3026', ayak: '#151210', sakal: true, serit: '#f2a33a' }, 'Katman 11.', 233],
    pusula: [{ ten: '#dcae8d', sac: '#a8642a', goz: '#7a4a1f', ust: '#a03a3a', alt: '#d2c3a0', ayak: '#4a3322' }, 'Yol tarifi verilir.', 61],
};
const sira = Object.keys(KISILER);
const ROLLER = { TasUstasi: [{ id: 'r1', name: 'Mimar', color: '#c9a25a' }], yakamoz: [{ id: 'r2', name: 'Kâşif', color: '#6fb4ff' }], misafir: [{ id: 'r3', name: 'Ziyaretçi', color: '#e07a6a' }] };

const PELERINLER = [
    ['kurucu', 'Kurucu', 'vulu\'yu ilk günlerde kuranlara verildi.', { zemin: '#7a1420', kenar: '#e8b64c', amblem: 'v', renk: '#e8b64c' }],
    ['sezon', 'Sezon 1', 'Sezon görevlerinin hepsini bitir ya da sezon seviyesi 10\'a ulaş.', { zemin: '#2a1650', kenar: '#9d7bff', amblem: 'bir', renk: '#d7c8ff' }],
    ['sampiyon', 'Haftanın Şampiyonu', 'Haftalık liderlik tablosunda bir dalda birinci ol.', { zemin: '#0f3d4a', kenar: '#4fd1c5', amblem: 'kupa', renk: '#f6d55c' }],
    ['etkinlik', 'Etkinlik Birincisi', 'Bir vulu etkinliğini birincilikle bitir.', { zemin: '#6b4a00', kenar: '#ffe08a', amblem: 'tac', renk: '#fff2c2' }],
    ['mesale', 'Meşale', 'vulu etkinliklerine katılanlara verilir.', { zemin: '#2b1408', kenar: '#ff7a1a', amblem: 'alev', renk: '#ff9a3c' }],
    ['yildiz', 'Yıldız', 'Topluluğa büyük katkısı olanlara verilir.', { zemin: '#101a3a', kenar: '#8fb6ff', amblem: 'yildiz', renk: '#ffffff' }],
].map(([key, name, earn, d]) => ({ key, name, earn, hash: 'pelerin-' + key, texture: pelerin(d) }));
const takili = { misafir: 'mesale', TasUstasi: 'kurucu', kuzey_isigi: 'sampiyon', lodos: 'sezon' };

const PAKET_ADLARI = ['vulu Örnek', 'Gökyüzü Adaları', 'Sade Hayatta Kalma'];
const uyeler = Object.fromEntries(sira.map((ad, i) => [ad, {
    username: ad, isAdmin: false, avatarVersion: 1, bannerVersion: i % 3 === 2 ? 0 : 1, bio: KISILER[ad][1], roles: ROLLER[ad] || [],
    playtime: { totalSeconds: KISILER[ad][2] * 3600 + i * 740, top: PAKET_ADLARI.map((name, j) => ({ name, seconds: Math.round(KISILER[ad][2] * 3600 * [.62, .27, .11][(j + i) % 3]) })).sort((a, b) => b.seconds - a.seconds) },
    skinHash: 'skin-' + ad, skinModel: KISILER[ad][0].uzun ? 'slim' : 'default',
    capeKey: takili[ad] || '', capeHash: takili[ad] ? 'pelerin-' + takili[ad] : '', createdAt: once((60 + i * 17) * GUN), lastSeenAt: once(i * i * 47 * DK), packCount: 0,
}]));
const ben = uyeler[BEN];

const yuklenen = {};   // ziyaretçinin bu sekmede seçtiği resimler
const AFIS = { misafir: 'kasaba', kuzey_isigi: 'zirve', lodos: 'orman', baykus: 'gece', cakiltasi: 'kiraz', yakamoz: 'kiraz', pusula: 'orman' };
api.avatarUrl = ad => yuklenen[ad + 'avatar'] || avatar(ad, KISILER[ad][0]);
api.bannerUrl = ad => yuklenen[ad + 'banner'] || kareUrl(AFIS[ad] || 'kasaba');
api.skinUrl = hash => yuklenen[hash] || PELERINLER.find(p => p.hash === hash)?.texture || (KISILER[hash.slice(5)] ? skin(hash, KISILER[hash.slice(5)][0]) : '');
api.packCoverUrl = p => kareUrl(p.kapak, true);

// ── Sunucu, sohbet, çevrimiçi ──────────────────────────────────────────
const SUNUCU = { id: 'ornek-sunucu', name: 'vulu Örnek', address: 'oyna.ornek.invalid', description: 'Topluluğun hayatta kalma sunucusu.', packId: 'ornek-paket', mcVersion: '1.21.1', chat: true };
const cevrimici = () => [
    ['kuzey_isigi', 'playing'], ['TasUstasi', 'playing'], ['lodos', 'playing'], ['sarmasik', 'playing'], ['yakamoz', 'launcher'], ['pusula', 'launcher'], ['KomurMadeni', 'playing', 'Gökyüzü Adaları'],
].map(([username, state, instance]) => ({ username, state, friend: arkadas.friends.includes(username), server: state === 'playing' && !instance ? SUNUCU.name : null, instance: instance || (state === 'playing' ? 'vulu Örnek' : null), mcVersion: state === 'playing' ? '1.21.1' : null, loader: state === 'playing' ? 'fabric' : null }));

const sohbet = [];
const soyle = (at, name, text, kind = 'chat') => sohbet.push({ seq: sohbet.length + 1, at, kind, name, text });
[
    [95, 'TasUstasi', null, 'join'], [93, 'TasUstasi', 'selam, kulenin ikinci katına başlıyorum'], [90, 'lodos', null, 'join'], [88, 'lodos', 'batıdaki gölün ortasında ada var, oraya köprü kurulur mu'],
    [86, 'TasUstasi', 'kurulur, 300 blok kadar taş lazım'], [71, 'sarmasik', null, 'join'], [70, 'sarmasik', 'kiraz fidanı isteyen var mı, sandık doldu'], [68, 'lodos', 'bana 10 tane ayır'],
    [52, 'baykus', 'creeper tarlaya girdi, haberiniz olsun'], [51, 'sarmasik', 'yine mi'], [44, 'baykus', null, 'leave'], [31, 'kuzey_isigi', null, 'join'], [30, 'kuzey_isigi', 'kuzeydeki dağda zümrüt buldum'],
    [27, 'TasUstasi', 'koordinatı kasaba panosuna yazsana'], [14, 'kuzey_isigi', 'yazdım'], [6, 'lodos', 'akşam ejderhaya gidiyor muyuz'], [4, 'sarmasik', 'ben varım, iksirler hazır'],
].forEach(([dk, ad, yazi, tur]) => soyle(once(dk * DK), ad, yazi || '', tur));
// Sayfa açıkken arada bir yeni satır düşer
[['TasUstasi', 'köprünün ayakları bitti'], ['kuzey_isigi', 'yatak getiren olursa sabahı atlayalım'], ['sarmasik', 'tarlada buğday hazır, alan alsın'], ['lodos', 'adaya vardım, manzara çok iyi'], ['TasUstasi', 'geliyorum'], ['kuzey_isigi', 'ejderha için 9 gibi toplanalım']]
    .forEach(([ad, yazi], i) => setTimeout(() => soyle(simdi(), ad, yazi), (i + 1) * 24000));

// ── Arkadaşlar ve mesajlar ─────────────────────────────────────────────
const arkadas = { friends: ['kuzey_isigi', 'TasUstasi', 'lodos', 'baykus', 'yakamoz'], incoming: ['sarmasik'], outgoing: ['cakiltasi'] };
const cikar = ad => { for (const k of Object.keys(arkadas)) arkadas[k] = arkadas[k].filter(x => x !== ad); };

const mesajlar = [];
const mesaj = (at, from, to, cipher, okundu = true) => { const m = { id: kimlik(), from, to, cipher, createdAt: at, readAt: okundu ? at : null }; mesajlar.push(m); return m; };
[
    [2 * GUN + 200 * DK, 'TasUstasi', BEN, 'Selam, kasabaya hoş geldin. Kendine bir ev yeri seçtin mi?'], [2 * GUN + 188 * DK, BEN, 'TasUstasi', 'Selam! Meydanın arkasındaki boşluğu düşünüyorum.'],
    [2 * GUN + 186 * DK, 'TasUstasi', BEN, 'Güzel yer, sabah güneşi alır. Taş lazımsa depodan al.'], [39 * DK, 'TasUstasi', BEN, 'Köprüye başladık, boşsan gel yardım et', false],
    [GUN + 80 * DK, BEN, 'kuzey_isigi', 'Dağ yolunda fener var mı, gece kayboldum'], [GUN + 74 * DK, 'kuzey_isigi', BEN, 'Tepeye kadar dizdim, ışıkları takip et'], [GUN + 70 * DK, BEN, 'kuzey_isigi', 'Buldum, sağ ol'],
    [12 * DK, 'kuzey_isigi', BEN, 'Ejderha için okun var mı?', false], [11 * DK, 'kuzey_isigi', BEN, 'Yoksa bende fazladan iki deste var', false],
    [4 * GUN, 'lodos', BEN, 'Çölün ötesinde bir ada zinciri buldum, haritaya bak'], [4 * GUN - 9 * DK, BEN, 'lodos', 'Baktım, hafta sonu gidelim'],
].forEach(m => mesaj(once(m[0]), ...m.slice(1)));
const CEVAPLAR = ['Tamamdır, haritada görüşürüz.', 'Olur, birazdan geliyorum.', 'Güzel fikir. Meydanda buluşalım mı?'];

// ── Kareler ────────────────────────────────────────────────────────────
const yorum = (author, text, dk) => ({ id: kimlik(), author, text, createdAt: once(dk * DK), canDelete: false });
const kareler = [
    ['kasaba', 'TasUstasi', 'Kasabada gün batımı', 50, 7, [yorum('sarmasik', 'çatılar çok güzel olmuş', 41), yorum('lodos', 'duvar kağıdı yaptım', 22)]],
    ['kiraz', 'sarmasik', 'Gölün kenarındaki kirazlar', 260, 9, [yorum('kuzey_isigi', 'burası nerede?', 240), yorum('sarmasik', 'kasabanın batısında, yürüyerek beş dakika', 232)]],
    ['gece', 'baykus', 'Fenerler yanınca', 1500, 6, [yorum('TasUstasi', 'yola birkaç tane daha koyalım', 1400)]],
    ['zirve', 'kuzey_isigi', 'Kuzey dağları', 2900, 5, []],
    ['nether', 'KomurMadeni', 'Köprüyü buraya kuruyoruz', 4700, 4, [yorum('lodos', 'düşen ben olurum kesin', 4600)]],
    ['orman', BEN, 'İki ormanın buluştuğu yer', 6100, 3, [yorum('pusula', 'oradan yol geçiyor mu', 5900)]],
].map(([resim, author, caption, dk, likes, yorumlar]) => ({ id: kimlik(), resim, author, caption, likes, yorumlar, liked: resim === 'kiraz', createdAt: once(dk * DK), width: 1280, height: 720, packName: resim === 'nether' ? 'Gökyüzü Adaları' : 'vulu Örnek', packId: 'ornek-paket', mcVersion: '1.21.1' }));
const kareVer = k => { const { resim, yorumlar, veri, ...b } = k; return { ...b, commentCount: yorumlar.length, canDelete: k.author === BEN }; };
const kareOlaylari = [
    { id: kimlik(), kind: 'comment', from: 'pusula', text: 'oradan yol geçiyor mu', createdAt: once(26 * SAAT) }, { id: kimlik(), kind: 'like', from: 'lodos', createdAt: once(5 * SAAT) },
].map(o => ({ ...o, shotId: kareler.at(-1).id }));

// ── Paketler ve geri bildirim ──────────────────────────────────────────
const MODLAR = ['Sodium', 'Lithium', 'Iris Shaders', 'Fabric API', 'Mod Menu', 'Xaero\'s Minimap', 'Jade', 'AppleSkin', 'Farmer\'s Delight', 'Create Fabric', 'Terralith', 'Waystones', 'Simple Voice Chat', 'Chipped', 'Supplementaries'];
const mod = (title, i, type = 'mod') => ({ projectId: title, title, type, versionNumber: `${1 + i % 4}.${i * 3 % 10}.${i % 6}`, size: (1 + i * 7 % 9) * 420000 });
const paket = (id, name, kapak, author, description, mcVersion, loader, n, ram, rev, dk) => ({
    id, name, kapak, author, description, mcVersion, loader, loaderVersion: loader === 'fabric' ? '0.16.9' : '21.1.90', recommendedRamGb: ram, revision: rev, updatedAt: once(dk * DK), hasCover: true, includes: ['config', 'shaderpacks'], overridesSize: 5200000,
    mods: [...MODLAR.slice(0, n).map((t, i) => mod(t, i)), mod('Faithful 32x', 3, 'resourcepack'), mod('Complementary Reimagined', 5, 'shader')],
    changelog: [
        { revision: rev, at: once(dk * DK), by: author, note: 'Harita modu güncellendi, ses sohbeti eklendi.', added: ['Simple Voice Chat'], updated: [{ title: 'Sodium', from: '0.5.9', to: '0.6.0' }, { title: 'Jade', from: '15.1', to: '15.8' }], removed: [], filesChanged: true },
        { revision: rev - 1, at: once(dk * DK + 9 * GUN), by: author, note: '', added: ['Waystones', 'Chipped'], updated: [], removed: ['Eski Harita'], filesChanged: false },
    ],
});
const paketler = [
    paket('ornek-paket', 'vulu Örnek', 'kasaba', 'TasUstasi', 'Sunucunun paketi: inşaat, çiftlik ve daha güzel bir dünya.', '1.21.1', 'fabric', 15, 6, 7, 1300),
    paket('ornek-gok', 'Gökyüzü Adaları', 'zirve', 'KomurMadeni', 'Yüzen adalarda sıfırdan başlangıç, bol makine.', '1.21.1', 'neoforge', 12, 8, 4, 5200),
    paket('ornek-sade', 'Sade Hayatta Kalma', 'orman', 'kuzey_isigi', 'Oyunun kendisi, yalnızca daha akıcı.', '1.21.4', 'fabric', 8, 4, 3, 16000),
];
for (const p of paketler) uyeler[p.author].packCount++;
const geri = (pack, author, kind, text, dk, ek = {}) => ({ id: kimlik(), pack, author, kind, text, status: 'open', reply: '', repliedBy: '', createdAt: once(dk * DK), canDelete: author === BEN, ...ek });
let geriler = [
    geri('general', 'pusula', 'request', 'Sunucuya bir etkinlik takvimi eklenebilir mi?', 900, { reply: 'Güzel fikir, bakıyoruz.', repliedBy: 'TasUstasi' }), geri('general', 'lodos', 'feedback', 'Haritada End boyutu çok iyi olmuş.', 4000, { status: 'done' }),
    geri('ornek-paket', 'baykus', 'feedback', 'Gölgelendirici açıkken geceler biraz fazla karanlık.', 2100),
];

// ── İlerleme ve liderlik ───────────────────────────────────────────────
const DALLAR = [['playtime', 'En çok oynayan', 'time', 72000 * 21], ['diamonds', 'En çok elmas bulan', 'count', 84], ['deaths', 'En çok ölen', 'count', 31], ['distance', 'En uzağa giden', 'distance', 6400000]];
const goster = (unit, n) => (unit === 'time' ? `${Math.floor(n / 72000)} sa ${Math.floor(n / 1200) % 60} dk` : unit === 'distance' ? `${(n / 100000).toFixed(1).replace('.', ',')} km` : String(n));
const DIZILIS = [['TasUstasi', 'kuzey_isigi', 'KomurMadeni', 'lodos', BEN, 'baykus', 'sarmasik', 'yakamoz', 'pusula', 'cakiltasi'], ['KomurMadeni', 'TasUstasi', 'yakamoz', BEN, 'kuzey_isigi', 'lodos', 'cakiltasi', 'baykus', 'sarmasik', 'pusula'], ['lodos', 'baykus', BEN, 'pusula', 'sarmasik', 'KomurMadeni', 'yakamoz', 'kuzey_isigi', 'cakiltasi', 'TasUstasi'], ['lodos', 'pusula', 'kuzey_isigi', 'yakamoz', 'sarmasik', BEN, 'TasUstasi', 'baykus', 'KomurMadeni', 'cakiltasi']];
const KATSAYI = { week: 1, season: 7.3, all: 13.1 };
function liderlik(period) {
    const pzt = new Date(); pzt.setHours(0, 0, 0, 0); pzt.setDate(pzt.getDate() + ((8 - pzt.getDay()) % 7 || 7));
    const kat = KATSAYI[period] || 1, kay = { week: 0, season: 1, all: 2 }[period] || 0;
    return {
        period, updatedAt: once(3 * DK), weekEnd: pzt.toISOString(), season: { name: 'Sezon 1', endsAt: new Date(acilis + 40 * GUN).toISOString() },
        categories: DALLAR.map(([key, name, unit, en], d) => {
            const ad = DIZILIS[d].slice(); if (kay) ad.splice(0, 3, ...[[ad[1], ad[0], ad[2]], [ad[0], ad[2], ad[1]]][kay - 1]);
            return { key, name, unit, rows: ad.map((username, i) => { const value = Math.max(1, Math.round(en * kat * [1, .86, .77, .61, .55, .46, .33, .27, .18, .09][i])); return { rank: i + 1, username, avatarVersion: 1, value, display: goster(unit, value) }; }) };
        }),
        lastWeek: { winners: DALLAR.map(([key, name], d) => ({ key, name, winner: { username: DIZILIS[d][1] } })) },
    };
}
function ilerleme(ad) {
    const i = sira.indexOf(ad), saat = KISILER[ad][2], xp = saat * 60 + i * 133 + 900, level = Math.floor((Math.sqrt(1 + xp * 4 / 50) - 1) / 2), toplam = l => 50 * l * (l + 1);
    const sahip = new Set([uyeler[ad].capeKey, 'mesale', i % 2 ? 'sezon' : 'kurucu']);
    const gorev = (key, name, desc, icon, value, target, text) => ({ key, name, desc, icon, value: Math.min(value, target), target, done: value >= target, text: value >= target ? '' : text });
    const elmas = 9 + i * 4, yol = 18 + i * 5;
    return {
        xp, level, from: toplam(level), to: toplam(level + 1), played: true, capeKey: uyeler[ad].capeKey,
        totals: { playtime: `${saat} sa`, diamonds: 40 + i * 23, distance: `${120 + i * 37} km`, advancements: 28 + i * 3, deaths: 14 + i * 6 },
        season: {
            name: 'Sezon 1', level: 6, xp: 2510, from: 2100, to: 2800, endsAt: new Date(acilis + 40 * GUN).toISOString(), capeLevel: 10,
            quests: [gorev('yola', 'Yola çıkış', 'Sunucuda 2 saat oyna.', '⏱', 2, 2), gorev('elmas', 'Elmas avcısı', '16 elmas cevheri kaz.', '💎', elmas, 16, `${elmas} / 16 elmas`), gorev('gezgin', 'Gezgin', '25 km yol git.', '🧭', yol, 25, `${yol} / 25 km`), gorev('avci', 'Avcı', '150 yaratık yen.', '⚔', 97, 150, '97 / 150 yaratık'), gorev('kasif', 'Kâşif', '20 başarım kazan.', '🏅', 20, 20)],
        },
        capes: PELERINLER.map(p => ({ ...p, owned: sahip.has(p.key) })),
        badges: [{ key: 'b1', name: 'Yola çıkış', icon: '⏱', desc: 'Sunucuda 2 saat oyna.', count: 1 }, { key: 'b2', name: 'Kâşif', icon: '🏅', desc: '20 başarım kazan.', count: 1 }, ...(i % 2 ? [{ key: 'b3', name: 'Haftanın gezgini', icon: '🧭', desc: 'Haftalık birincilik', count: 2 }] : [])],
    };
}
const dolap = { max: 12, current: ben.skinHash, skins: [[BEN, 'Günlük'], ['yakamoz', 'Dalgıç'], ['TasUstasi', 'Taş işçisi']].map(([ad, name]) => ({ hash: 'skin-' + ad, name })) };

// ── Harita ─────────────────────────────────────────────────────────────
// Oyuncular kendi yerlerinin çevresinde ağır ağır dolaşır
const GEZENLER = [[BEN, 16, 6, 26, 'overworld'], ['TasUstasi', -38, 24, 18, 'overworld'], ['kuzey_isigi', -230, -330, 60, 'overworld'], ['lodos', 330, 250, 110, 'overworld']];
const gezenler = () => GEZENLER.map(([name, x, z, r, dim], i) => { const t = Date.now() / 1000 / (r * .9) + i * 2; return { name, x: Math.round(x + Math.cos(t) * r), y: 70, z: Math.round(z + Math.sin(t * 1.3) * r * .7), dim, you: name === BEN }; });

const karoBekleyen = new Map();
let isci = null, karoNo = 0;
function karo(dim, zoom, x, z) {
    isci ||= Object.assign(new Worker(new URL('./karo.worker.js', import.meta.url), { type: 'module' }), { onmessage: ({ data }) => { karoBekleyen.get(data.no)(data.resim); karoBekleyen.delete(data.no); } });
    return new Promise(coz => { const no = ++karoNo; karoBekleyen.set(no, coz); isci.postMessage({ no, dim, zoom, x, z }); });
}

// ── İstekler ───────────────────────────────────────────────────────────
class Hata extends Error { constructor(kod, mesaj_) { super(mesaj_); this.kod = kod; } }
const yok = () => { throw new Hata(404, 'Bulunamadı.'); };
const bul = (liste, id) => liste.find(x => x.id === id) || yok();
const uye = ad => uyeler[ad] || yok();
const ikili = ad => mesajlar.filter(m => m.from === ad || m.to === ad);
const resimKoy = (tur, dosya) => { yuklenen[BEN + tur] = URL.createObjectURL(dosya); ben[tur + 'Version']++; return ben; };
const skinTak = hash => { ben.skinHash = hash; dolap.current = hash; return ben; };

const YOLLAR = [
    ['GET', '/ping', () => ({ ok: true })],
    ['POST', '/auth/login', () => ({ token: 'onizleme' })],
    ['POST', '/auth/register', () => ({ verifyEmail: false })],
    ['POST', '/auth/.*', () => { throw new Hata(400, 'Önizlemede e-posta gönderilmez.'); }],
    ['POST', '/download/.*', () => { throw new Hata(403, 'Önizlemede indirme kapalı.'); }],

    ['GET', '/users', () => Object.values(uyeler).sort((a, b) => b.lastSeenAt.localeCompare(a.lastSeenAt))],
    ['GET', '/users/presence', cevrimici],
    ['GET', '/users/me', () => ben],
    ['PUT', '/users/me', ({ govde }) => Object.assign(ben, { bio: govde.bio })],
    ['GET', '/users/me/wardrobe', () => dolap],
    ['PUT', '/users/me/wardrobe/([^/]+)', ({ p }) => { skinTak(p[0]); return dolap; }],
    ['DELETE', '/users/me/wardrobe/([^/]+)', ({ p }) => { dolap.skins = dolap.skins.filter(s => s.hash !== p[0]); return dolap; }],
    ['PUT', '/users/me/skin/model', ({ govde }) => Object.assign(ben, { skinModel: govde.model })],
    ['PUT', '/users/me/skin', ({ dosya, q }) => { const hash = kimlik(); yuklenen[hash] = URL.createObjectURL(dosya); dolap.skins.push({ hash, name: 'Yeni skin' }); ben.skinModel = q.get('model') || 'default'; return skinTak(hash); }],
    ['DELETE', '/users/me/skin', () => skinTak('')],
    ['PUT', '/users/me/(avatar|banner)', ({ p, dosya }) => resimKoy(p[0], dosya)],
    ['DELETE', '/users/me/(avatar|banner)', ({ p }) => Object.assign(ben, { [p[0] + 'Version']: 0 })],
    ['GET', '/users/([^/]+)', ({ p }) => ({ ...uye(p[0]), packs: paketler.filter(x => x.author === p[0]) })],

    ['GET', '/announcements', () => ({ announcement: { id: 'd1', text: 'Cumartesi akşamı 21.00\'de ejderha etkinliği var, meydanda toplanıyoruz.' } })],
    ['GET', '/friends', () => arkadas],
    ['POST', '/friends/requests', ({ govde }) => { uye(govde.username); cikar(govde.username); arkadas.outgoing.push(govde.username); return { status: 'pending' }; }],
    ['POST', '/friends/requests/([^/]+)/accept', ({ p }) => { cikar(p[0]); arkadas.friends.push(p[0]); return { status: 'accepted' }; }],
    ['DELETE', '/friends/(?:requests/)?([^/]+)', ({ p }) => { cikar(p[0]); return { success: true }; }],

    ['GET', '/packs', () => paketler],
    ['GET', '/shots', ({ q }) => ({ shots: kareler.filter(k => (!q.get('author') || k.author === q.get('author')) && (!q.get('before') || k.createdAt < q.get('before'))).map(kareVer), more: false })],
    ['POST', '/shots', ({ govde }) => { const k = { id: kimlik(), veri: govde.image, author: BEN, caption: govde.caption || '', likes: 0, liked: false, yorumlar: [], createdAt: simdi(), width: govde.width, height: govde.height, packName: govde.packName || '', packId: govde.packId || '', mcVersion: '' }; kareler.unshift(k); return kareVer(k); }],
    ['GET', '/shots/events', () => ({ events: kareOlaylari, now: simdi() })],
    ['GET', '/shots/([^/]+)/(image|thumb)', async ({ p }) => { const k = bul(kareler, p[0]); return (await ag(k.veri ? `data:image/webp;base64,${k.veri}` : kareUrl(k.resim, p[1] === 'thumb'))).blob(); }],
    ['GET', '/shots/([^/]+)/comments', ({ p }) => bul(kareler, p[0]).yorumlar],
    ['POST', '/shots/([^/]+)/comments', ({ p, govde }) => { const k = bul(kareler, p[0]), y = { id: kimlik(), author: BEN, text: govde.text, createdAt: simdi(), canDelete: true }; k.yorumlar = [...k.yorumlar, y]; return { ...y, commentCount: k.yorumlar.length }; }],
    ['DELETE', '/shots/([^/]+)/comments/([^/]+)', ({ p }) => { const k = bul(kareler, p[0]); k.yorumlar = k.yorumlar.filter(y => y.id !== p[1]); return { success: true }; }],
    ['POST', '/shots/([^/]+)/like', ({ p, govde }) => { const k = bul(kareler, p[0]); if (k.liked !== govde.like) { k.liked = govde.like; k.likes += govde.like ? 1 : -1; } return { likes: k.likes, liked: k.liked }; }],
    ['GET', '/shots/([^/]+)', ({ p }) => kareVer(bul(kareler, p[0]))],
    ['DELETE', '/shots/([^/]+)', ({ p }) => { kareler.splice(kareler.indexOf(bul(kareler, p[0])), 1); return { success: true }; }],

    ['GET', '/servers', () => [SUNUCU]],
    ['GET', '/servers/[^/]+/chat', ({ q }) => ({ messages: sohbet.filter(m => (!q.get('after') || m.seq > +q.get('after')) && (!q.get('before') || m.seq < +q.get('before'))), seq: sohbet.length, more: false })],
    ['POST', '/servers/[^/]+/chat', ({ govde }) => { soyle(simdi(), BEN, govde.text, 'launcher'); return { ok: true }; }],

    ['GET', '/map/info', () => ({ enabled: true, dims: Object.fromEntries(['overworld', 'the_nether', 'the_end'].map(d => [d, { zooms: 3, regions: bolgeler(d), updatedAt: once(7 * DK) }])) })],
    ['GET', '/map/players', () => ({ online: 5, players: gezenler() })],
    ['GET', '/map/tile/(\\w+)/(\\d)/(-?\\d+)/(-?\\d+)', ({ p }) => karo(p[0], +p[1], +p[2], +p[3])],

    ['GET', '/messages/keys/.*', () => ({ publicKey: 'ornek', keyId: 'ornek', backup: {} })],
    ['GET', '/messages/conversations', () => [...new Set(mesajlar.map(m => (m.from === BEN ? m.to : m.from)))].map(username => { const l = ikili(username); return { username, lastAt: l.at(-1).createdAt, unread: l.filter(m => m.to === BEN && !m.readAt).length }; }).sort((a, b) => b.lastAt.localeCompare(a.lastAt))],
    ['GET', '/messages/updates', ({ q }) => ({ messages: mesajlar.filter(m => m.to === BEN && q.get('since') && m.createdAt > q.get('since')), unread: mesajlar.filter(m => m.to === BEN && !m.readAt).length, now: simdi(), reads: [] })],
    ['GET', '/messages/with/([^/]+)', ({ p, q }) => (q.get('before') ? [] : ikili(p[0]).slice().reverse())],
    ['POST', '/messages/with/([^/]+)/read', ({ p }) => { for (const m of ikili(p[0])) if (m.to === BEN) m.readAt ||= simdi(); return { updated: 1 }; }],
    ['POST', '/messages', ({ govde }) => { const m = mesaj(simdi(), BEN, govde.to, govde.cipher, false); setTimeout(() => mesaj(simdi(), govde.to, BEN, CEVAPLAR[mesajlar.length % CEVAPLAR.length], false), 3500); return m; }],
    ['DELETE', '/messages/([^/]+)', ({ p }) => { mesajlar.splice(mesajlar.indexOf(bul(mesajlar, p[0])), 1); return { success: true }; }],

    ['GET', '/progress/me', () => ilerleme(BEN)],
    ['GET', '/progress/user/([^/]+)', ({ p }) => { uye(p[0]); return ilerleme(p[0]); }],
    ['PUT', '/progress/me/cape', ({ govde }) => { ben.capeKey = govde.key; ben.capeHash = govde.key ? 'pelerin-' + govde.key : ''; return { ok: true }; }],
    ['GET', '/progress/leaderboard', ({ q }) => liderlik(q.get('period'))],

    ['GET', '/feedback', ({ q }) => geriler.filter(g => g.pack === q.get('pack'))],
    ['GET', '/feedback/counts', () => ({})],
    ['POST', '/feedback', ({ govde }) => { const g = geri(govde.pack, BEN, govde.kind, govde.text, 0, { createdAt: simdi() }); geriler = [g, ...geriler]; return g; }],
    ['DELETE', '/feedback/([^/]+)', ({ p }) => { geriler = geriler.filter(g => g.id !== p[0]); return { success: true }; }],
].map(([yontem, yol, yap]) => [yontem, new RegExp(`^${yol}$`), yap]);

const json = (veri, status = 200) => new Response(JSON.stringify(veri), { status, headers: { 'Content-Type': 'application/json' } });
const ag = window.fetch.bind(window);

window.fetch = async (hedef, secenek = {}) => {
    const url = new URL(hedef instanceof Request ? hedef.url : hedef, location.href);
    if (url.pathname === asset('releases/rs/vulu-windows.json')) return json({ version: '0.32.0', publishedAt: once(6 * GUN), notes: '### Yenilikler\n- Oyna ekranı sadeleşti\n- Paketler daha hızlı kuruluyor\n- Küçük düzeltmeler' });
    if (!url.pathname.startsWith(API_URL + '/')) {
        // Sitenin kendi dosyaları ve data: adresleri dışında hiçbir yere gidilmez
        if (url.origin === location.origin || ['data:', 'blob:'].includes(url.protocol)) return ag(hedef, secenek);
        return json({ error: 'Önizlemede kapalı.' }, 403);
    }
    const yol = url.pathname.slice(API_URL.length), yontem = secenek.method || 'GET';
    await new Promise(r => setTimeout(r, 60));
    for (const [y, re, yap] of YOLLAR) {
        const p = y === yontem && yol.match(re);
        if (!p) continue;
        try {
            const metin = typeof secenek.body === 'string';
            const sonuc = await yap({ p: p.slice(1).map(decodeURIComponent), q: url.searchParams, govde: metin ? JSON.parse(secenek.body) : {}, dosya: metin ? null : secenek.body });
            return sonuc instanceof Blob ? new Response(sonuc) : json(sonuc);
        } catch (err) {
            if (!(err instanceof Hata)) console.error('onizleme', yontem, yol, err);
            return json({ error: err.message }, err.kod || 500);
        }
    }
    console.error('onizleme: karşılığı yok', yontem, yol);
    return json({ error: 'Önizlemede kapalı.' }, 404);
};
