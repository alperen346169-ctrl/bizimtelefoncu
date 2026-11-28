// Uygulama ikonlarını üretir (iPhone ana ekranı ve Android için)
const { chromium } = require("playwright");
(async () => {
const svg = (pad) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#34d399"/><stop offset=".55" stop-color="#10b981"/><stop offset="1" stop-color="#0ea5e9"/></linearGradient></defs>
<rect width="512" height="512" fill="url(#g)"/>
<g transform="translate(256 256) scale(${pad}) translate(-256 -256)">
<rect x="166" y="76" width="180" height="340" rx="40" fill="none" stroke="#fff" stroke-width="26"/>
<path d="M226 370h60" stroke="#fff" stroke-width="24" stroke-linecap="round"/>
<path d="M218 196l30 30 50-58" fill="none" stroke="#fff" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/>
</g></svg>`;
const b = await chromium.launch(); const p = await b.newPage();
for (const [ad, boyut, pad] of [["ikon-180.png", 180, 1], ["ikon-192.png", 192, 1], ["ikon-512.png", 512, 1], ["ikon-maskable-512.png", 512, 0.78]]) {
  await p.setViewportSize({ width: boyut, height: boyut });
  await p.setContent(`<style>html,body{margin:0}svg{display:block;width:${boyut}px;height:${boyut}px}</style>${svg(pad)}`);
  await p.screenshot({ path: `public/${ad}`, omitBackground: false });
}
await b.close(); console.log("ikonlar hazır");
})();
