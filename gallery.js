'use strict';
// Shared photo viewer. Source sheets and detail workers load only after an explicit interaction.
const Lens=(()=>{
 const paths={
  expand:'M8 4H4v4m12-4h4v4M4 16v4h4m8 0h4v-4',
  close:'M5 5l14 14M19 5 5 19',plus:'M5 12h14M12 5v14',minus:'M5 12h14',
  prev:'m15 5-7 7 7 7',next:'m9 5 7 7-7 7',
  glass:'M16 16l5 5M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M7.5 10.5h6m-3-3v6'
 };
 const icon=key=>`<svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true"><path d="${paths[key]}"/></svg>`;
 const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
 function trigger(attr,id,label,mode='lens-launch'){
  return `<button type="button" class="${mode}" ${attr}="${esc(id)}" aria-label="${esc(label)}" title="${esc(label)}">${icon('expand')}</button>`
 }
 const hint=()=>`<span class="lens-hint">${icon('glass')}</span>`;
 function room(id,title,caption){
  const preview='assets/'+id+'.webp',multi=/^rooms[ABC][0-3]$/.test(id),n=Number(id.slice(-1));
  const source='assets/source/'+(multi?id.slice(0,-1):id)+'.png';
  const crop=multi?[(3+n%2*768)/1536,(3+Math.floor(n/2)*512)/1024,762/1536,506/1024]:null;
  return {title,caption,preview,source,crop,roomId:id}
 }
 function load(src){
  return new Promise((resolve,reject)=>{
   const im=new Image();im.decoding='async';im.onload=()=>resolve(im);im.onerror=reject;im.src=src
  })
 }
 // The press response also runs in mobile WebViews that suppress CSS hover/active.
 document.addEventListener('pointerdown',ev=>{
  if(ev.pointerType==='mouse'||!ev.isPrimary||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const target=ev.target.closest('.product-link,.pickrow,.card,.tile5,.lens-detail,.part,.material-link,.rooms a');
  const shot=target?.querySelector('.grain,.picture,.swatch5,img');
  if(shot?.animate)shot.animate([{transform:'scale(1)'},{transform:'scale(1.09)',offset:.4},{transform:'scale(1)'}],{duration:310,easing:'ease-out'})
 },{passive:true});
 document.addEventListener('click',ev=>{
  if(ev.target.matches('.scene-pic,.scene,.hero .room'))ev.target.closest('.scene,.hero .room')?.querySelector('.lens-scene')?.click()
 });
 function original(el,slide){
  if(!el||slide.source===slide.preview)return;
  load(slide.source).then(im=>{
   if(!el.isConnected)return;
   if(el.tagName==='IMG')el.src=im.src;
   else el.style.backgroundImage='url("'+slide.source+'")'
  }).catch(()=>{})
 }
 function sample(image,area){
  const [x,y,w,h]=(area||[0,0,1,1]).map((n,i)=>Math.round(n*(i%2?image.naturalHeight:image.naturalWidth)));
  const layer=document.createElement('canvas');layer.width=w;layer.height=h;
  layer.getContext('2d').drawImage(image,x,y,w,h,0,0,w,h);
  return layer
 }
 const button=(act,name)=>`<button type="button" data-lens="${act}" title="${name}" aria-label="${name}">${icon(act)}</button>`;
 function open(slides,at=0){
  if(!slides[at]||document.querySelector('.loupe[open]'))return;
  const modal=document.createElement('dialog'),origin=document.activeElement;
  modal.className='loupe';modal.setAttribute('aria-labelledby','lens-title');
  modal.innerHTML=`<div class="loupe-bar"><div class="loupe-label"><img src="assets/mark.svg?v=13" alt="">ForgeLane</div>
   <div class="loupe-opts"><button type="button" data-lens="hd" hidden></button>${button('close','Close · 关闭')}</div></div>
   <div class="loupe-field"><div class="loupe-frame"></div><div class="loupe-wait" role="status">Loading…</div></div>
   <div class="loupe-panel">
    <div class="loupe-copy" aria-live="polite"><h2 id="lens-title"></h2><p></p></div>
    <div class="loupe-controls"><div class="loupe-step" ${slides.length===1?'hidden':''}>${button('prev','Previous · 上一张')}<span></span>${button('next','Next · 下一张')}</div>
     <div class="loupe-zoom">${button('minus','Zoom out · 缩小')}<button type="button" data-lens="reset" aria-label="Reset zoom · 复位"></button>${button('plus','Zoom in · 放大')}</div></div>
   </div>`;
  document.body.append(modal);
  const get=s=>modal.querySelector(s),field=get('.loupe-field'),frame=get('.loupe-frame'),status=get('.loupe-wait'),hd=get('[data-lens=hd]');
  const clamp=(n,a,b)=>Math.min(b,Math.max(a,n)),pointers=new Map(),cache=new Map();
  let seq=0,worker,timeout,native,enhanced,zoom=1,x=0,y=0,w=1,h=1,gesture,lastTap=-Infinity;
  function paint(animate=false){
   const dx=Math.max(0,(w*zoom-field.clientWidth)/2),dy=Math.max(0,(h*zoom-field.clientHeight)/2);
   x=clamp(x,-dx,dx);y=clamp(y,-dy,dy);
   frame.classList.toggle('ease',animate);
   frame.style.transform=`translate3d(${x}px,${y}px,0) scale(${zoom})`;
   field.classList.toggle('magnified',zoom>1);
   get('[data-lens=reset]').textContent=Math.round(100*zoom)+'%';
   get('[data-lens=plus]').disabled=zoom>=4;
   get('[data-lens=minus]').disabled=zoom<=1
  }
  function fit(){
   const image=frame.firstChild;if(!image)return;
   const iw=image.naturalWidth||image.width,ih=image.naturalHeight||image.height;
   const scale=Math.min((field.clientWidth-18)/iw,(field.clientHeight-12)/ih,(slides[at].render?790:slides[at].enhance?596:1480)/iw);
   w=Math.round(iw*scale);h=Math.round(ih*scale);
   frame.style.width=w+'px';frame.style.height=h+'px';paint()
  }
  function center(){const r=field.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}}
  function setZoom(value,pt=center(),animate=true){
   const c=center(),k=clamp(value,1,4);
   x=(x-pt.x+c.x)*k/zoom+pt.x-c.x;
   y=(y-pt.y+c.y)*k/zoom+pt.y-c.y;
   zoom=k;paint(animate)
  }
  function stop(){
   clearTimeout(timeout);worker?.terminate();worker=null;
   if(!enhanced)hd.hidden=true
  }
  function showHD(use){
   hd.hidden=false;hd.disabled=false;hd.setAttribute('aria-pressed',String(use));
   hd.textContent=use?'HD · 增强':'原图 · Original';
   hd.title=use?'Show original · 查看原图':'Show enhanced preview · 查看增强效果';
   frame.replaceChildren(use?enhanced:native);fit()
  }
  function enhance(key){
   const prior=window.Clarity?.get(key)||cache.get(key);
   if(prior){enhanced=prior;showHD(true);return}
   if(!window.Worker||!location.protocol.startsWith('http')||navigator.connection?.saveData)return;
   try{
    const {width:w,height:h}=native;
    const rgba=native.getContext('2d').getImageData(0,0,w,h).data.buffer;
    hd.hidden=false;hd.textContent='HD …';hd.disabled=true;
    worker=new Worker('engine/detail/view.js?v=9');
    timeout=setTimeout(stop,40000);
    const active=worker;
    worker.onerror=()=>{if(active===worker)stop()};
    worker.onmessage=({data})=>{
     if(active!==worker)return;
     if(data.problem){stop();return}
     enhanced=document.createElement('canvas');enhanced.width=data.w;enhanced.height=data.h;
     enhanced.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(data.rgba),data.w,data.h),0,0);
     stop();cache.set(key,enhanced);window.Clarity?.keep(key,enhanced);
     if(cache.size>3)cache.delete(cache.keys().next().value);
     showHD(true)
    };
    worker.postMessage({rgba,w,h},[rgba])
   }catch{stop()}
  }
  async function display(next){
   stop();const ticket=++seq;at=(next+slides.length)%slides.length;
   const s=slides[at];native=enhanced=null;hd.hidden=true;
   modal.classList.toggle('render-view',!!s.render);
   get('.loupe-label').dataset.quality='';
   pointers.clear();gesture=null;lastTap=-Infinity;zoom=1;x=y=0;
   frame.replaceChildren();paint();status.hidden=false;status.textContent='Loading…';
   get('#lens-title').textContent=s.title;get('.loupe-copy p').textContent=s.caption;
   get('.loupe-step span').textContent=(at+1)+' / '+slides.length;
   let loaded=false;
   const preview=async()=>{
    try{
     const im=await load(s.preview);
     if(ticket!==seq||loaded)return;
     frame.replaceChildren(sample(im,s.area));status.hidden=true;fit()
    }catch{if(ticket===seq&&!loaded)status.textContent='Image unavailable · 图片未加载'}
   };
   if(s.source!==s.preview)preview();
   try{
    const im=await load(s.source);if(ticket!==seq)return;
    if(s.render){im.alt=s.title;im.draggable=false}
    native=s.render?im:sample(im,s.crop||s.area);loaded=true;
    frame.replaceChildren(native);status.hidden=true;fit();
    if(s.render)get('.loupe-label').dataset.quality=im.naturalWidth+' × '+im.naturalHeight;
    if(s.enhance||s.crop)enhance(s.source+'|'+(s.area||s.crop))
   }catch{if(ticket===seq){if(s.source===s.preview)status.textContent='Image unavailable · 图片未加载';else if(s.render)get('.loupe-label').dataset.quality='520 px'}}
  }
  const actions={
   close:()=>modal.close(),next:()=>display(at+1),prev:()=>display(at-1),
   plus:()=>setZoom(zoom+.5),minus:()=>setZoom(zoom-.5),reset:()=>setZoom(1),
   hd:()=>showHD(hd.getAttribute('aria-pressed')!=='true')
  };
  modal.addEventListener('click',ev=>{
   const b=ev.target.closest('[data-lens]');if(b)actions[b.dataset.lens]()
  });
  modal.addEventListener('keydown',ev=>{
   const name={ArrowLeft:'prev',ArrowRight:'next','+':'plus','=':'plus','-':'minus','0':'reset'}[ev.key];
   if(name&&!ev.metaKey&&!ev.ctrlKey){ev.preventDefault();actions[name]()}
  });
  function state(){
   const [a,b]=pointers.values();
   return b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}:a
  }
  function begin(moved=false){gesture={...state(),x0:x,y0:y,k:zoom,moved,pinch:moved}}
  field.addEventListener('pointerdown',ev=>{
   if(ev.button!==0||pointers.size>=2)return;
   field.setPointerCapture(ev.pointerId);pointers.set(ev.pointerId,{x:ev.clientX,y:ev.clientY});begin(pointers.size>1)
  });
  field.addEventListener('pointermove',ev=>{
   if(!pointers.has(ev.pointerId))return;
   pointers.set(ev.pointerId,{x:ev.clientX,y:ev.clientY});
   const a=gesture,b=state();
   if(Math.hypot(a.x-b.x,a.y-b.y)>5)a.moved=true;
   if(b.d){
    const c=center();zoom=clamp(a.k*b.d/a.d,1,4);
    x=b.x-c.x-(a.x-c.x-a.x0)*zoom/a.k;
    y=b.y-c.y-(a.y-c.y-a.y0)*zoom/a.k
   }else{x=a.x0+b.x-a.x;y=a.y0+b.y-a.y}
   paint()
  });
  function end(ev){
   if(!pointers.delete(ev.pointerId))return;
   if(pointers.size){begin(true);return}
   if(ev.type!=='pointerup')return;
   const dx=ev.clientX-gesture.x,dy=ev.clientY-gesture.y;
   if(zoom===1&&!gesture.d&&!gesture.pinch&&Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.5&&slides.length>1){
    display(at+(dx<0?1:-1));return
   }
   if(!gesture.moved&&Math.hypot(dx,dy)<8&&performance.now()-lastTap>230){
    lastTap=performance.now();
    if(zoom===1&&!frame.contains(document.elementFromPoint(ev.clientX,ev.clientY))){modal.close();return}
    setZoom(zoom>1?1:2,{x:ev.clientX,y:ev.clientY})
   }
  }
  for(const key of ['pointercancel','pointerup','lostpointercapture'])field.addEventListener(key,end);
  field.addEventListener('wheel',ev=>{
   ev.preventDefault();setZoom(zoom*Math.exp(-ev.deltaY*.002),{x:ev.clientX,y:ev.clientY},false)
  },{passive:false});
  const resize=new ResizeObserver(fit);resize.observe(field);
  modal.addEventListener('close',()=>{
   seq++;stop();resize.disconnect();modal.remove();cache.clear();
   if(origin?.isConnected)origin.focus({preventScroll:true})
  },{once:true});
  modal.showModal();get('[data-lens=close]').focus({preventScroll:true});display(at)
 }
 return {trigger,hint,room,original,open,load,sample}
})();
