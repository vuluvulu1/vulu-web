// Uydurma üyelerin skinleri, avatarları ve pelerinleri: dosya yok, renklerden çizilir.
const tuval = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const bellek = new Map();
const bir = (ad, yap) => { if (!bellek.has(ad)) bellek.set(ad, yap()); return bellek.get(ad); };

/** r: { ten, sac, goz, ust, alt, ayak, uzun?, sakal?, serit? } → 64×64 skin */
function skinCiz(r) {
    const [c, g] = tuval(64, 64), k = (renk, ...d) => { g.fillStyle = renk; g.fillRect(...d); };
    k(r.ten, 0, 0, 32, 16); k(r.sac, 8, 0, 8, 8); k(r.sac, 0, 8, 32, r.uzun ? 2 : 3);
    k(r.sac, 24, 8, 8, r.uzun ? 8 : 5); k(r.sac, 0, 8, 3, r.uzun ? 8 : 5); k(r.sac, 21, 8, 3, r.uzun ? 8 : 5); k(r.sac, 8, 10, 1, r.uzun ? 5 : 1); k(r.sac, 15, 10, 1, r.uzun ? 5 : 2);
    k('#fff', 9, 12, 1, 1); k(r.goz, 10, 12, 1, 1); k(r.goz, 13, 12, 1, 1); k('#fff', 14, 12, 1, 1);
    if (r.sakal) { k(r.sac, 8, 14, 8, 2); k(r.ten, 11, 14, 2, 1); } else k('rgb(0 0 0 / .2)', 11, 14, 2, 1);
    k(r.ust, 16, 16, 24, 16); k('rgb(0 0 0 / .18)', 16, 29, 24, 3); k(r.serit || 'rgb(255 255 255 / .16)', 23, 20, 2, 9); k('#2a2420', 16, 30, 24, 1);
    for (const [x, y] of [[40, 16], [32, 48]]) { k(r.ten, x, y, 16, 16); k(r.ust, x, y, 16, 10); k(r.serit || 'rgb(0 0 0 / .18)', x, y + 9, 16, 1); }
    for (const [x, y] of [[0, 16], [16, 48]]) { k(r.alt, x, y, 16, 16); k(r.ayak, x, y + 13, 16, 3); }
    // Küçük doku farkları: düz boya gibi durmasın
    for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) if ((x * 7 + y * 13 + x * y) % 5 === 0 && g.getImageData(x, y, 1, 1).data[3] && !(y === 12 && x > 8 && x < 15)) k('rgb(0 0 0 / .07)', x, y, 1, 1);
    return c;
}
export const skin = (ad, r) => bir('s' + ad, () => skinCiz(r).toDataURL());

export const avatar = (ad, r) => bir('a' + ad, () => {
    const [c, g] = tuval(128, 128);
    g.imageSmoothingEnabled = false;
    g.drawImage(skinCiz(r), 8, 8, 8, 8, 0, 0, 128, 128);
    return c.toDataURL();
});

const AMBLEM = {
    v: ['..#....#..', '..#....#..', '..##..##..', '...#..#...', '...####...', '....##....'],
    bir: ['....##....', '...###....', '..####....', '....##....', '....##....', '....##....', '..######..'],
    kupa: ['.########.', '.#.####.#.', '..######..', '...####...', '....##....', '...####...', '..######..'],
    tac: ['..#..#..#.', '..#.###.#.', '..#######.', '..#######.', '..#######.'],
    alev: ['....#.....', '....##....', '...###....', '...####...', '..######..', '..######..', '...####...'],
    yildiz: ['....##....', '....##....', '.########.', '..######..', '...####...', '..##..##..', '..#....#..'],
};
export const pelerin = ({ zemin, kenar, amblem, renk }) => bir('p' + zemin + amblem, () => {
    const [c, g] = tuval(64, 32), k = (r, ...d) => { g.fillStyle = r; g.fillRect(...d); };
    k(kenar, 0, 0, 22, 17); k(kenar, 22, 0, 24, 22); k(zemin, 23, 1, 22, 20);
    for (const x of [1, 12]) {
        k(kenar, x, 1, 10, 16); k(zemin, x + 1, 1, 8, 15);
        AMBLEM[amblem].forEach((satir, y) => [...satir].forEach((h, i) => { if (h === '#') k(renk, x + i, y + 4, 1, 1); }));
    }
    return c.toDataURL();
});
