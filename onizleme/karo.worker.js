// Harita karolarını arka planda çizer: sayfa bu sırada takılmaz.
import { karoCiz } from './dunya.js';

onmessage = async ({ data: { no, dim, zoom, x, z } }) => {
    const tuval = new OffscreenCanvas(512, 512);
    tuval.getContext('2d').putImageData(new ImageData(karoCiz(dim, zoom, x, z), 512, 512), 0, 0);
    postMessage({ no, resim: await tuval.convertToBlob({ type: 'image/png' }) });
};
