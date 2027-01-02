// kareler.js'in çizdiği sahneleri onizleme/kareler/ altına yazar (1280×720 ve 480×270). Playwright ister; adres: http://localhost:5174
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage();
p.on('pageerror', e => console.error(e));
p.setDefaultTimeout(0);
await p.goto('http://localhost:5174/onizleme/uret/kareler.html');
await p.waitForFunction(() => window.hazir);
const istenen = process.argv.slice(2);
for (const ad of istenen.length ? istenen : await p.evaluate(() => window.hazir)) {
    const url = await p.evaluate(a => window.ciz(a), ad);
    const kucuk = await p.evaluate(async u => { const i = new Image(); i.src = u; await i.decode(); const c = document.createElement('canvas'); c.width = 480; c.height = 270; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, 480, 270); return c.toDataURL('image/webp', .82); }, url);
    for (const [ek, u] of [['', url], ['-kucuk', kucuk]]) writeFileSync(new URL(`../kareler/${ad}${ek}.webp`, import.meta.url), Buffer.from(u.split(',')[1], 'base64'));
    console.log(ad, url.length);
}
await b.close();
