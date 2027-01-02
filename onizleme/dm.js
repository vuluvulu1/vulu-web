// src/dm.js'in önizlemedeki yerine geçer: örnek mesajlar şifresizdir, tarayıcıya hiçbir anahtar ya da şifre yazılmaz.
export const MAX_TEXT = 2000;
const KIMLIK = { privateKey: null, publicKey: 'ornek', keyId: 'ornek' };

export const keyIdOf = async () => 'ornek';
export const restore = async () => KIMLIK;
export const createIdentity = async () => ({ identity: KIMLIK, backup: {} });
export const seal = async (me, peer, from, to, text) => ({ to, cipher: text });
export const open = async (me, peer, m) => parseBody(m.cipher);
export const parseBody = text => ({ text, image: false, card: null });
export const wrapText = text => text;
export const loadIdentity = async () => KIMLIK;
export const saveIdentity = async () => null;
export const clearIdentities = async () => null;
