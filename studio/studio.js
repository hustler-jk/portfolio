(()=>{
const $=selector=>document.querySelector(selector);
const all=selector=>Array.from(document.querySelectorAll(selector));
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const shots=all('.photo'),home=$('#home');
let current=0,busy=false;
function advance(dir){
 if(busy)return;
 const old=shots[current];
 current=(current+dir+shots.length)%shots.length;
 const photo=shots[current];
 const finish=()=>{
  old.classList.remove('current');photo.style.zIndex='';
  busy=false;
 };
 $('#count').textContent='0'+(current+1);
 home.style.setProperty('--length',(current+1)/shots.length);
 home.dataset.frame=current;
 home.dispatchEvent(new Event('framechange'));
 photo.classList.add('current');
 if(reduce.matches||!playing)return finish();
 busy=true;photo.style.zIndex='1';
 const sweep={duration:920,easing:'cubic-bezier(.65,0,.16,1)'};
 // The portrait owns its centering and camera motion throughout the wipe.
 if(old!==shots[0])old.animate([{transform:'none'},{transform:'translateX('+(-dir*6)+'%) scale(1.14)'}],sweep);
 if(photo!==shots[0])photo.querySelector('img').animate([{scale:1.17,translate:(dir*6)+'% 0'},{scale:1,translate:'0 0'}],{duration:1250,easing:'cubic-bezier(.22,.72,.15,1)'});
 $('#count').animate([{opacity:0,translate:'0 8px'},{opacity:1,translate:'0 0'}],{duration:450});
 // Three vertical panels open in sequence from the direction of travel.
 function panels(a,b,c){
  const x=n=>dir>0?100-n:n;
  const stripe=(left,right)=>[left+'% 0',left+'% 100%',right+'% 100%',right+'% 0'];
  return {clipPath:'polygon('+[...stripe(x(0),x(a)),...stripe(x(33),x(33+b)),...stripe(x(66),x(66+c))].join(',')+')'};
 }
 photo.animate([panels(0,0,0),panels(26,12,2),panels(33,30,21),panels(33,33,34)],sweep).finished.then(finish);
}
$('#next').onclick=()=>advance(1);
$('#prev').onclick=()=>advance(-1);
document.addEventListener('keydown',e=>{
 if($('dialog[open]')||scrollY>innerHeight*.65)return;
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();advance(e.key==='ArrowRight'?1:-1)}
});
let start;
home.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
home.addEventListener('touchcancel',()=>{start=null},{passive:true});
home.addEventListener('touchend',e=>{
 if(!start)return;
 const dx=start.clientX-e.changedTouches[0].clientX;
 if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(start.clientY-e.changedTouches[0].clientY)*2)advance(Math.sign(dx));
},{passive:true});
const grain=document.createElement('canvas');
grain.width=grain.height=160;
const ctx=grain.getContext('2d'),data=ctx.createImageData(160,160);
for(let i=0;i<data.data.length;i+=4){
 data.data[i]=data.data[i+1]=data.data[i+2]=Math.random()*255;data.data[i+3]=255;
}
ctx.putImageData(data,0,0);
document.body.style.setProperty('--grain','url('+grain.toDataURL()+')');
// Drift the studio light and a sparse field of dust. Work stops outside the cover.
const dust=$('#dust'),dc=dust.getContext('2d');
const motes=Array.from({length:114},()=>({
 x:Math.random(),y:Math.random(),r:.3+Math.random()*1.1,s:Math.random()*.75+.25,k:Math.random()*Math.PI*2
}));
let clock=0,previous=0,raf=0,visible=true,playing=!reduce.matches;
let goalX=0,goalY=0,x=0,y=0;
function sizeDust(){
 const scale=Math.min(devicePixelRatio,1.6);
 dust.width=Math.round(home.clientWidth*scale);
 dust.height=Math.round(home.clientHeight*scale);
 dc.scale(scale,scale);
}
function cue(){
 if(!raf&&playing&&visible&&!document.hidden&&!$('dialog[open]'))raf=requestAnimationFrame(tick);
}
function tick(time){
 raf=0;
 if(!playing||!visible||document.hidden||$('dialog[open]'))return;
 if(time-previous<32){cue();return}
 const dt=Math.min(.07,(time-previous)/1000);
 previous=time;clock+=dt;
 const ease=1-Math.exp(-dt*3.4);
 x+=(goalX-x)*ease;y+=(goalY-y)*ease;
 const w=home.clientWidth,h=home.clientHeight;
 home.style.setProperty('--pan',(-x*.012*w)+'px');
 if(shots[0].classList.contains('current')){
  const phase=clock*.46;
  shots[0].style.setProperty('--push',(.032*(1-Math.cos(phase))).toFixed(5));
  shots[0].style.setProperty('--drift',(Math.sin(phase)*Math.min(w,h)*.016).toFixed(2)+'px');
  shots[0].style.setProperty('--glint',((clock*.11%1)*155-30).toFixed(2)+'%');
 }
 home.style.setProperty('--light-x',(Math.sin(clock*.42)*.056+x*.097)*w+'px');
 home.style.setProperty('--light-y',(Math.cos(clock*.35)*.035+y*.09)*h+'px');
 dc.clearRect(0,0,w,h);
 dc.fillStyle=current===0?'#ffddbf':'#e3eaf0';
 for(const m of motes){
  const a=(m.x*w+Math.sin(m.k+clock*.29)*m.s*42+x*m.s*28);
  const b=((1+m.y-(clock*.012*m.s)%1)%1)*h+y*12*m.s;
  dc.globalAlpha=(.19+.18*Math.sin(clock*m.s+m.k))*Math.min(1,Math.max(0,Math.min(b,h-b)/65));
  dc.beginPath();dc.arc(a,b,m.r,0,Math.PI*2);dc.fill();
 }
 cue();
}
function setMotion(enabled){
 playing=enabled;
 home.toggleAttribute('data-still',!playing);
 if(playing)cue();
 document.dispatchEvent(new CustomEvent('studio-motion',{detail:enabled}));
}
reduce.addEventListener('change',()=>setMotion(!reduce.matches));
home.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse')return;
 goalX=e.clientX/home.clientWidth*2-1;goalY=e.clientY/home.clientHeight*2-1;
});
home.addEventListener('pointerleave',()=>{goalX=goalY=0});
new ResizeObserver(sizeDust).observe(home);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;cue()}).observe(home);
document.addEventListener('visibilitychange',cue);
all('dialog').forEach(d=>d.addEventListener('close',cue));
sizeDust();setMotion(playing);
const art=['structure','exposure','stair','passage'];
const lettering=['REVGUARD','<i>ai</i>RAG','URL<br><i>Shortener</i>','Humanitarian<br>Data Lab'];
const topics=['Financial systems','Machine learning','Backend systems','Agent evaluation'];
const shelf=$('.projects'),modal=$('#project'),modes=all('#work .options button');
function cover(i){
 return '<span class="volume v'+i+'" aria-hidden="true"><span class="print">'+
 '<img loading="lazy" draggable="false" src="assets/'+art[i]+'.jpg" alt="">'+
 '<span class="mast"><span>JK &nbsp; / &nbsp; '+topics[i]+'</span><span>№ 0'+(i+1)+'</span></span>'+
 '<span class="title">'+lettering[i]+'</span>'+
 '<span class="colophon"><span>'+projects[i].stack.split(' · ').slice(0,2).join(' / ')+'</span><span class="mark"></span></span>'+
 '</span></span>';
}
shelf.innerHTML=projects.map((p,i)=>'<button class="project" aria-label="Read '+p.name+' case study" aria-haspopup="dialog">'+cover(i)+'<span class="caption"><span>'+p.name+'</span><span>'+p.subtitle+'</span><svg><use href="#up"/></svg></span></button>').join('');
const books=all('.project');
let at=0;
function choose(index){
 at=index;
 $('#bookPosition').textContent='0'+(at+1)+' / 04';
 $('#backBook').disabled=!at;
 $('#forwardBook').disabled=at===books.length-1;
}
function center(index){
 const book=books[index];
 shelf.scrollTo({left:book.offsetLeft-(shelf.clientWidth-book.offsetWidth)/2,behavior:playing&&!reduce.matches?'smooth':'instant'});
}
$('#backBook').onclick=()=>center(Math.max(0,at-1));
$('#forwardBook').onclick=()=>center(Math.min(books.length-1,at+1));
choose(0);
shelf.onscroll=()=>{
 const mid=shelf.scrollLeft+shelf.clientWidth/2;
 const distance=b=>Math.abs(b.offsetLeft+b.clientWidth/2-mid);
 choose(books.indexOf(books.reduce((a,b)=>distance(a)<distance(b)?a:b)));
};
function reveal(node,delay=0){
 if(!playing||reduce.matches)return;
 node.animate([{opacity:0,transform:'translateY(35px) scale(.965)'},{opacity:1,transform:'none'}],
 {duration:710,delay,easing:'cubic-bezier(.22,.72,.15,1)',fill:'backwards'});
}
const log=$('.history'),stamp=$('#keepsake');
function showStamp(n){
 const item=historyItems[n];
 if(stamp.dataset.current===String(n))return;
 stamp.dataset.current=n;
 stamp.innerHTML=typeof item[3]==='number'?cover(item[3]):'<span class="initial">'+item[1][0]+'</span>';
 reveal(stamp);
}
historyItems.forEach(([month,name,summary,dest],n)=>{
 const el=document.createElement(typeof dest==='number'?'button':'a');
 if(typeof dest==='number')el.onclick=()=>details(dest);
 else{el.href='https://github.com/hustler-jk/'+dest;el.target='_blank';el.rel='noopener'}
 el.innerHTML='<span>'+month+'</span><span>'+name+'<small>'+summary+'</small></span><svg><use href="#up"/></svg>';
 el.onfocus=el.onpointerenter=()=>showStamp(n);
 $('#chronology').appendChild(el);
});
showStamp(0);
modes.forEach((button,i)=>button.onclick=()=>{
 if(button.getAttribute('aria-pressed')==='true')return;
 log.hidden=i!==2;
 $('#work').classList.toggle('timeline',i===2);
 if(i===2)reveal(log);
 shelf.classList.toggle('list',i===1);
 modes.forEach(b=>b.setAttribute('aria-pressed',b===button));
 books.forEach((b,n)=>reveal(b,65*n));choose(0);shelf.scrollLeft=0;
});
const shelfEntrance=new IntersectionObserver(items=>{
 if(!items[0].isIntersecting)return;
 books.forEach((b,n)=>reveal(b,90*n));shelfEntrance.disconnect();
},{threshold:.1});
shelfEntrance.observe(shelf);
let selected=-1;
function details(i,source){
 selected=i;
 const p=projects[i];
 const pos=source?.getBoundingClientRect();
 modal.dataset.volume=i;
 $('article').innerHTML='<div class="jacket">'+cover(i)+'</div><div class="reading">'+
 '<div class="label">Case study &nbsp; / &nbsp; 0'+(i+1)+'</div><h2>'+p.name+'</h2><div class="tools">'+p.stack+'</div>'+
 '<h3>'+p.question+'</h3><p>'+p.intro+'</p><div class="stage-title label">Architecture</div>'+
 '<div class="flow">'+p.flow.map((x,j)=>'<button aria-pressed="'+(j===0)+'"><span>0'+(j+1)+'</span>'+x+'</button>').join('')+'</div>'+
 '<p class="explanation" aria-live="polite">'+stages[i][0]+'</p><h3>Design decision</h3><p>'+p.choice+'</p><p>'+p.example+'</p>'+
 '<div class="proof"><div class="label">'+evidence[i][0]+'</div><div class="measure">'+evidence[i][1]+'</div><p>'+evidence[i][2]+'</p><a class="line" target="_blank" rel="noopener" href="https://github.com/hustler-jk/'+p.repo+evidence[i][3]+'">See evidence ↗</a></div>'+
 '<div class="out"><a class="line" target="_blank" rel="noopener" href="https://github.com/hustler-jk/'+p.repo+'">GitHub source ↗</a><button class="line">Next project →</button></div></div>';
 const steps=all('.flow button');
 steps.forEach((step,n)=>step.onclick=()=>{
  steps.forEach((b,j)=>b.setAttribute('aria-pressed',n===j));
  $('.explanation').textContent=stages[i][n];
  if(playing&&!reduce.matches)$('.explanation').animate([{opacity:0,translate:'0 7px'},{opacity:1,translate:'none'}],{duration:300});
 });
 $('.reading .out button').onclick=()=>details((i+1)%projects.length);
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;
 modal.querySelector('form button').focus({preventScroll:true});
 const front=$('.jacket .volume');
 if(pos&&playing&&!reduce.matches){
  const dest=front.getBoundingClientRect();
  front.animate([{transform:'translate('+(pos.left-dest.left)+'px,'+(pos.top-dest.top)+'px) scale('+pos.width/dest.width+')'},{transform:'none'}],{duration:720,easing:'cubic-bezier(.19,.8,.16,1)'});
 }else reveal(front);
 const reading=$('.reading');
 if(playing&&!reduce.matches){
  const leaf=front.cloneNode(true);
  leaf.classList.add('turn');
  leaf.style.visibility='hidden';
  $('.jacket').appendChild(leaf);
  const delay=pos?475:0;
  leaf.animate([{visibility:'visible',transform:'rotateY(0deg)',filter:'brightness(1)'},{visibility:'visible',transform:'rotateY(-68deg)',filter:'brightness(.64)',offset:.56},{visibility:'visible',transform:'rotateY(-154deg)',filter:'brightness(.18)',opacity:0}],{duration:730,delay,easing:'cubic-bezier(.42,0,.22,1)',fill:'forwards'}).finished.then(()=>leaf.remove());
  reading.animate([{clipPath:'inset(0 100% 0 0)',opacity:.25},{clipPath:'inset(0)',opacity:1}],{duration:640,delay:delay+50,fill:'backwards',easing:'cubic-bezier(.2,.7,.12,1)'});
 }
}
modal.onkeydown=e=>{
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
  e.preventDefault();
  details((selected+(e.key==='ArrowRight'?1:-1)+projects.length)%projects.length);
 }
};
books.forEach((el,i)=>{
 el.onclick=()=>details(i,shelf.classList.contains('list')?null:el.firstElementChild);
 el.onpointermove=e=>{
  if(!playing||reduce.matches||e.pointerType!=='mouse'||shelf.classList.contains('list'))return;
  const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
  el.style.setProperty('--shine',100*x+'%');
  el.style.setProperty('--yaw',(x-.5)*-14+'deg');
  el.style.setProperty('--pitch',(y-.5)*10+'deg');
 };
});
all('[data-case]').forEach(btn=>btn.onclick=()=>details(Number(btn.dataset.case)));
$('.entries').innerHTML=articles.map(([cat,title,a,b,link])=>'<details><summary><span>'+cat+'</span>'+title+'</summary><div><p>'+a+'</p><p>'+b+'</p><button class="line">'+link+' ↗</button></div></details>').join('');
all('.entries button').forEach((el,i)=>el.onclick=()=>details(articles[i][5]));
all('[data-open]').forEach(el=>el.onclick=()=>$('#'+el.dataset.open).showModal());
all('dialog').forEach(modal=>modal.onclick=e=>{
 const r=modal.getBoundingClientRect();
 if(e.target===modal&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))modal.close();
});
$('#copy').onclick=async()=>{
 try{
  await navigator.clipboard.writeText('jagathks072@gmail.com');
  $('#copy span').textContent='Copied';
 }catch{
  const range=document.createRange();range.selectNodeContents($('#copy').firstChild);
  getSelection().removeAllRanges();getSelection().addRange(range);
  $('#copy span').textContent='Selected';
 }
 setTimeout(()=>$('#copy span').textContent='Copy',2500);
};
window.addEventListener('scroll',()=>{

 if(!playing||reduce.matches)return;
 home.style.setProperty('--progress',Math.min(1,scrollY/innerHeight));
 const bottom=$('footer').getBoundingClientRect().top;
 if(bottom<innerHeight)$('footer').style.setProperty('--drift',Math.min(8,bottom/innerHeight*8)+'%');
},{passive:true});
const observer=new IntersectionObserver(entries=>{
 for(const e of entries)if(e.isIntersecting){
  if(!reduce.matches&&playing){
   const el=e.target;
   el.animate([{opacity:0,translate:'0 32px'},{opacity:1,translate:'0 0'}],{duration:850,easing:'cubic-bezier(.22,.72,.15,1)'});
   const image=el.querySelector('img');
   if(image){
    const opts={duration:1150,easing:'cubic-bezier(.22,.72,.15,1)'};
    image.parentNode.animate([{clipPath:'inset(0 0 70% 0)'},{clipPath:'inset(0)'}],opts);
    image.animate([{scale:1.16},{scale:1}],opts);
   }
  }
  observer.unobserve(e.target);
 }
});
all('.section-heading,.bio,figure,.entries details,footer .email,.archive,.craft-copy').forEach(el=>observer.observe(el));
const contents=$('#chapters');
$('#browse').onclick=()=>contents.showModal();
all('#chapters a').forEach(a=>a.onclick=()=>contents.close());
// Only animate the visible sculpture when motion is enabled.
const reduced=reduce;
const tau=Math.PI*2,{cos,sin}=Math;
function stage(canvas,paint){
 const c=canvas.getContext('2d',{alpha:false});
 let active=false,running=!reduced.matches,t=0,raf=0,last=0,dirty=true;
 function refresh(){
  if(!document.hidden&&!$('dialog[open]')&&!raf&&((active&&running)||dirty))
    raf=requestAnimationFrame(draw);
 }
 function draw(now){
  raf=0;
  if((!active&&!dirty)||document.hidden||$('dialog[open]')){last=0;return}
  if(dirty||!last||now-last>=32){
   if(running&&last)t+=Math.min(.08,(now-last)/1000);
   last=now;dirty=false;
   paint(c,canvas.width,canvas.height,t);
  }
  refresh();
 }
 function play(on){
  running=on;last=0;refresh();
 }
 document.addEventListener('studio-motion',e=>play(e.detail));
 new ResizeObserver(()=>{
  const r=canvas.getBoundingClientRect();
  const scale=Math.min(1.7,devicePixelRatio,1520/Math.max(1,r.width));
  canvas.width=Math.max(1,Math.round(r.width*scale));
  canvas.height=Math.max(1,Math.round(r.height*scale));
  dirty=true;refresh();
 }).observe(canvas);
 new IntersectionObserver(([item])=>{active=item.isIntersecting;last=0;refresh()}).observe(canvas);
 document.addEventListener('visibilitychange',refresh);
 all('dialog').forEach(el=>el.addEventListener('close',refresh));
 play(running);
 return time=>{t=time;dirty=true;last=0;refresh()};
}

// Draw cross sections normal to a parametric curve, projected around the y axis.
let shape=0;
function drawForm(c,w,h,t){
 const size=Math.min(w,h),spin=t*.19+.35;
 c.fillStyle='#111111';c.fillRect(0,0,w,h);
 const points=[];
 function orbit(a){
  let x,y,z;
  if(shape===0){
   const radius=.56+.23*cos(3*a);
   x=radius*cos(2*a);y=radius*sin(2*a);z=.34*sin(3*a);
  }else if(shape===1){
   x=.64*cos(a);y=.64*sin(a);z=.36*sin(4*a);
  }else{
   x=.65*cos(a);y=.59*sin(2*a);z=.48*sin(a);
  }
  const u=x*cos(spin)-z*sin(spin),v=x*sin(spin)+z*cos(spin);
  return [u,y*.91-v*.415,y*.415+v*.91];
 }
 for(let j=0;j<162;j++){
  const a=tau*j/162,p=orbit(a),q=orbit(a+.001);
  const dx=q[0]-p[0],dy=q[1]-p[1],dz=q[2]-p[2];
  const radius=size*.46*(.21+.055*sin(5*a-t*.72));
  points.push([p[2],w/2+p[0]*size*.46,h/2+p[1]*size*.46,
    radius,radius*Math.abs(dz)/Math.hypot(dx,dy,dz),Math.atan2(dy,dx)+Math.PI/2,j]);
 }
 c.lineWidth=Math.max(.85,size*.00145);
 for(const [z,x,y,r,b,angle,i] of points.sort((a,b)=>a[0]-b[0])){
  c.beginPath();c.ellipse(x,y,r,b,angle,0,tau);
  c.fillStyle='rgba(17,17,17,.13)';c.fill();
  c.strokeStyle=(i+Math.floor(t*9))%162<10?'#ff6745':'rgba(247,233,208,'+(.63+z*.4)+')';
  c.stroke();
 }
}
const resetForm=stage($('#sculpture'),drawForm);
const choices=all('.specialties [aria-controls]');
choices.forEach((el,i)=>el.onclick=()=>{
 if(shape===i&&el.getAttribute('aria-expanded')==='true'){
  el.setAttribute('aria-expanded',false);
  document.getElementById(el.getAttribute('aria-controls')).hidden=true;
  return;
 }
 shape=i;
 choices.forEach((button,j)=>{
  button.setAttribute('aria-expanded',j===i);
  document.getElementById(button.getAttribute('aria-controls')).hidden=j!==i;
 });
 $('#fig').textContent='0'+(i+1);
 $('#formName').textContent=['Flow','Orbit','Inference'][i];
 resetForm(0);
});

})();

// Recycle each post outside the masked area, keeping its caption in sync.
;(()=>{
 const orbit=document.querySelector('.award-orbit');
 const cards=[...orbit.children], count=cards.length;
 const [prev,next]=document.querySelectorAll('.awards-controls button');
 const page=document.querySelector('.award-page');
 const caption=document.querySelector('.award-caption');
 cards[0].dataset.caption=caption.textContent;
 const status=document.querySelector('.award-announcement');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const number=i=>String(i+1).padStart(2,'0');
 cards.forEach((card,i)=>{
  const shapes=Array.from({length:32},(_,j)=>{
   const t=j/31,angle=t*(110+i*13),x=48*Math.sin(t*Math.PI*2+i),y=24*Math.cos(t*Math.PI*2);
   const transform='translate('+x+' '+y+') rotate('+angle+')';
   return i%2 ? '<rect x="-52" y="-47" width="104" height="94" rx="'+(i*2)+'" transform="'+transform+'"/>' :
   '<ellipse rx="64" ry="'+(23+i*2)+'" transform="'+transform+'"/>';
  });
  card.insertAdjacentHTML('afterbegin','<div class="post-byline" aria-hidden="true"><b>JK</b>Competition results<span>/ '+number(i)+'</span></div>');
  card.insertAdjacentHTML('beforeend','<svg aria-hidden="true" viewBox="-120 -95 240 190">'+shapes.join('')+'</svg>');
 });
 orbit.classList.add('ready');
 const source=document.querySelector('.award-source');
 let pos=0,goal=0,pitch=0,drag=null,frame=0,last=0,index=-1;
 function draw(){
  cards.forEach((card,i)=>{
   const d=i-pos-count*Math.round((i-pos)/count);
   const tilt=reduced.matches?0:Math.max(-1,Math.min(1,d))*-15;
   card.style.transform='translate3d('+pitch*d+'px,0,0) perspective(1100px) rotateY('+tilt+'deg) scale('+(1-Math.min(1,Math.abs(d))*.055)+')';
  });
  const current=((Math.round(pos)%count)+count)%count;
  if(index===current)return;
  const direction=Math.sign(pos-index-count*Math.round((pos-index)/count));
  const entering=index!==-1;
  index=current;
  const card=cards[index];
  const query=card.dataset.query||card.querySelector('h3').textContent+' Jagath';
  source.href=card.dataset.post||'https://www.linkedin.com/search/results/content/?keywords='+encodeURIComponent(query);
  source.querySelector('span').textContent=card.dataset.post?'View LinkedIn post':'Search LinkedIn posts';
  page.textContent=number(index)+' / '+count;
  caption.textContent=card.dataset.caption;
  if(entering&&!reduced.matches){
   card.querySelector('svg').animate([{rotate:(-direction*28)+'deg',scale:.8},{rotate:'0deg',scale:1}],{duration:760,easing:'cubic-bezier(.22,.72,.15,1)'});
   card.querySelector('em').animate([{opacity:0,translate:'0 10px'},{opacity:1,translate:'0 0'}],{duration:430,easing:'ease-out'});
  }
  if(!reduced.matches&&!drag)caption.animate([{opacity:0,transform:'translateX(8px)'},{opacity:1,transform:'none'}],{duration:300,easing:'ease-out'});
 }
 function step(now){
  const dt=Math.min(60,now-last);last=now;
  pos+=(goal-pos)*(1-Math.exp(-dt/82));
  if(Math.abs(goal-pos)<.001||reduced.matches)pos=goal;
  draw();
  frame=pos===goal?0:requestAnimationFrame(step);
 }
 function select(n){
  goal=n;
  if(!frame)step(performance.now());
  const card=cards[((n%count)+count)%count];
  status.textContent=card.querySelector('em').textContent+'. '+card.dataset.caption;
 }
 prev.onclick=()=>select(goal-1);
 next.onclick=()=>select(goal+1);
 orbit.parentElement.addEventListener('keydown',e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
   e.preventDefault();e.stopPropagation();
   select(goal+(e.key==='ArrowRight'?1:-1));
  }
 });
 orbit.onpointerdown=e=>{
  if(e.button!==0||!e.isPrimary||drag)return;
  cancelAnimationFrame(frame);frame=0;
  drag={id:e.pointerId,x:e.clientX,start:pos};
  orbit.setPointerCapture(e.pointerId);
 };
 orbit.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return;
  pos=drag.start+(drag.x-e.clientX)/pitch;
  draw();
 };
 orbit.onpointercancel=()=>{
  drag=null;select(Math.round(pos));
 };
 orbit.onlostpointercapture=e=>{
  if(drag?.id!==e.pointerId)return;
  const offset=pos-drag.start;
  const moved=Math.abs(offset*pitch)>Math.min(44,pitch*.14);
  const target=Math.round(drag.start)+(moved?Math.sign(offset)*Math.max(1,Math.round(Math.abs(offset))):0);
  drag=null;select(target);
 };
 const resize=()=>{pitch=cards[0].offsetWidth+16;draw()};
 resize();
 new ResizeObserver(resize).observe(cards[0]);
})();document.getElementById('copyright-year').textContent = new Date().getFullYear();
