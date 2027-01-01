const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium', args:['--no-sandbox']});
 try{
 for (const width of [736,320]){
 const page = await browser.newPage({viewport:{width,height:820},hasTouch:width<360});
 const fails=[];
 page.on('pageerror',err=>fails.push(err.message));
 await page.route(/^https?:/,r=>r.abort());
 await page.goto('file://'+__dirname+'/farbvergleich-test.html');
 const frame=page.frameLocator('iframe');
 const vis=frame.locator('.sq-stage:not([hidden])');
 await vis.waitFor({timeout:3000});
 for(const which of ['Nachtblau','Türkis','Gold']){
 await page.waitForTimeout(100);
 assert.equal(await vis.getAttribute('data-variant'),which)
 const where=await vis.locator('.sq-screen').evaluate(el=>({width:el.getBoundingClientRect().width,height:el.getBoundingClientRect().height,overflowX:el.scrollWidth-el.clientWidth,pageoverflow:document.documentElement.scrollWidth-document.documentElement.clientWidth}));
 console.log(width,which,where);
 assert.equal(where.overflowX,0);
 assert.equal(where.pageoverflow,0);
 await vis.locator('.sq-screen').screenshot({path:__dirname+'/'+which+'-'+width+'.png'});
 await vis.locator('.sq-option').nth(3).click({timeout:1800});
 assert.equal(await vis.locator('.sq-miss').count(),1);
 assert.equal(await vis.locator('.sq-hit').count(),1);
 if(width===320)await vis.locator('.sq-screen').screenshot({path:__dirname+'/antwort-'+which+'.png'});
 await vis.locator('.sq-again').click({timeout:1800});
 await vis.locator('.sq-option').nth(1).click({timeout:1800});
 assert.equal(await vis.locator('.sq-note').innerText(),'Richtig! Al-Fatiha ist Sure 1.');
 await vis.locator('.sq-again').click({timeout:1800});
 assert.equal(await vis.locator('button.sq-option:enabled').count(),4);
 if(which!=='Gold')await frame.locator('.viz-carousel-next').click({timeout:2000});
 }
 assert.deepEqual(fails,[]);
 await page.close();
 }
 }finally{await browser.close()}
})()
