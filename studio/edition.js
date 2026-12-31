(()=>{
const $=s=>document.querySelector(s);
const clock=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
function localTime(){$('#localtime').textContent=clock.format(new Date())+' IST'}
localTime();setInterval(localTime,15000);
const home=$('#home'),hold=$('#hold'),pic=$('.photo img'),canvas=$('#particles');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let running=!reduced.matches;
document.querySelectorAll('.direct-links a,.contact').forEach(link=>{
 link.addEventListener('pointermove',e=>{
  if(!running||e.pointerType!=='mouse'||reduced.matches)return;
  const r=link.getBoundingClientRect();
  link.style.translate=(e.clientX-r.left-r.width/2)*.13+'px '+(e.clientY-r.top-r.height/2)*.19+'px';
 });
 link.onpointerleave=link.onblur=()=>link.style.translate='';
});
const c=canvas.getContext('2d');
let dots=[],width,height,bloom=0,target=0,frame=0,last=0,start=0,first=true,available=false;
let timer,origin=null,spin=0;
function sample(){
 width=home.clientWidth;height=home.clientHeight;
 const dpr=Math.min(devicePixelRatio,1.5);
 canvas.width=width*dpr;canvas.height=height*dpr;c.scale(dpr,dpr);
 const w=pic.offsetWidth,h=pic.offsetHeight;
 const cx=pic.offsetLeft;
 const grid=document.createElement('canvas');
 const columns=grid.width=Math.max(120,Math.min(420,Math.round(width/3.6)));
 const rows=grid.height=Math.min(340,Math.round(columns*height/width));
 const g=grid.getContext('2d');
 g.scale(columns/width,rows/height);
 g.fillStyle='#fff';
 g.fillRect(0,0,width,height);
 g.drawImage(pic,cx-w/2,pic.offsetTop,w,h);
 dots=[];
 let pixels;
 try{pixels=g.getImageData(0,0,columns,rows).data}catch{available=false;hold.hidden=true;return}
 for(let j=0;j<rows;j++){
  const ink=i=>1-pixels[4*(j*columns+i)]/255;
  let left=0,right=columns-1;
  while(left<right&&ink(left)<.55)left++;
  while(right>left&&ink(right)<.55)right--;
  for(let i=left;i<=right;i++){
   const a=ink(i);if(a<.38)continue;
   const z=Math.sqrt((i-left)*(right-i))*width/columns;
   const x=width*(i+.5)/columns,y=height*(j+.5)/rows;
   const seed=Math.random();
   dots.push({x,y,z,seed,r:(.45+seed*.8)*Math.min(1.4,width/710+.42),light:a*(.55+seed*.42)*Math.min(1,(1-y/height)*4)});
  }
 }
 available=dots.length>0;
 hold.hidden=!available||home.dataset.frame!=='0'||reduced.matches;
 if(first&&available&&performance.now()<2200&&running&&!reduced.matches&&home.dataset.frame==='0'){
  first=false;start=performance.now();cue();
 }
}
function cue(){if(!frame)frame=requestAnimationFrame(paint)}
function paint(now){
 frame=0;
 const dt=Math.min(.058,(now-last)/1000);last=now;
 const intro=start?Math.max(0,1-(now-start)/1530):0;
 if(!intro)start=0;
 bloom+=(target-bloom)*(1-Math.exp(-dt*7));
 if(Math.abs(target-bloom)<.004)bloom=target;
 c.clearRect(0,0,width,height);
 if(!bloom&&!intro)return;
 const t=now/1000;
 const turn=(.4*Math.sin(t*.84)+spin)*bloom;
 const co=Math.cos(turn),si=Math.sin(turn);
 const scale=Math.min(width,height);
 if(bloom){
  c.fillStyle='rgba(12,12,13,'+(.98*bloom)+')';c.fillRect(0,0,width,height);
 }
 c.fillStyle=bloom?'#fff6ec':'#25140e';
 const spread=intro*intro*scale;
 for(const pt of dots){
  const {x,y,z,seed,r,light}=pt;
  const wave=Math.sin(y*.025-t*1.6+z*.012);
  const dx=x-width*.46;
  const px=width*.46+dx*co-(z-scale*.115)*si+wave*bloom*6+spread*(seed-.34);
  const py=y+spread*Math.cos(x*.052+seed*6)*.42+bloom*(Math.sin(x*.013+t)*4+z*.022*wave);
  const exposure=bloom?bloom*(.73+.27*Math.cos(z*.095+t-y*.04)):Math.min(1,intro*3);
  c.globalAlpha=light*exposure;
  c.fillRect(px,py,r*1.55,r*1.55);
 }
 c.globalAlpha=1;
 cue();
}
function inspect(on){
 target=on&&available&&home.dataset.frame==='0'&&!reduced.matches?1:0;
 start=0;
 home.classList.toggle('inspect',!!target);
 hold.setAttribute('aria-pressed',String(!!target));
 hold.querySelector('span').textContent=target?'Release':'Hold to reveal';
 cue();
}
function reset(){
 clearTimeout(timer);origin=null;inspect(false);
}
home.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0||!available||home.dataset.frame!=='0'||reduced.matches)return;
 const direct=hold.contains(e.target);
 if(!direct&&e.target.closest('a,button,header,.controls'))return;
 if(!running&&!direct)return;
 origin=[e.clientX,e.clientY];
 if(direct)inspect(true);else timer=setTimeout(()=>inspect(true),310);
});
home.addEventListener('pointermove',e=>{
 spin=(e.clientX/width-.5)*.7;
 if(origin&&!target&&Math.hypot(e.clientX-origin[0],e.clientY-origin[1])>10)reset();
});
for(const type of ['pointerup','pointercancel','blur'])window.addEventListener(type,()=>{if(origin)reset()});
hold.addEventListener('click',e=>{if(e.detail===0)inspect(!target)});
hold.addEventListener('keydown',e=>{if(e.code==='Space'){e.preventDefault();inspect(true)}});
hold.addEventListener('keyup',e=>{if(e.code==='Space'){e.preventDefault();reset()}});
hold.addEventListener('blur',reset);
document.addEventListener('keydown',e=>{if(e.key==='Escape')reset()});
home.addEventListener('contextmenu',e=>{if(target||hold.contains(e.target))e.preventDefault()});
home.addEventListener('framechange',()=>{
 reset();hold.hidden=home.dataset.frame!=='0'||!available||reduced.matches;
});
document.addEventListener('studio-motion',e=>{
 running=e.detail;reset();hold.hidden=home.dataset.frame!=='0'||!available||reduced.matches;
});
// Sample the edge once. The light and portrait share one camera transform.
function outline(){
 const grid=document.createElement('canvas');
 const n=grid.width=grid.height=Math.min(pic.naturalWidth,960);
 const g=grid.getContext('2d');
 g.drawImage(pic,0,0,n,n);
 const image=g.getImageData(0,0,n,n),pixels=image.data;
 for(let y=1;y<n-1;y++){
  for(let x=1;x<n-1;x++){
   const k=(y*n+x)*4;
   const dx=pixels[k+4]-pixels[k-4],dy=pixels[k+4*n]-pixels[k-4*n];
   pixels[k+3]=Math.min(255,Math.hypot(dx,dy))*Math.max(0,1-y/n);
  }
 }
 g.clearRect(0,0,n,n);
 g.putImageData(image,0,0,1,1,n-2,n-2);
 const rim=document.createElement('div');
 rim.className='rim';
 rim.style.maskImage='url('+grid.toDataURL()+')';
 pic.after(rim);
}
pic.decode().then(()=>{
 new ResizeObserver(sample).observe(home);
 outline();
}).catch(()=>{});
})();
