// Uçtan uca şifreli direkt mesajlar: launcher'daki crates/vulu-auth/src/dm.rs ile bire bir aynı şema.
//   - Kimlik: ECDH P-256. Açık anahtar (SPKI) sunucuda herkese açıktır; gizli anahtarın yedeği vulu şifresiyle
//     (PBKDF2 → AES-256-GCM) kilitli durur, sunucu açamaz.
//   - Mesaj: ECDH sırrı → HKDF (mesaja özel tuz, iki kişinin adı) → AES-256-GCM; kimden/kime/anahtarlar AAD'dedir.
// Gizli anahtar tarayıcıda "dışarı verilemez" bir CryptoKey olarak IndexedDB'de durur: sayfadaki kod onu kullanabilir ama
// okuyamaz. Şifre hiçbir yerde saklanmaz. Çıkış yapınca anahtar bu tarayıcıdan silinir.

const INFO = 'vulu-dm-v1';
const EC = { name: 'ECDH', namedCurve: 'P-256' };
const ITERATIONS = 310000;
export const MAX_TEXT = 2000;

const utf8 = new TextEncoder();
const toB64 = buffer => {
    const bytes = new Uint8Array(buffer);
    let s = '';
    for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192));
    return btoa(s);
};
const fromB64 = text => Uint8Array.from(atob(text), c => c.charCodeAt(0));
const random = n => crypto.getRandomValues(new Uint8Array(n));

const importPublic = publicKey => crypto.subtle.importKey('spki', fromB64(publicKey), EC, false, []);
const importPrivate = der => crypto.subtle.importKey('pkcs8', der, EC, false, ['deriveBits']);

/** Açık anahtarın kısa kimliği: SHA-256'nın ilk 16 onaltılık hanesi. */
export async function keyIdOf(publicKey) {
    const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', fromB64(publicKey)));
    return Array.from(hash.subarray(0, 8), b => b.toString(16).padStart(2, '0')).join('');
}

async function wrapKey(password, salt, iterations, usage) {
    const base = await crypto.subtle.importKey('raw', utf8.encode(password), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, base, { name: 'AES-GCM', length: 256 }, false, [usage]);
}

/** Gizli anahtar gerçekten bu açık anahtarın eşi mi? Geçici bir çiftle iki yönden aynı sır çıkmalı. */
async function matches(privateKey, publicKey) {
    const probe = await crypto.subtle.generateKey(EC, false, ['deriveBits']);
    const [a, b] = await Promise.all([
        crypto.subtle.deriveBits({ name: 'ECDH', public: probe.publicKey }, privateKey, 256),
        crypto.subtle.deriveBits({ name: 'ECDH', public: await importPublic(publicKey) }, probe.privateKey, 256),
    ]);
    return toB64(a) === toB64(b);
}

/** Yedeği şifreyle açar: { privateKey, publicKey, keyId }; şifre tutmuyorsa null. */
export async function restore({ publicKey, backup }, password) {
    if (!(backup.iterations >= 100000 && backup.iterations <= 5000000)) return null;
    let der;
    try {
        const key = await wrapKey(password, fromB64(backup.salt), backup.iterations, 'decrypt');
        der = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromB64(backup.nonce) }, key, fromB64(backup.cipher)));
    } catch {
        return null;
    }
    try {
        const privateKey = await importPrivate(der);
        if (!await matches(privateKey, publicKey)) return null;
        return { privateKey, publicKey, keyId: await keyIdOf(publicKey) };
    } finally {
        der.fill(0);
    }
}

/** Yeni kimlik ve şifreyle kilitli yedeği: { identity, backup }. */
export async function createIdentity(password) {
    const pair = await crypto.subtle.generateKey(EC, true, ['deriveBits']);
    const publicKey = toB64(await crypto.subtle.exportKey('spki', pair.publicKey));
    const der = new Uint8Array(await crypto.subtle.exportKey('pkcs8', pair.privateKey));
    try {
        const salt = random(16), nonce = random(12);
        const key = await wrapKey(password, salt, ITERATIONS, 'encrypt');
        const cipher = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, key, der);
        return {
            identity: { privateKey: await importPrivate(der), publicKey, keyId: await keyIdOf(publicKey) },
            backup: { cipher: toB64(cipher), nonce: toB64(nonce), salt: toB64(salt), iterations: ITERATIONS },
        };
    } finally {
        der.fill(0);
    }
}

async function messageKey(me, peerPublic, salt, from, to, usage) {
    const secret = await crypto.subtle.deriveBits({ name: 'ECDH', public: await importPublic(peerPublic) }, me.privateKey, 256);
    const base = await crypto.subtle.importKey('raw', secret, 'HKDF', false, ['deriveKey']);
    // Adlar ASCII: karşılaştırma launcher'daki sıralamayla aynı
    const [a, b] = from <= to ? [from, to] : [to, from];
    return crypto.subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt, info: utf8.encode(`${INFO}|${a}|${b}`) }, base, { name: 'AES-GCM', length: 256 }, false, [usage]);
}

const aad = (from, to, senderKeyId, recipientKeyId) => utf8.encode(`${INFO}|${from}|${to}|${senderKeyId}|${recipientKeyId}`);

/** Mesajı şifreler; POST /messages gövdesi. peer: { publicKey, keyId } */
export async function seal(me, peer, from, to, text) {
    const salt = random(16), nonce = random(12);
    const key = await messageKey(me, peer.publicKey, salt, from, to, 'encrypt');
    const cipher = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce, additionalData: aad(from, to, me.keyId, peer.keyId) }, key, utf8.encode(wrapText(text)));
    return { to, cipher: toB64(cipher), nonce: toB64(nonce), salt: toB64(salt), senderKeyId: me.keyId, recipientKeyId: peer.keyId };
}

/** Çözülmüş içerik ({ text, image, card }); başka bir anahtarla yazılmışsa ya da bozuksa null. */
export async function open(me, peer, m) {
    try {
        const key = await messageKey(me, peer.publicKey, fromB64(m.salt), m.from, m.to, 'decrypt');
        const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromB64(m.nonce), additionalData: aad(m.from, m.to, m.senderKeyId, m.recipientKeyId) }, key, fromB64(m.cipher));
        return parseBody(new TextDecoder().decode(plain));
    } catch {
        return null;
    }
}

/** Eski launcher bazen zarf gönderirdi: {"v":1,"text":…,"card":…,"media":…}. Resim ve davet için yalnızca bir not gösterilir. */
export function parseBody(plain) {
    if (plain.startsWith('{"v":')) {
        try {
            const v = JSON.parse(plain);
            return {
                text: typeof v.text === 'string' ? v.text.slice(0, MAX_TEXT) : '',
                image: !!v.media && typeof v.media === 'object',
                card: typeof v.card?.name === 'string' ? v.card.name.slice(0, 80) : null,
            };
        } catch { /* zarf değil, düz metin */ }
    }
    return { text: plain, image: false, card: null };
}

/** Zarf gibi başlayan düz metin zarfa konur ki alıcı yanlışlıkla zarf sanmasın. */
export const wrapText = text => (text.startsWith('{"v":') ? `{"v":1,"text":${JSON.stringify(text)}}` : text);

// ── Bu tarayıcıdaki anahtar (IndexedDB) ────────────────────────────────

function withStore(mode, run) {
    return new Promise((resolve, reject) => {
        const open = indexedDB.open('vulu-dm', 1);
        open.onupgradeneeded = () => open.result.createObjectStore('keys');
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
            const db = open.result;
            const tx = db.transaction('keys', mode);
            const req = run(tx.objectStore('keys'));
            tx.oncomplete = () => { db.close(); resolve(req.result); };
            tx.onerror = tx.onabort = () => { db.close(); reject(tx.error); };
        };
    });
}

// Gizli pencerede ya da depolama kapalıyken anahtar yalnızca sekme açıkken bellekte kalır
export const loadIdentity = username => withStore('readonly', s => s.get(username)).catch(() => null);
export const saveIdentity = (username, identity) => withStore('readwrite', s => s.put(identity, username)).catch(() => null);
export const clearIdentities = () => withStore('readwrite', s => s.clear()).catch(() => null);
