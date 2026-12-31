const {chromium}=require('playwright'),assert=require('node:assert/strict'),sharp=require('sharp');
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
 const p=await b.newPage({viewport:{width:1440,height:900}});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('response',r=>{if(r.status()>=400&&r.status()!==409)errors.push(r.url())});
 p.setDefaultTimeout(8000);
 await p.goto('http://127.0.0.1:5175/');
 await p.evaluate(()=>document.fonts.ready);
 await p.waitForTimeout(1850);
 await p.screenshot({path:'front.png'});
 assert.equal(await p.locator('#motion,#freeze').count(),0);
 await p.emulateMedia({reducedMotion:'reduce'});
 const pan=()=>p.locator('#home').evaluate(el=>el.style.getPropertyValue('--light-x'));
 const still=await pan();await p.waitForTimeout(180);assert.equal(await pan(),still);
 await p.emulateMedia({reducedMotion:'no-preference'});await p.mouse.move(1010,367);await p.waitForTimeout(380);assert.notEqual(await pan(),still);
 for(const name of ['architecture','landscape']){
  await p.click('#next');await p.waitForTimeout(1310);
  await sharp(await p.screenshot()).resize(600).png().toFile(name+'.png');
 }
 await p.keyboard.press('ArrowRight');
 await p.waitForTimeout(1100);
 await p.locator('nav a').first().click();
 await p.waitForTimeout(1650);
 await p.locator('.project').first().hover();
 await p.mouse.move(220,460);
 await p.waitForTimeout(450);
 assert.equal(await p.locator('.project:hover').count(),1);
 await sharp(await p.screenshot()).resize(720).png().toFile('hover.png');
 await p.mouse.click(220,460);
 assert.equal(await p.locator('dialog[open]').count(),1);
 await p.keyboard.press('Escape');
 await p.mouse.move(0,0);
 await p.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
 await p.emulateMedia({reducedMotion:'reduce'});
 await p.waitForTimeout(1100);
 for(const [width,height] of [[320,640],[390,844],[768,1024],[1024,768],[1366,824],[1920,870]]){
  await p.setViewportSize({width,height});await p.waitForTimeout(150);
  console.log(width,await p.evaluate(()=>[document.body.scrollWidth,document.querySelector('h1').offsetWidth]));
  assert.equal(await p.evaluate(()=>document.body.scrollWidth),width);
 }
 await p.setViewportSize({width:1366,height:824});
 await p.locator('nav a').first().click();
 await p.locator('#work .options button').nth(1).click();
 for(const el of await p.locator('.project').all()){
  await el.click();console.log(await p.locator('article .out a').getAttribute('href'));await p.keyboard.press('Escape')
 }
 await p.locator('#work .options button').first().click();
 await p.locator('nav a').nth(1).click();await p.waitForTimeout(600);
 await p.locator('.entries summary').first().click();
 await p.locator('.entries button').first().click();
 assert.equal(await p.locator('.reading h2').innerText(),'REVGUARD');
 await p.keyboard.press('Escape');await p.locator('.entries summary').first().click();
 await p.locator('#copy').click();await p.locator('[data-open]').click();
 assert.ok(await p.locator('#privacy[open]').isVisible());
 await p.keyboard.press('Escape');
 await p.locator('.links a').last().click();await p.waitForTimeout(2700);
 await sharp(await p.screenshot({fullPage:true,timeout:20000})).resize(640).png().toFile('all.png');
 const phone=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
 phone.on('pageerror',e=>errors.push(e.message));
 await phone.goto('http://127.0.0.1:5175/');
 await phone.evaluate(()=>document.fonts.ready);
 await phone.waitForTimeout(1800);
 await phone.screenshot({path:'phone.png'});
 const touch=await phone.context().newCDPSession(phone);
 for(const [from,to,value] of [[300,60,'02'],[60,300,'01']]){
  for(let i=0;i<=5;i++)await touch.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{x:from+(to-from)*i/5,y:400}]});
  await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await phone.waitForTimeout(1100);
  console.log('Swipe',from,to,phone.url(),await phone.evaluate(()=>document.querySelector('#home')?.dataset.frame));
  assert.equal(await phone.locator('#count').textContent({timeout:1600}),value);
 }
 async function gesture(positions){
  for(let i=0;i<9;i++)await touch.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:positions(i)});
  await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await phone.waitForTimeout(420);
 }
 await phone.locator('#work').evaluate(e=>e.scrollIntoView({behavior:'instant'}));
 await phone.waitForTimeout(950);
 await gesture(i=>[{x:320-28*i,y:330}]);
 await phone.waitForTimeout(500);
 assert.equal(await phone.locator('#bookPosition').innerText(),'02 / 04');
 await phone.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
 await gesture(i=>[{x:195,y:400-i*30}]);
 assert.ok(await phone.evaluate(()=>scrollY>0));
 await phone.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
 await gesture(i=>[{x:150-12*i,y:400,id:1},{x:240+12*i,y:400,id:2}]);
 console.log('Zoom scale',await phone.evaluate(()=>visualViewport.scale));
 assert.ok(await phone.evaluate(()=>visualViewport.scale>1));
 assert.equal(await phone.locator('#count').textContent(),'01');
 assert.deepEqual(errors,[]);
 console.log('Passed mouse, keyboard, touch, motion and project checks');
 }finally{await b.close()}
})();
