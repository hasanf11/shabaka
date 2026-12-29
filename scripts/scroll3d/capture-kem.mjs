// Records the KEM Engineering home page intro frame by frame, with a controlled clock so the
// camera and the traffic move evenly however long each frame takes to draw on the CPU.
// Serve the finished KEM site on http://localhost:3200 first.
// usage: node capture-kem.mjs desktop|mobile OUT_DIR [count=120] [only=1,30,60]
import fs from 'node:fs';
import { createRequire } from 'node:module';

// Playwright is a dev tool, not a site dependency: install it globally or set NODE_PATH.
const { chromium } = createRequire(import.meta.url)('playwright');
const [variant,out,count='120',only='']=process.argv.slice(2);const N=+count;
(async()=>{fs.mkdirSync(out,{recursive:true});
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const o=variant==='mobile'?{viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true}:{viewport:{width:1280,height:800},deviceScaleFactor:1.25};
const c=await b.newContext({...o,locale:'en-US'});const p=await c.newPage();
await p.addInitScript(()=>{
 const rAF=window.requestAnimationFrame.bind(window),cAF=window.cancelAnimationFrame.bind(window),pn=performance.now.bind(performance),dn=Date.now.bind(Date);
 let on=false,off=0,t=0,d0=0,q=new Map(),id=1e9;window.__skip=false;
 performance.now=()=>on?t:pn();Date.now=()=>on?Math.round(d0+t):dn();
 window.requestAnimationFrame=f=>{if(!on)return rAF(ts=>f(on?t:ts));q.set(++id,f);return id};window.cancelAnimationFrame=i=>q.delete(i)||cAF(i);
 window.__freeze=()=>{t=pn();d0=dn()-t;on=true};
 window.__tick=(n)=>{for(let i=0;i<n;i++){window.__skip=i<n-1;t+=17;const l=[...q.values()];q.clear();for(const f of l){try{f(t)}catch(e){console.error(e)}}}window.__skip=false};
 for(const C of [WebGL2RenderingContext])for(const m of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){const g=C.prototype[m];C.prototype[m]=function(...a){if(!window.__skip)return g.apply(this,a)}}
});
await p.goto('http://localhost:3200/',{waitUntil:'domcontentloaded'});
await p.waitForTimeout(3000);
for(let i=0;i<60;i++){const r=await p.evaluate(()=>{const s=[...document.querySelectorAll('section')].find(s=>/empty plot/.test(s.getAttribute('aria-label')||''));return s&&s.querySelector('canvas')?getComputedStyle(document.documentElement).overflow+'|'+(s.firstElementChild.getAttribute('class')||'').slice(0,90)+'|'+s.firstElementChild.innerText.slice(0,40):'none'});if(i%5===0)console.log(variant,i,r.replace(/\n/g,' '));if(!/fixed/.test(r)&&r!=='none')break;await p.waitForTimeout(1000)}
await p.evaluate(()=>{const x=[...document.querySelectorAll('button')].find(b=>/necessary only/i.test(b.textContent));x&&x.click();window.__freeze()});
const s=await p.evaluate(()=>{const s=[...document.querySelectorAll('section')].find(s=>/empty plot/.test(s.getAttribute('aria-label')||''));return{top:s.getBoundingClientRect().top+scrollY,h:s.offsetHeight}});console.log(variant,s);
await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(300);await p.evaluate(()=>window.__tick(400));
const list=only?only.split(',').map(Number):[...Array(N).keys()].map(i=>i+1).filter(i=>variant!=='mobile'||i%2===1||i===N);
let prev=-1;for(const k of list){const f=`${out}/${String(k).padStart(4,'0')}.png`;const t0=Date.now();
 await p.evaluate(y=>scrollTo(0,y),Math.round(s.top+(s.h-o.viewport.height)*(k-1)/(N-1)));await p.waitForTimeout(60);
 await p.evaluate(n=>window.__tick(n),only?300:(variant==='mobile'?60:40));await p.waitForTimeout(750);await p.evaluate(()=>window.__tick(1));await p.waitForTimeout(150);await p.evaluate(()=>window.__tick(1));await p.waitForTimeout(100);await p.screenshot({path:f,timeout:60000});
 if(only||k%20<2)console.log(variant,k,Date.now()-t0,'ms dpr',await p.evaluate(()=>document.querySelector('canvas').width))}
await b.close()})().catch(e=>{console.log('ERR',e.message);process.exit(1)})
