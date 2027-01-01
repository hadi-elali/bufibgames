const fs = require('node:fs');
const sharp = require('sharp');
const N = 14, head = 494, mid = 490, radius = 402, aperture = 251;
const f = n => +n.toFixed(2);
const cs = t => Math.cos(t*Math.PI/180), sn = t=>Math.sin(t*Math.PI/180);
const P = (r,a) => [f(head+r*sn(a)), f(mid-r*cs(a))];
const p = (r,a) => P(r,a).join(' ');
const arc = (r,a,fw=1,l=0) => ' A'+r+' '+r+' 0 '+l+' '+fw+' '+p(r,a);
const step = 360/N, halfGap = 1.57, joinStart = 5*step + halfGap, joinEnd=6*step-halfGap;
function outline(R,aa,ab,right,left,bot){
  const k=.78,mainX=801.31-k*749.16, minorX=678.28-k*847.27;
  const delta = 19*Math.sqrt(1+k*k);
  const c1 = mainX+delta,c2=minorX-delta;
  const angleOfLine = c => Math.asin((c-head+k*mid)/(R*Math.sqrt(1+k*k)))*180/Math.PI;
  aa=180-Math.atan(k)*180/Math.PI-angleOfLine(c1);
  ab=180-Math.atan(k)*180/Math.PI-angleOfLine(c2);
  right=f(bot*k+c1);left=f(bot*k+c2);
  return 'M'+p(R,aa)+' L'+right+' '+bot+' H'+left+' L'+p(R,ab)+arc(R,aa,1,1)+' Z';
}
function wedge(i,R,r,g){
  let a = i*step+g,b=(i+1)*step-g;
  let d='M'+p(r,a)+' L'+p(R,a);
  if(i==5) {
    const diff = (radius-R);
    const right = 920.52-diff*1.95, left = 720.97+diff*.30, y=902-diff;
    d+=' L'+f(right)+' '+y+' H'+f(left)+' L'+p(R,b);
  } else d+=arc(R,b)
  return d+' L'+p(r,b)+arc(r,a,0)+' Z';
}
let svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024" role="img" aria-labelledby="titre info">
<title id="titre">Shia Quiz by BufiB · Q</title>
<desc id="info">Vierzehn einzeln ansteuerbare Segmente für vierzehn Fragen. Eine goldene Kuppel mit roter Fahne bildet die Mitte.</desc>
<defs>
 <radialGradient id="navy" cx=".40" cy=".35" r=".75">
  <stop stop-color="#103154"/><stop offset=".58" stop-color="#061c39"/><stop offset="1" stop-color="#031127"/>
 </radialGradient>
 <linearGradient id="brass" gradientUnits="userSpaceOnUse" x1="140" y1="170" x2="870" y2="914">
  <stop stop-color="#ffbf35"/><stop offset=".15" stop-color="#fff3a1"/><stop offset=".38" stop-color="#ef9706"/><stop offset=".55" stop-color="#ffdb58"/><stop offset=".72" stop-color="#df8200"/><stop offset=".90" stop-color="#ffc62d"/><stop offset="1" stop-color="#ffdb62"/>
 </linearGradient>
 <linearGradient id="jade" gradientUnits="userSpaceOnUse" x1="426" y1="82" x2="570" y2="927">
  <stop stop-color="#30fce9"/><stop offset=".25" stop-color="#0debd8"/><stop offset=".60" stop-color="#04d7b6"/><stop offset=".85" stop-color="#00bd96"/><stop offset="1" stop-color="#03aa88"/>
 </linearGradient>
 <linearGradient id="lip" gradientUnits="userSpaceOnUse" x1="420" y1="82" x2="562" y2="933">
  <stop stop-color="#adfff8"/><stop offset=".44" stop-color="#43f6da"/><stop offset="1" stop-color="#15e0b0"/>
 </linearGradient>
 <linearGradient id="metal">
  <stop stop-color="#bf5b02"/><stop offset=".17" stop-color="#f9a308"/><stop offset=".32" stop-color="#ffde47"/><stop offset=".42" stop-color="#fff299"/><stop offset=".59" stop-color="#ffbe13"/><stop offset=".84" stop-color="#e98a02"/><stop offset="1" stop-color="#a44a06"/>
 </linearGradient>
 <linearGradient id="sun" x1=".36" x2=".62" y1="0" y2="1">
  <stop stop-color="#fffbc2"/><stop offset=".27" stop-color="#ffe563"/><stop offset=".6" stop-color="#ffc51d"/><stop offset="1" stop-color="#e88805"/>
 </linearGradient>
 <linearGradient id="red" x1=".25" y1=".10" x2=".70" y2=".90">
  <stop stop-color="#ff7473"/><stop offset=".28" stop-color="#ff3841"/><stop offset=".68" stop-color="#f80b27"/><stop offset="1" stop-color="#c80424"/>
 </linearGradient>
 <radialGradient id="cap" cx=".34" cy=".24" r=".77"><stop stop-color="#ffffca"/><stop offset=".50" stop-color="#ffc924"/><stop offset="1" stop-color="#dc7800"/></radialGradient>
 <clipPath id="bulb"><path d="M494 391 C470 428 245 465 316 610 Q494 579 672 610 C743 465 518 428 494 391Z"/></clipPath>
</defs>
<rect width="1024" height="1024" fill="url(#navy)"/>
<path id="gold-edge" d="${outline(421,joinStart-1,joinEnd+1,960,732,923)}" fill="#041731" stroke="url(#brass)" stroke-width="14" stroke-linejoin="round"/>
<g id="fragen">\n`;
for(let i=0;i<N;i++){
 const a = i*step+halfGap,b=(i+1)*step-halfGap;
 const badge = String(i+1).padStart(2,'0');
 svg+=` <g id="frage-${badge}">
  <path fill="url(#jade)" d="${wedge(i,radius,aperture,halfGap)}"/>
  <path fill="#004e51" opacity=".32" d="${i===5?'M'+p(radius,b)+' L720.97 902H920.52L911.94 891H726.32L672.9 836.8Z':'M'+p(radius,a)+arc(radius,b)+' L'+p(radius-11,b)+arc(radius-11,a,0)+'Z'}"/>
  <path fill="url(#lip)" d="M${p(aperture,a)}${arc(aperture,b)} L${p(aperture+6,b)}${arc(aperture+6,a,0)}Z"/>
  <path fill="url(#lip)" opacity=".72" d="M${p(radius,a)} L${p(radius,a+.81)} L${p(aperture+6,a+.95)} L${p(aperture,a)}Z"/>
 </g>\n`;
}
svg+=`</g>
<g id="kuppel">
 <path fill="url(#red)" d="M493 297 C544 267 579 351 657 319 C625 400 553 333 493 359Z"/>
 <path fill="#ff7b5c" d="M494 297 C544 267 579 351 657 319 C608 359 543 292 495 309Z"/>
 <path fill="#bc0324" d="M499 345 C546 325 596 380 639 345 C608 386 554 332 499 357Z"/>
 <path fill="url(#metal)" d="M487 284H501V395H487Z"/>
 <path fill="#fff49c" d="M494 256L477 288 494 300Z"/>
 <path fill="#ffba0a" d="M494 256L511 288 494 300Z"/>
 <circle fill="url(#cap)" cx="494" cy="369" r="13"/>
 <circle fill="url(#cap)" cx="494" cy="392" r="18"/>
 <g clip-path="url(#bulb)">
  <rect x="275" y="390" width="440" height="227" fill="url(#sun)"/>
  <path d="M494 392Q436 438 320 487L380 511Z" fill="#fff1a0"/>
  <path d="M494 392L380 511 452 482Z" fill="#ffe266"/>
  <path d="M494 392L452 482 529 477Z" fill="#fffbc4"/>
  <path d="M494 392L529 477 603 500Z" fill="#ffce2d"/>
  <path d="M494 392L603 500 692 507Z" fill="#ffbb0d"/>
  <path d="M280 485L380 511 329 553 272 554Z" fill="#ffb309"/>
  <path d="M380 511L452 482 415 552Z" fill="#fffaac"/>
  <path d="M452 482L529 477 513 535Z" fill="#ffdd4f"/>
  <path d="M415 552L513 535 452 482Z" fill="#ffe975"/>
  <path d="M513 535L529 477 603 500Z" fill="#ffb80c"/>
  <path d="M513 535L630 555 603 500Z" fill="#f3a00b"/>
  <path d="M630 555L692 507 603 500Z" fill="#ed9004"/>
  <path d="M630 555L696 548 692 507Z" fill="#d97809"/>
  <path d="M296 549L329 553 366 609H295Z" fill="#d67402"/>
  <path d="M329 553L380 511 415 552Z" fill="#ffcf24"/>
  <path d="M329 553L415 552 366 609Z" fill="#f49900"/>
  <path d="M415 552L513 535 487 605Z" fill="#ffb200"/>
  <path d="M513 535L630 555 567 604Z" fill="#e58a06"/>
  <path d="M630 555L699 548 663 619Z" fill="#b95903"/>
  <path d="M630 555L663 619 567 604Z" fill="#d67702"/>
  <path d="M300 608 Q494 574 688 608" fill="none" stroke="#ffda4b" stroke-width="10"/>
 </g>
 <path d="M316 610 Q494 579 672 610L657 644 Q494 617 331 644Z" fill="url(#metal)"/>
 <path d="M319 617 Q494 587 669 617" fill="none" stroke="#c66d07" stroke-width="6"/>
 <path d="M330 641 Q494 615 658 641" fill="none" stroke="#ffbf15" stroke-width="6"/>
</g>
</svg>\n`;
fs.writeFileSync('Shia-Quiz-Q14.svg',svg);
sharp(Buffer.from(svg),{density:288}).resize(1024,1024).png().toFile('Shia-Quiz-Q14.png');
