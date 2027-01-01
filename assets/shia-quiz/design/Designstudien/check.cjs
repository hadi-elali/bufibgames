const {chromium}=require('playwright');
const fs=require('node:fs');
const {PNG}=require('pngjs');
const assert=require("assert");
(async () => {const browser=await chromium.launch({executablePath:"/usr/bin/chromium", args:["--no-sandbox"]});
const page = await browser.newPage({viewport:{width:670,height:342},deviceScaleFactor:1});
const svg=fs.readFileSync('Shia-Quiz-Q14.svg','utf-8');
const png='data:image/png;base64,'+fs.readFileSync('Shia-Quiz-Q14.png').toString('base64');
const pixels = [144,96,72,48,32,24];
await page.setContent('<style>*{box-sizing:border-box}body{margin:0}section{display:flex;align-items:center;justify-content:center;height:171px;gap:36px;}section:last-child{background-color:#10192d}img,svg{border-radius:23%;overflow:hidden;}</style><section>'+pixels.map(n=>'<img src="'+png+'" height="'+n+'" width="'+n+'">').join('')+'</section><section>'+pixels.map(n=>svg.replace('width="1024" height="1024"','width="'+n+'" height="'+n+'"')).join('')+'</section>');
await page.evaluate(async()=>Promise.all([...document.images].map(x=>x.decode())));
const counts=await page.evaluate(()=>[...document.querySelectorAll('svg')].map(e=>e.querySelectorAll('g[id^="frage-"]').length));
assert(counts.every(x=>x===14));
await page.screenshot({path:'proof.png'});
await browser.close();
let {data,width,height}= PNG.sync.read(fs.readFileSync("Shia-Quiz-Q14.png"));
for (const r of [270,320,380]) {
const s=Array.from({length:3600},(_,i)=>data[4*(width*Math.round(490-r*Math.cos(i*Math.PI/1800))+Math.round(494+r*Math.sin(i*Math.PI/1800)))+1]);
const segments=s.filter((v,i)=>v>120&&s[(i+3599)%3600]<=120).length;
console.log(r,segments);
assert.strictEqual(segments,14);
}
console.log('Tests passed',width,height)
})()
