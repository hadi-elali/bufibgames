const {chromium}=require('playwright');
const fs=require('node:fs');
const {PNG}=require('pngjs');
const assert=require("assert");
const sharp=require('sharp');
(async()=>{
const svg=fs.readFileSync('Shia-Quiz-Q14.svg','utf-8');
assert.equal((svg.match(/<g id="frage-/g)||[]).length,14);
const pixels = [144,96,72,48,32,24];
const layers = [];let x=22;
for(const n of pixels){
  const prepared=Buffer.from(svg.replace('width="1024" height="1024"', 'width="'+n+'" height="'+n+'"'));
  const overlay = await sharp(prepared).png().toBuffer();
  const master = await sharp('Shia-Quiz-Q14.png').resize(n,n).png().toBuffer();
  layers.push({input:overlay,left:x,top:84-n/2},{input:master,left:x,top:254-n/2});
  x+=n+32;
}
await sharp({create:{width:x-10,height:338,channels:3,background:'#d9e2e8'}}).composite(layers).png().toFile('proof.png');
let {data,width,height}= PNG.sync.read(fs.readFileSync("Shia-Quiz-Q14.png"));
for (const r of [270,320,380]) {
const s=Array.from({length:3600},(_,i)=>data[4*(width*Math.round(490-r*Math.cos(i*Math.PI/1800))+Math.round(494+r*Math.sin(i*Math.PI/1800)))+1]);
const segments=s.filter((v,i)=>v>120&&s[(i+3599)%3600]<=120).length;
console.log(r,segments);
assert.strictEqual(segments,14);
}
console.log('Tests passed',width,height)
})()
