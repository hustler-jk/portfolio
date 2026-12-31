const {chromium}=require('playwright'),assert=require('node:assert/strict'),sharp=require('sharp');
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
 const p=await b.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
 const errors=[];
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
 p.setDefaultTimeout(4000);
 await p.goto('http://127.0.0.1:5175/');
 await p.evaluate(()=>document.fonts.ready);
 async function snap(name,width=980){
  await p.waitForTimeout(210);
  await sharp(await p.screenshot()).resize(width).png().toFile(name+'.png');
 }
 await p.emulateMedia({reducedMotion:'no-preference'});
 await p.evaluate(()=>document.getAnimations().forEach(a=>{a.pause();a.currentTime=800}));
 await snap('reveal',910);
 await p.emulateMedia({reducedMotion:'reduce'});
 await p.click('#browse');
 await p.click('#chapters a[href="#work"]');
 await p.mouse.move(1,1);
 await p.evaluate(()=>document.fonts.ready);
 await snap('work',1160);
 for(const n of [0,1,2,3]){
  await p.locator('.project').nth(n).click();
  await snap('case'+n,750);
  const txt=await p.locator('.explanation').innerText();
  await p.locator('.flow button').last().click();
  assert.notEqual(txt,await p.locator('.explanation').innerText());
  await p.keyboard.press('ArrowLeft');
  await p.locator('.reading button.line').click();
  await p.keyboard.press('Escape');
 }
 for(const width of [320,360,390,425,640,740,744,820,941,1024,1440]){
  await p.setViewportSize({width,height:845});await p.waitForTimeout(85);
  const bad=await p.evaluate(()=>[...document.querySelectorAll('section,nav,.contact,.controls,.role,.specialties,.archive,.title')].filter(e=>e.scrollWidth>e.clientWidth+2).map(e=>[e.className||e.id,e.scrollWidth,e.clientWidth]));
  console.log(width,JSON.stringify(bad));
  if(width===390){
   await p.locator('#work').evaluate(e=>e.scrollIntoView());
   await snap('workPhone',390);
   await p.click('#forwardBook');await p.waitForTimeout(160);
   await p.locator('.project').nth(1).click();
   await snap('readerPhone',390);
   await p.keyboard.press('Escape');
   await p.click('#backBook');
  }
 }
 for(const n of [1,2,0]){
  await p.locator('.specialties [aria-controls]').nth(n).click();
  await p.locator('.specialties .line:visible').click();
  assert.equal(await p.locator('dialog[open]').count(),1);await p.keyboard.press('Escape');
 }
 assert.deepEqual(errors,[]);
 }finally{await b.close()}
})();
