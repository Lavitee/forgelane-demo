'use strict';
// Keep the original CSS/image visible while the lossless source loads. Limit
// background work to the current viewport, one job at a time. Nothing is uploaded.
window.Clarity=(()=>{
 const cache=new Map(),visible=new Set(),selector='.product .grain,.lens-detail .grain,.vendor-product .grain,.fitpic .grain,.scene-pic,.hero .room,img[data-room-art]';
 let bytes=0,idle,soon,worker,working=false,failed=false,observer;
 const cap=24*1024*1024;
 function get(key){return cache.get(key)}
 function keep(key,canvas){
  if(cache.has(key))return;
  bytes+=canvas.width*canvas.height*4;cache.set(key,canvas);
  while(bytes>cap&&cache.size>1){
   const [k,v]=cache.entries().next().value;bytes-=v.width*v.height*4;cache.delete(k)
  }
 }
 if(!window.IntersectionObserver||navigator.connection?.saveData)return {get,keep};
 function slide(el){
  if(el.dataset.art)return productSlide(FL.product(el.dataset.art));
  const room=el.dataset.roomArt||el.querySelector('[data-room]')?.dataset.room||
   Array.from(el.closest('.scene')?.classList||[]).find(t=>t.startsWith('sc-'))?.slice(3);
  if(room&&/^(kitchen|bath|study|rooms[ABC][0-3])$/.test(room))return Lens.room(room,'','')
 }
 function finish(){clearTimeout(idle);worker?.terminate();worker=null}
 function render(from){
  return new Promise((resolve,reject)=>{
   clearTimeout(idle);worker??=new Worker('engine/detail/view.js?v=9');
   const w=from.width,h=from.height,rgba=from.getContext('2d').getImageData(0,0,w,h).data.buffer;
   const timer=setTimeout(()=>{finish();reject()},35000);
   worker.onerror=()=>{clearTimeout(timer);finish();reject()};
   worker.onmessage=({data})=>{
    clearTimeout(timer);idle=setTimeout(finish,9000);
    if(data.problem){reject();return}
    const c=document.createElement('canvas');c.width=data.w;c.height=data.h;
    c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(data.rgba),data.w,data.h),0,0);
    resolve(c)
   };
   worker.postMessage({w,h,rgba},[rgba])
  })
 }
 function remove(el){
  delete el.dataset.ready;
  const wrap=el.tagName==='IMG'?el.parentElement:el;
  wrap?.querySelector(':scope > .clarity-layer')?.remove()
 }
 function display(el,src,level){
  if(!el.isConnected||!visible.has(el))return;
  const parent=el.tagName==='IMG'?el.parentElement:el;
  if(!parent)return;
  const c=document.createElement('canvas');c.width=src.width;c.height=src.height;
  c.className='clarity-layer';c.setAttribute('aria-hidden','true');
  c.getContext('2d').drawImage(src,0,0);
  const old=parent.querySelector(':scope > .clarity-layer');
  if(old)old.replaceWith(c);else parent.append(c);
  el.dataset.ready=level
 }
 function eligible(el){
  if(!el.isConnected||!visible.has(el)||document.hidden||document.querySelector('.loupe[open]'))return false;
  return !document.querySelector('dialog[open]')||!!el.closest('dialog[open]')
 }
 async function refine(el){
  const s=slide(el);if(!s){el.dataset.ready='default';return}
  const key=s.source+'|'+(s.area||s.crop);
  const prior=get(key);
  if(prior){display(el,prior,'hd');return}
  const im=await Lens.load(s.source);if(!eligible(el))return;
  const raw=Lens.sample(im,s.area||s.crop);
  display(el,raw,'source');
  if(!(s.enhance||s.crop)||failed||!window.Worker||location.protocol==='file:')return;
  // Image sheets are shared by many products. Upscale the visible crop only.
  const hd=await render(raw).catch(()=>{failed=true});
  if(hd){keep(key,hd);display(el,hd,'hd')}
 }
 const priority=el=>el.closest('.lens-detail')?0:el.closest('.scene,.hero')?1:2;
 async function tick(){
  if(working||document.hidden)return;
  const next=Array.from(visible).filter(el=>!el.dataset.ready&&eligible(el)).sort((a,b)=>priority(a)-priority(b))[0];
  if(!next)return;
  working=true;
  try{await refine(next)}catch{next.dataset.ready='default'}finally{working=false;wake(120)}
 }
 function wake(ms=370){clearTimeout(soon);soon=setTimeout(tick,ms)}
 const io=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
   if(isIntersecting&&target.isConnected)visible.add(target);
   else{visible.delete(target);remove(target)}
  }
  wake()
 },{threshold:0});
 function watch(root,added){
  if(root.nodeType!==1||root.tagName==='CANVAS')return;
  const register=el=>{if(added)io.observe(el);else{io.unobserve(el);visible.delete(el)}};
  if(root.matches(selector))register(root);root.querySelectorAll(selector).forEach(register)
 }
 observer=new MutationObserver(list=>{
  for(const rec of list){
   for(const n of rec.removedNodes)watch(n,false);
   for(const n of rec.addedNodes)watch(n,true);
   if(rec.type==='attributes'&&rec.target.tagName==='DIALOG')wake(180)
  }
 });
 observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open']});
 watch(document.body,true);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)wake()});
 window.addEventListener('scroll',()=>wake(),{passive:true});
 return {get,keep}
})();
