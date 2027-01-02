// Örnek ekran görüntülerini (onizleme/kareler/*.webp) üretir: uydurma dünyanın (dunya.js) bloklarını three.js ile çizer.
// Çalıştırmak için: npx vite --config onizleme/vite.config.js, sonra node onizleme/uret/cek.mjs
import * as THREE from 'three';
import { DENIZ, EVLER, biyom, govde, nether, rastgele, yolUzakligi, yukseklik } from '../dunya.js';

const RENK = {
    cim: '#79a84c', toprak: '#866043', kum: '#dbcfa3', tas: '#7d7d7d', kar: '#f4fbfd', yol: '#94794f', parke: '#7a7a7a', mese: '#4d7826', ladin: '#3c5f3c', kiraz: '#f0b3cb',
    govde: '#5e4527', kirazGovde: '#3a2530', tahta: '#a2834f', koyuTahta: '#57391c', kiremit: '#96503f', siva: '#d9d0bd', isik: '#ffcf70', su: '#3f76e4', lav: '#ff8a1e',
    nether: '#612626', kizil: '#8a2020', mavimsi: '#2b7265', bazalt: '#50515a', cit: '#73552f',
};

function doku(ad) {
    const c = document.createElement('canvas'); c.width = c.height = 16;
    const g = c.getContext('2d'), k = new THREE.Color(RENK[ad]), t = ad.length;
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
        let v = .86 + rastgele(x, y, t) * .22;
        if (/tahta|cit|koyu/i.test(ad)) v = (y % 4 === 3 ? .68 : .92) + rastgele(x >> 2, y, t) * .1;
        if (/govde/i.test(ad)) v = .7 + rastgele(x, y >> 2, t) * .4;
        if (/kiremit|parke/.test(ad)) v = y % 4 === 3 || (x + (y >> 2) * 4) % 8 === 7 ? .7 : .95 + rastgele(x >> 3, y >> 2, t) * .12;
        if (/mese|ladin|kiraz$/.test(ad)) v = .62 + rastgele(x, y, t) * .5;
        if (/isik|lav|su/.test(ad)) v = .88 + rastgele(x >> 1, y >> 1, t) * .14;
        g.fillStyle = `rgb(${[k.r, k.g, k.b].map(n => Math.min(255, Math.pow(n, 1 / 2.2) * 255 * v)).join(',')})`;
        g.fillRect(x, y, 1, 1);
    }
    const d = new THREE.CanvasTexture(c);
    d.magFilter = THREE.NearestFilter; d.colorSpace = THREE.SRGBColorSpace; d.anisotropy = 4;
    return d;
}

const SAHNELER = {
    kasaba: { goz: [-78, 96, 92], bak: [6, 70, -12], gun: [-.55, .3, -.75], ufuk: '#ffae6b', gok: '#4a5fae', isik: '#ffc08a', guc: 3.1, orta: 1.15 },
    zirve: { goz: [-118, 104, -236], bak: [-250, 108, -330], gun: [.5, .8, .45], ufuk: '#c4dcff', gok: '#5d94ee', isik: '#fff6e6', guc: 3, orta: 1.5 },
    kiraz: { goz: [-118, 78, -118], bak: [-226, 62, -176], gun: [-.7, .42, .2], ufuk: '#ffd9dc', gok: '#7fa8ee', isik: '#ffe9d2', guc: 3, orta: 1.5 },
    gece: { goz: [58, 82, 74], bak: [-14, 70, -14], gun: [.5, .55, -.6], ufuk: '#1b2547', gok: '#070b1c', isik: '#8fa6e8', guc: .7, orta: .42, gece: true },
    nether: { goz: [372, 84, 190], bak: [440, 62, 90], gun: [.1, 1, .2], ufuk: '#4a140c', gok: '#1d0606', isik: '#ff9a5a', guc: 1.5, orta: .9, nether: true },
    orman: { goz: [62, 92, -56], bak: [-20, 66, -260], gun: [.75, .34, -.5], ufuk: '#ffd59a', gok: '#6a86cf', isik: '#ffd9a8', guc: 3, orta: 1.25 },
};

window.ciz = async ad => {
    document.querySelector('canvas')?.remove();
    const s = SAHNELER[ad], W = 1280, H = 720;
    const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    r.setSize(W, H); document.body.append(r.domElement);
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    const sahne = new THREE.Scene(), YARI = 125;
    sahne.fog = new THREE.Fog(s.ufuk, 70, s.nether ? 135 : 190);
    const kamera = new THREE.PerspectiveCamera(62, W / H, .1, 900);
    kamera.position.set(...s.goz); kamera.lookAt(...s.bak);

    const kume = {};
    const koy = (b, x, y, z, sx = 1, sy = 1, sz = 1) => (kume[b] ||= []).push([x, y, z, sx, sy, sz]);
    const yon = new THREE.Vector3(...s.bak).sub(kamera.position).setY(0).normalize();
    const mx = Math.round(s.goz[0] + yon.x * 85), mz = Math.round(s.goz[2] + yon.z * 85);
    const c = { renk: null, y: 0 }, ust = new Map();
    const h = (x, z) => { const k = x * 4096 + z; let v = ust.get(k); if (v === undefined) { if (s.nether) { nether(x, z, c); v = [c.y, c.renk]; } else v = [yukseklik(x, z)]; ust.set(k, v); } return v; };
    const isiklar = [];
    const evde = (x, z) => EVLER.some(([ex, ez, w, d]) => x >= ex - 2 && x < ex + w + 2 && z >= ez - 2 && z < ez + d + 2);

    for (let x = mx - YARI; x <= mx + YARI; x++) for (let z = mz - YARI; z <= mz + YARI; z++) {
        const [y, renk] = h(x, z), enAlcak = Math.min(y, h(x + 1, z)[0], h(x - 1, z)[0], h(x, z + 1)[0], h(x, z - 1)[0]);
        if (s.nether) {
            const b = y <= 56 ? 'lav' : renk[0] === 80 ? 'bazalt' : renk[2] > 90 ? 'mavimsi' : renk[0] > 105 ? 'kizil' : 'nether';
            for (let i = y; i >= Math.max(enAlcak, y - 12); i--) koy(i === y ? b : 'nether', x, i, z);
            if (rastgele(x, z, 77) > .9965 && y > 58) for (let i = 1, n = 5 + rastgele(x, z, 78) * 12; i < n; i++) koy('bazalt', x, y + i, z);
            continue;
        }
        const b = biyom(x, z), yol = yolUzakligi(x, z), suda = y <= DENIZ, kasaba = Math.hypot(x, z) < 95;
        if (suda) {
            if (b !== 'karli') koy('su', x, DENIZ + .15, z, 1, .8, 1); else koy('kar', x, DENIZ, z);
            if (yol < 2) { koy('tahta', x, DENIZ + 2, z, 1, .5, 1); if (yol > 1.3) { koy('cit', x, DENIZ + 3, z, .3, 1, .3); if ((x + z) % 6 === 0) { koy('isik', x, DENIZ + 3.8, z, .4, .5, .4); isiklar.push([x, DENIZ + 4, z]); } } }
        }
        let yuzeyB = suda || (y <= DENIZ + 2 && b !== 'karli') ? 'kum' : yol < 2.2 || Math.hypot(x - 3, z - 2) < 9 ? 'yol' : y > 108 + rastgele(x, z, 3) * 6 ? 'kar' : y > 94 + rastgele(x, z, 4) * 5 ? 'tas' : b === 'karli' ? 'kar' : b === 'col' ? 'kum' : 'cim';
        for (let i = y; i >= Math.max(enAlcak, y - 14); i--) koy(i === y ? yuzeyB : i > y - 3 && yuzeyB !== 'tas' ? (yuzeyB === 'kum' ? 'kum' : 'toprak') : 'tas', x, i, z);
        if (yuzeyB === 'cim' && !evde(x, z) && rastgele(x, z, 31) > .955) koy(b === 'kiraz' ? 'kiraz' : rastgele(x, z, 32) > .5 && !s.gece ? 'isik' : 'kiremit', x, y + .7, z, .25, .4, .25);
        if (kasaba && yol > 2.6 && yol < 3.5 && !evde(x, z) && rastgele(x, z, 33) > .93) { koy('cit', x, y + 1.5, z, .3, 2, .3); koy('isik', x, y + 2.8, z, .5, .6, .5); isiklar.push([x, y + 3, z]); }
    }
    if (!s.nether) {
        for (let i = Math.floor((mx - YARI) / 7); i <= (mx + YARI) / 7; i++) for (let j = Math.floor((mz - YARI) / 7); j <= (mz + YARI) / 7; j++) {
            const b = biyom(i * 7 + 3, j * 7 + 3), yer = govde(i, j, b);
            if (!yer || Math.hypot(...yer) < 95 || yolUzakligi(...yer) < 5 || b === 'col') continue;
            const [x, z] = yer, y = h(x, z)[0];
            if (y <= DENIZ + 2 || y > 92 || Math.hypot(x - s.goz[0], z - s.goz[2]) < 7) continue;
            const boy = 5 + Math.floor(rastgele(i, j, 9) * 3), ladin = b === 'karli', yaprak = ladin ? 'ladin' : b === 'kiraz' ? 'kiraz' : 'mese', R = b === 'kiraz' ? 3 : 2;
            for (let k = 1; k <= boy; k++) koy(b === 'kiraz' ? 'kirazGovde' : 'govde', x, y + k, z);
            for (let k = 0; k < (ladin ? 7 : 4); k++) {
                const rr = ladin ? [2, 1, 2, 1, 1, 0, 0][k] : k < 2 ? R : k === 2 ? R - 1 : 1, yy = y + boy - (ladin ? 3 : 1) + k;
                for (let a = -rr; a <= rr; a++) for (let d = -rr; d <= rr; d++) if (!(rr && Math.abs(a) === rr && Math.abs(d) === rr && (ladin || rastgele(x + a, z + d, k) > .4))) koy(yaprak, x + a, yy, z + d);
                if (ladin && (k === 2 || k === 6)) koy('kar', x, yy + .6, z, rr * 2 + .6, .2, rr * 2 + .6);
            }
        }
        for (const [ex, ez, w, d, cati] of EVLER) {
            const y = 68, kisaX = w <= d, yari = Math.floor((kisaX ? w : d) / 2);
            for (let x = 0; x < w; x++) for (let z = 0; z < d; z++) {
                const kx = x === 0 || x === w - 1, kz = z === 0 || z === d - 1;
                if (x && z && x < w - 1 && z < d - 1 && (x === 1 || z === 1 || x === w - 2 || z === d - 2)) {
                    for (let k = 0; k <= 5; k++) {
                        const kose = (x === 1 || x === w - 2) && (z === 1 || z === d - 2), cam = (k === 2 || k === 3) && !kose && (x === 1 || x === w - 2 ? z % 3 === 1 : x % 3 === 1);
                        koy(k === 0 ? 'parke' : kose ? 'govde' : cam ? 'isik' : 'siva', ex + x, y + k, ez + z);
                    }
                }
                const kenar = kisaX ? Math.min(x, w - 1 - x) : Math.min(z, d - 1 - z);
                koy(cati, ex + x, y + 5.5 + kenar, ez + z);
                if ((kisaX ? z === 1 || z === d - 2 : x === 1 || x === w - 2) && kenar) for (let k = 5; k < 5 + kenar; k++) koy('siva', ex + x, y + k, ez + z);
                if (kx && kz && kenar === 0) koy('cit', ex + x, y + 4.7, ez + z, .3, .7, .3);
            }
            for (let k = 0; k < yari + 4; k++) koy('parke', ex + 2, y + 5 + k, ez + 2);
        }
    }
    const geo = new THREE.BoxGeometry(1, 1, 1), M = new THREE.Matrix4();
    for (const [ad2, liste] of Object.entries(kume)) {
        const isikli = ad2 === 'isik' && s.gece || ad2 === 'lav', d = doku(ad2);
        const mat = isikli ? new THREE.MeshBasicMaterial({ map: d, color: ad2 === 'lav' ? '#ffffff' : '#ffe3a6' }) : ad2 === 'su'
            ? new THREE.MeshStandardMaterial({ map: d, transparent: true, opacity: .82, roughness: .25, metalness: .25 }) : new THREE.MeshLambertMaterial({ map: d });
        const m = new THREE.InstancedMesh(geo, mat, liste.length);
        liste.forEach(([x, y, z, sx, sy, sz], i) => m.setMatrixAt(i, M.makeScale(sx, sy, sz).setPosition(x, y, z)));
        m.castShadow = !isikli && ad2 !== 'su'; m.receiveShadow = !isikli; m.frustumCulled = false;
        sahne.add(m);
    }
    // Gök, güneş (ya da ay), yıldızlar ve bulutlar
    const g = new THREE.Vector3(...s.gun).normalize();
    sahne.add(new THREE.Mesh(new THREE.SphereGeometry(600, 32, 24), new THREE.ShaderMaterial({
        side: THREE.BackSide, depthWrite: false, uniforms: { a: { value: new THREE.Color(s.ufuk) }, b: { value: new THREE.Color(s.gok) }, g: { value: g }, k: { value: s.nether ? 0 : s.gece ? .15 : .5 }, i: { value: new THREE.Color(s.isik) } },
        vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
        fragmentShader: 'varying vec3 p; uniform vec3 a, b, g, i; uniform float k; void main(){ vec3 n = normalize(p); vec3 c = mix(a, b, smoothstep(-.02, .55, n.y)); c += i * k * pow(max(0., dot(n, g)), 12.); gl_FragColor = vec4(c, 1.); \n#include <colorspace_fragment>\n }',
    })));
    if (!s.nether) {
        const gunes = new THREE.Mesh(new THREE.PlaneGeometry(s.gece ? 34 : 52, s.gece ? 34 : 52), new THREE.MeshBasicMaterial({ color: s.gece ? '#e6ecff' : '#fff3cf', fog: false }));
        gunes.position.copy(g).multiplyScalar(520).add(kamera.position); gunes.lookAt(kamera.position); sahne.add(gunes);
        const bulut = new THREE.MeshBasicMaterial({ color: s.gece ? '#2a3354' : '#ffffff', transparent: true, opacity: s.gece ? .5 : .72, fog: false });
        for (let i = -14; i < 14; i++) for (let j = -14; j < 14; j++) if (rastgele(i >> 1, j, 301) > .74) { const b = new THREE.Mesh(geo, bulut); b.scale.set(24.01, 5, 24.01); b.position.set(mx + i * 24, 150, mz + j * 24); sahne.add(b); }
        if (s.gece) for (let i = 0; i < 500; i++) { const a = rastgele(i, 1, 401) * 6.283, e = rastgele(i, 2, 401) * 1.4 + .05, b = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6), new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false, transparent: true, opacity: .3 + rastgele(i, 3, 401) * .7 })); b.position.set(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)).multiplyScalar(560).add(kamera.position); b.lookAt(kamera.position); sahne.add(b); }
    }
    sahne.add(new THREE.HemisphereLight(s.nether ? '#a04030' : s.gok === '#070b1c' ? '#6f82c4' : '#dbe8ff', s.nether ? '#ff7a2a' : '#8a7a62', s.orta));
    const gun = new THREE.DirectionalLight(s.isik, s.guc);
    gun.position.copy(g).multiplyScalar(260).add(new THREE.Vector3(mx, 70, mz)); gun.target.position.set(mx, 70, mz);
    gun.castShadow = true; gun.shadow.mapSize.set(4096, 4096); gun.shadow.bias = -.0006; gun.shadow.normalBias = .05;
    Object.assign(gun.shadow.camera, { left: -140, right: 140, top: 140, bottom: -140, far: 600 });
    sahne.add(gun, gun.target);
    if (s.gece) isiklar.sort((a, b) => Math.hypot(a[0] - s.goz[0], a[2] - s.goz[2]) - Math.hypot(b[0] - s.goz[0], b[2] - s.goz[2])).slice(0, 26).forEach(p => { const l = new THREE.PointLight('#ffb25a', 60, 22, 1.7); l.position.set(...p); sahne.add(l); });
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.render(sahne, kamera);
    return r.domElement.toDataURL('image/webp', .86);
};
window.hazir = Object.keys(SAHNELER);
