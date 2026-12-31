const {chromium}=require('playwright'),assert=require('node:assert/strict'),sharp=require('sharp');
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
 const p=await b.newPage({reducedMotion:'reduce'});
 await p.goto('http://127.0.0.1:5175/');
 await p.evaluate(()=>document.fonts.ready);
 for(const [width,height] of [[320,568],[360,800],[390,844],[740,810],[768,1024],[844,390],[1024,768],[1366,768],[1440,900],[1920,870]]){
  await p.setViewportSize({width,height});
  await p.waitForTimeout(100);
  const links=p.locator('#home .direct-links a');
  assert.deepEqual(await links.evaluateAll(els=>els.map(el=>el.href)),['https://www.linkedin.com/in/jagathkrishnan/','https://github.com/hustler-jk','mailto:jagathks072@gmail.com']);
  const data=await links.evaluateAll(els=>els.map(el=>{
    const r=el.getBoundingClientRect();
    return [r.x>=0&&r.right<=innerWidth&&r.top>0&&r.bottom<=innerHeight,r.height>=44,el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))];
  }));
  assert.ok(data.flat().every(Boolean),String(width));console.log(width,'passed');
  if([390,1440,320,844].includes(width)) await sharp(await p.screenshot()).resize(Math.min(950,width)).png().toFile('contact-'+width+'.png');
 }
 }finally{await b.close()}
})();
