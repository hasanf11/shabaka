// Records a live 3D scroll section ([data-scrolly]) frame by frame: one screenshot per scroll step.
// usage: node capture.mjs desktop|mobile OUT_DIR [count=120] [waitMs=4500] [url=http://localhost:8090/]
// Needs Playwright. WebGL runs on SwiftShader (CPU), so give each step time to settle.
import fs from 'node:fs';
import { createRequire } from 'node:module';

// Playwright is a dev tool, not a site dependency: install it globally or set NODE_PATH.
const { chromium } = createRequire(import.meta.url)('playwright');
const [variant, out, count = '120', wait = '4500', url = 'http://localhost:8090/'] = process.argv.slice(2);
const N = +count;
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const opts = variant === 'mobile'
    ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }
    : { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1.25 };
  const p = await b.newPage(opts);
  await p.goto(url, { waitUntil: 'networkidle' });
  await p.waitForTimeout(8000);
  const sec = await p.evaluate(() => { const s = document.querySelector('[data-scrolly]'); return { top: s.offsetTop, h: s.offsetHeight }; });
  const vh = opts.viewport.height;
  for (let i = 0; i < N; i++) {
    const file = `${out}/${String(i + 1).padStart(4, '0')}.png`;
    if (fs.existsSync(file)) continue;
    const f = i / (N - 1);
    await p.evaluate((y) => window.scrollTo(0, y), Math.round(sec.top + (sec.h - vh) * f));
    await p.waitForTimeout(i === 0 ? 2000 : +wait);
    await p.screenshot({ path: file });
    if (i % 10 === 0) console.log(variant, i);
  }
  await b.close();
})();
