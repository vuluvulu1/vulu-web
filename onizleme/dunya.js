// Önizlemedeki haritanın uydurma dünyası: arazi her yerde aynı formülden çıkar, hiçbir gerçek harita verisi yoktur.
// Hem harita karoları (karoCiz) hem örnek ekran görüntüleri (uret/kareler.js) bunu kullanır.

const karma = (x, z, t) => { let h = Math.imul(x, 374761393) ^ Math.imul(z, 668265263) ^ Math.imul(t, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export const rastgele = karma;

function gurultu(x, z, t) {
    const x0 = Math.floor(x), z0 = Math.floor(z), fx = x - x0, fz = z - z0;
    const u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
    const a = karma(x0, z0, t), b = karma(x0 + 1, z0, t), c = karma(x0, z0 + 1, t), d = karma(x0 + 1, z0 + 1, t);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function katli(x, z, olcek, kat, t) {
    let s = 0, g = 1, top = 0;
    for (let i = 0; i < kat; i++) { s += gurultu(x / olcek, z / olcek, t + i) * g; top += g; g *= .5; olcek /= 2; }
    return s / top;
}
const sik = (a, b, v) => { const k = Math.max(0, Math.min(1, (v - a) / (b - a))); return k * k * (3 - 2 * k); };

export const DENIZ = 62;
const KAY = [1040, 440];   // kasaba düzlükte, ırmağa yakın bir yere denk gelsin

/** Yüzeyin yüksekliği (blok). Doğum noktasının (0,0) çevresi düzdür: kasaba orada. */
export function yukseklik(bx, bz) {
    const x = bx + KAY[0], z = bz + KAY[1];
    const kita = katli(x, z, 900, 4, 11), ayrinti = katli(x, z, 130, 4, 23);
    const dag = sik(.54, .74, katli(x, z, 620, 3, 41));
    const sirt = 1 - Math.abs(katli(x, z, 240, 4, 57) * 2 - 1);
    let y = 62 + (kita - .44) * 92 + (ayrinti - .5) * 20 + dag * sirt * sirt * 78;
    // Kıvrılan ırmak
    const irmak = Math.abs(katli(x, z, 700, 3, 71) - .5);
    if (irmak < .03) y = Math.min(y, 57 + (y - 57) * sik(.008, .03, irmak));
    const merkez = 1 - sik(120, 300, Math.hypot(bx, bz));
    return Math.floor(y + (68 + (ayrinti - .5) * 3 - y) * merkez);
}

/** 'karli' | 'col' | 'kiraz' | 'orman' | 'ova' */
export function biyom(bx, bz) {
    const x = bx + KAY[0], z = bz + KAY[1];
    const isi = katli(x, z, 1100, 3, 83), nem = katli(x, z, 800, 3, 97);
    if (isi < .39) return 'karli';
    if (isi > .6 && nem < .52) return 'col';
    if (nem > .6) return 'kiraz';
    return nem > .46 ? 'orman' : 'ova';
}

const R = {
    cim: [110, 158, 66], kum: [219, 207, 163], tas: [125, 125, 125], kar: [249, 254, 254], toprak: [134, 96, 67], yol: [148, 121, 65],
    mese: [77, 120, 38], ladin: [60, 95, 60], kiraz: [229, 172, 194], kaktus: [85, 127, 43], tahta: [115, 85, 49], koyuTahta: [67, 43, 20],
    kiremit: [150, 97, 83], parke: [122, 122, 122], tarla: [166, 136, 38], su: [63, 118, 228],
};

// Kasaba: evler [x, z, en, boy, çatı], tarlalar ve yollar
export const EVLER = [[-38, -30, 11, 9, 'tahta'], [-12, -42, 9, 13, 'kiremit'], [18, -36, 13, 9, 'tahta'], [44, -14, 9, 11, 'koyuTahta'], [-54, 4, 9, 9, 'kiremit'], [-30, 22, 13, 9, 'koyuTahta'], [20, 24, 11, 11, 'tahta'], [48, 26, 9, 9, 'kiremit'], [-6, 50, 15, 9, 'tahta'], [-70, -40, 9, 11, 'tahta'], [74, 2, 11, 9, 'tahta'], [0, -76, 9, 9, 'koyuTahta']];
const TARLALAR = [[-78, 20, 15, 11], [66, 44, 17, 13], [-34, 50, 13, 9], [60, -44, 15, 11]];
const YOLLAR = [[-90, 2, 100, 8], [4, -96, 2, 72], [-46, -30, 4, 0], [20, -28, 4, 6], [-24, 22, 2, 6], [26, 24, 4, 10], [100, 8, 560, -210], [-90, 2, -520, 330], [4, -96, -130, -600], [2, 72, 220, 640]];
const ICINDE = ([x, z, w, d], px, pz) => px >= x && px < x + w && pz >= z && pz < z + d;
export function yolUzakligi(x, z) {
    let en = 99;
    for (const [ax, az, bx, bz] of YOLLAR) {
        if (x < Math.min(ax, bx) - 14 || x > Math.max(ax, bx) + 14 || z < Math.min(az, bz) - 14 || z > Math.max(az, bz) + 14) continue;
        const dx = bx - ax, dz = bz - az, k = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
        const egri = Math.sin(k * 14) * Math.min(9, Math.hypot(dx, dz) / 60), u = Math.hypot(dx, dz);
        en = Math.min(en, Math.hypot(x - ax - dx * k - dz / u * egri, z - az - dz * k + dx / u * egri));
    }
    return en;
}

const AGAC_SIKLIGI = { orman: .78, kiraz: .5, karli: .4, ova: .07, col: .05 };
/** 7 blokluk bir gözdeki ağacın gövdesi: [x, z] ya da null. */
export const govde = (i, j, b) => (karma(i, j, 5) > AGAC_SIKLIGI[b] ? null : [i * 7 + 1 + Math.floor(karma(i, j, 6) * 5), j * 7 + 1 + Math.floor(karma(i, j, 7) * 5)]);

/** Bu blokta ağaç tepesi var mı? */
function agac(x, z, b) {
    const gx = Math.floor(x / 7), gz = Math.floor(z / 7);
    for (let i = gx - 1; i <= gx + 1; i++) for (let j = gz - 1; j <= gz + 1; j++) {
        const yer = govde(i, j, b);
        if (!yer) continue;
        const [ax, az] = yer;
        const r = b === 'col' ? .5 : b === 'kiraz' ? 3.4 : 2.5;
        const u = Math.hypot(x - ax, z - az);
        if (u <= r) return 3 - u * .7;
    }
    return 0;
}

/** Yüzey bloğunun rengi ve üstündekilerle yüksekliği. */
function yuzey(x, z, cikti) {
    const y = yukseklik(x, z);
    if (Math.abs(x) < 110 && Math.abs(z) < 110) {
        for (const e of EVLER) if (ICINDE(e, x, z)) {
            const [ex, ez, w, d, tur] = e, kenar = w > d ? Math.min(z - ez, ez + d - 1 - z) : Math.min(x - ex, ex + w - 1 - x);
            cikti.renk = R[tur]; cikti.y = 72 + kenar; return;
        }
        for (const t of TARLALAR) if (ICINDE(t, x, z)) { const su = (x - t[0]) % 6 === 3; cikti.renk = su ? R.su : R.tarla; cikti.y = y; return; }
        if (Math.hypot(x - 3, z - 2) < 9) { cikti.renk = Math.hypot(x - 3, z - 2) < 3 ? R.su : R.parke; cikti.y = y; return; }
    }
    const yol = Math.abs(x) < 620 && Math.abs(z) < 680 ? yolUzakligi(x, z) : 99;
    if (y <= DENIZ) {
        if (yol < 2) { cikti.renk = R.tahta; cikti.y = DENIZ + 1; return; }
        const derin = Math.min(1, (DENIZ - y) / 22), b = biyom(x, z), k = 1.1 - derin * .5;
        if (b === 'karli' && derin < .3) { cikti.renk = [145, 183, 253]; cikti.y = DENIZ; return; }
        cikti.renk = [63 * k, 118 * k, 228 * (k + .05)]; cikti.y = DENIZ; return;
    }
    if (yol < 2.2) { cikti.renk = R.yol; cikti.y = y; return; }
    const b = biyom(x, z);
    if (y <= DENIZ + 2 && b !== 'karli') { cikti.renk = R.kum; cikti.y = y; return; }
    if (y > 108 + karma(x, z, 3) * 6) { cikti.renk = R.kar; cikti.y = y; return; }
    if (y > 94 + karma(x, z, 4) * 5) { cikti.renk = R.tas; cikti.y = y; return; }
    const a = yol > 5 && Math.hypot(x, z) > 95 ? agac(x, z, b) : 0;
    if (a) { cikti.renk = { karli: R.ladin, kiraz: R.kiraz, col: R.kaktus }[b] || R.mese; cikti.y = y + 4 + Math.round(a); return; }
    cikti.renk = b === 'karli' ? R.kar : b === 'col' ? R.kum : R.cim;
    cikti.y = y;
}

export function nether(x, z, c) {
    const a = katli(x, z, 260, 4, 131), b = katli(x, z, 420, 3, 149), y = Math.floor(30 + a * 60);
    c.y = Math.max(y, 56);
    if (y < 57) c.renk = [207, 92 + karma(x, z, 9) * 18, 15];
    else if (b > .58) c.renk = agac(x, z, 'kiraz') ? [22, 119, 121] : [43, 114, 101];
    else if (b < .42) c.renk = agac(x, z, 'kiraz') ? [114, 4, 4] : [130, 31, 31];
    else c.renk = katli(x, z, 60, 2, 163) > .62 ? [80, 81, 86] : [97, 38, 38];
}
function end(x, z, c) {
    const u = Math.hypot(x, z), a = katli(x, z, 210, 4, 181);
    const kara = u < 190 ? 1 - u / 190 + (a - .5) * .5 : u > 420 ? (a - .55) * 3 : -1;
    if (kara <= 0) { c.renk = null; c.y = 0; return; }
    for (let i = 0; i < 10; i++) { const t = i / 10 * Math.PI * 2; if (Math.hypot(x - Math.cos(t) * 76, z - Math.sin(t) * 76) < 4) { c.renk = [30, 22, 44]; c.y = 90; return; } }
    c.y = Math.floor(50 + Math.min(1, kara * 2) * 14);
    c.renk = [219, 222, 158];
}
const BOYUT = { overworld: yuzey, the_nether: nether, the_end: end };

/** Çizilmiş bölgeler ("x,z", 512 blok). Kenarlar gezilmiş bir dünya gibi girintili. */
export function bolgeler(dim) {
    const r = dim === 'overworld' ? 4 : 2, liste = {};
    for (let x = -r; x < r; x++) for (let z = -r; z < r; z++) if (Math.hypot(x + .5, z + .5) < r - .1 + karma(x, z, 201) * .7) liste[`${x},${z}`] = 1;
    return liste;
}

/** 512 piksellik bir karonun renkleri (RGBA). Gölge oyundaki harita gibi: kuzeydeki komşudan yüksekse açık, alçaksa koyu. */
export function karoCiz(dim, zoom, tx, tz) {
    const B = 512, adim = 1 << zoom, x0 = tx * B * adim, z0 = tz * B * adim;
    const veri = new Uint8ClampedArray(B * B * 4), var_ = bolgeler(dim), f = BOYUT[dim], c = { renk: null, y: 0 };
    const ust = new Float32Array(B);
    for (let i = 0; i < B; i++) { f(x0 + i * adim, z0 - adim, c); ust[i] = c.y; }
    for (let j = 0; j < B; j++) for (let i = 0; i < B; i++) {
        const x = x0 + i * adim, z = z0 + j * adim;
        if (zoom && !(`${x >> 9},${z >> 9}` in var_)) { i += (B >> zoom) - 1; continue; }
        f(x, z, c);
        const fark = c.y - ust[i];
        ust[i] = c.y;
        if (!c.renk) continue;
        const k = (fark > 0 ? 1.13 : fark < 0 ? .84 : 1) * (.97 + karma(x, z, 8) * .06), o = (j * B + i) * 4;
        veri[o] = c.renk[0] * k; veri[o + 1] = c.renk[1] * k; veri[o + 2] = c.renk[2] * k; veri[o + 3] = 255;
    }
    return veri;
}
