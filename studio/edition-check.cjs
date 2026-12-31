const {chromium}=require('playwright'),assert=require('node:assert/strict'),sharp=require('sharp');
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
 const p=await b.newPage({viewport:{width:1440,height:900}});
 const errors=[];
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
 p.setDefaultTimeout(4500);
 await p.goto('http://127.0.0.1:5175/');
 await p.evaluate(()=>document.fonts.ready);
 async function snap(name,width=820){
  await p.waitForTimeout(280);
  await sharp(await p.screenshot()).resize(width).png().toFile(name+'.png');
 }
 await p.waitForTimeout(1750);
 await snap('intro');
 await p.locator('#hold').hover();
 await p.mouse.down();await p.waitForTimeout(900);
 assert.equal(await p.locator('#hold').getAttribute('aria-pressed'),'true');
 await snap('dots');await p.mouse.up();
 await p.waitForTimeout(800);
 await p.keyboard.press('Space');await p.waitForTimeout(280);
 assert.equal(await p.locator('#hold').getAttribute('aria-pressed'),'false');
 await p.locator("#hold").blur();await p.setViewportSize({width:390,height:844});
 await p.waitForTimeout(700);await snap('introPhone',390);
 await p.locator('#profile').evaluate(e=>e.scrollIntoView({behavior:'instant'}));
 await p.waitForTimeout(1250);await snap('bioPhone',390);
 await p.emulateMedia({reducedMotion:'reduce'});
 await p.setViewportSize({width:1440,height:900});
 async function jump(id){await p.locator(id).evaluate(e=>e.scrollIntoView({behavior:'instant'}))}
 await jump('#work');
 await p.locator('.options button').nth(2).click();await snap('timeline');
 await p.locator('#chronology button').first().click();await snap('architecture-new');
 assert.ok((await p.locator('.proof').innerText()).includes('0.7889'));
 await p.keyboard.press('Escape');await p.locator('.options button').first().click();
 await jump('#profile');await snap('bio');
 await jump('#experience'); await snap('career');
 assert.equal(await p.locator('.career details[open]').count(),2);
 assert.doesNotMatch(await p.locator('body').innerText(),/CGPA|Sairam|education|college/i);
 assert.match(await p.locator('#achievements').innerText(),/ZeAI Soft/);
 await p.locator('.career summary').nth(1).click();
 assert.equal(await p.locator('.career p').nth(1).isVisible(),false);
 await p.locator('.career summary').nth(1).click();
 await jump('#practice');await snap('practice');
 for(const width of [320,390,740,768,1024,1440]){
  await p.setViewportSize({width,height:844});
  await jump('#experience');
  if(width===390){await snap('careerPhone',390);await jump('#practice');await snap('practicePhone',390)}
  console.log(width,await p.evaluate(()=>document.body.scrollWidth));
  assert.equal(await p.evaluate(()=>document.body.scrollWidth),width);
 }
 await p.setViewportSize({width:1200,height:630});await jump('#home');
 await p.addStyleTag({content:`.opening header,.controls,.direct-links,#hold{visibility:hidden} .role{position:absolute;left:50%;translate:-50%;text-align:center;font-size:26px} .baseline{height:145px!important} .opening[data-frame="0"] .identity{translate:0 14svh}`});
 await p.waitForTimeout(250);await p.screenshot({type:'jpeg',quality:90,path:'assets/share.jpg'});
 assert.deepEqual(errors,[]);
 }finally{await b.close()}
})();
