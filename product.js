'use strict';
// A design has one installation photo and three independent camera angles.
const productKey=p=>p.design==null?'f'+(p.idx+1):'m'+(p.design+1);
const visual=(p,dir)=>'assets/look/'+dir+'/'+productKey(p)+'.webp?v=16';
function productAlbum(p){
 const root='assets/look/',id=productKey(p),base=productSlide(p);
 const frame=(title,preview,source,thumb=preview)=>({title:p.name,caption:p.sku+' · '+title+' · '+p.spec,preview,thumb,source,render:true,label:title});
 return [
  frame('In use',visual(p,'tile'),visual(p,'scene')),
  frame('Studio view',base.preview,base.source),
  ...['side','top'].map((key,i)=>{
   const thumb=root+'thumb/'+id+'-'+key+'.webp?v=16';
   return frame(i?'Overhead view':'Side view',thumb,visual(p,key))
  })
 ]
}
function shoppingPhoto(p){
 return `<span class="photo in-place"><img src="${visual(p,'tile')}" data-fallback="${imageFiles(p).preview}" alt="" loading="lazy" decoding="async" width="600" height="600"></span>`
}
document.addEventListener('error',ev=>{
 const im=ev.target;
 if(im instanceof HTMLImageElement&&im.dataset.fallback){
  const fallback=im.dataset.fallback;delete im.dataset.fallback;im.src=fallback
 }
},true);
function galleryMarkup(p,chosen){
 const album=productAlbum(p);
 return `<div class="rel photo-story" data-gallery="${p.sku}" data-frame="${chosen}">
  <div class="focus-frame">
   <button type="button" class="lens-detail" data-focus-photo aria-label="Enlarge ${e(p.name)}">
    <img class="focus-img" decoding="async" alt="${e(p.name)}" data-fallback="${imageFiles(p).preview}" src="${album[chosen].preview}">
    ${Lens.hint()}
   </button>
   <button type="button" class="step-photo prev" data-turn="-1" aria-label="Previous image">${ico('ChevronLeft',19)}</button>
   <button type="button" class="step-photo next" data-turn="1" aria-label="Next image">${ico('ChevronRight',19)}</button>
   <span class="frame-no" aria-live="polite">${chosen+1} / ${album.length}</span>
  </div>
  <div class="film">${album.map((t,i)=>`<button type="button" data-frame-key="${i}" aria-pressed="${i===chosen}"><img src="${t.thumb}" width="70" height="70" alt=""><span>${t.label}</span></button>`).join('')}</div>
  <div class="artlinks"><span>AI & 3D illustrations only</span><button type="button" data-copy-sku="${p.sku}">${ico('ClipboardCopy',16)}<span aria-live="polite">Copy item link</span></button></div>
 </div>`
}
function setFrame(n){
 const area=dialog.querySelector('[data-gallery]');if(!area)return;
 const p=product(area.dataset.gallery),slides=productAlbum(p),i=(Number(n)+slides.length)%slides.length;
 area.dataset.frame=i;
 const im=area.querySelector('.focus-img'),slide=slides[i];
 area.querySelector('.frame-no').textContent=(i+1)+' / '+slides.length;
 area.querySelectorAll('[data-frame-key]').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
 im.dataset.fallback=imageFiles(p).preview;
 im.src=slide.preview;
 Lens.load(slide.source).then(img=>{
  if(im.isConnected&&+area.dataset.frame===i)im.src=img.src
 }).catch(()=>{})
}
function setupAlbum(){
 const area=dialog.querySelector('[data-gallery]'),btn=area.querySelector('.lens-detail');
 const turn=dir=>setFrame(+area.dataset.frame+dir);
 area.addEventListener('click',ev=>{
  const b=ev.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-focus-photo'))Lens.open(productAlbum(product(area.dataset.gallery)),+area.dataset.frame);
  if(b.hasAttribute('data-turn'))turn(+b.dataset.turn);
  if(b.hasAttribute('data-frame-key'))setFrame(+b.dataset.frameKey)
 });
 let start,swiped=false;
 btn.addEventListener('pointerdown',ev=>{
  if(!ev.isPrimary)return;
  start={x:ev.clientX,y:ev.clientY};swiped=false;
  try{btn.setPointerCapture(ev.pointerId)}catch{}
 });
 btn.addEventListener('pointercancel',()=>{start=null});
 btn.addEventListener('pointerup',ev=>{
  if(!start||!ev.isPrimary)return;
  const dx=ev.clientX-start.x,dy=ev.clientY-start.y;start=null;
  if(Math.abs(dx)>34&&Math.abs(dx)>Math.abs(dy)*1.35){swiped=true;turn(dx>0?-1:1)}
 });
 btn.addEventListener('click',ev=>{if(swiped&&ev.detail){ev.preventDefault();ev.stopPropagation();swiped=false}});
 area.addEventListener('keydown',ev=>{
  if(!['ArrowLeft','ArrowRight'].includes(ev.key)||ev.target.tagName==='INPUT')return;
  ev.preventDefault();turn(ev.key==='ArrowLeft'?-1:1);
  if(ev.target.hasAttribute('data-frame-key'))area.querySelector('[aria-pressed=true]').focus({preventScroll:true})
 });
 setFrame(+area.dataset.frame)
}
function variantMenu(p){
 const family=p.design==null?[p]:products.filter(t=>t.design===p.design);
 return `<div class="size5 spec-chooser"><div class="pair-head"><strong>${family.length>1?'Choose specification':'Key spec'}</strong><span>${p.sku}</span></div>
 <div class="actions">${family.map(t=>`<button type="button" class="btn chip ${p.sku===t.sku?'selected':''}" aria-pressed="${p.sku===t.sku}" data-a="detail:${t.sku}"><span>${e(t.spec)}</span>${p.sku===t.sku?ico('Check',16):''}</button>`).join('')}</div>
 ${family.length>1?'<small>Sizes share a design image.</small>':''}
 ${p.sku==='P128'?btn('fit','Check my existing holes','link small','Ruler'):''}</div>`
}
function relatedProducts(p){
 const other=products.filter(t=>!t.variant&&productKey(t)!==productKey(p)&&t.group===p.group)
 .sort((a,b)=>(b.cat===p.cat)-(a.cat===p.cat)).slice(0,4);
 if(!other.length)return '';
 return `<section class="also"><h3>More in this category</h3><div>${other.map(t=>`<button type="button" data-a="detail:${t.sku}">${shoppingPhoto(t)}<span>${e(t.name)}</span><b>${money(t.price)} <small>/ <span>${e(t.unit)}</span></small></b></button>`).join('')}</div></section>`
}
function openProduct(p){
 const old=dialog.open&&dialog.querySelector('[data-gallery]'),same=old&&productKey(product(old.dataset.gallery))===productKey(p);
 const pos=same?dialog.scrollTop:0,frame=same?Number(old.dataset.frame):0,carry=same?dialog.querySelector('#count-item').valueAsNumber:0;
 const existing=db.list.find(l=>l.sku===p.sku),saved=db.saved.includes(p.sku);
 const n=old&&old.dataset.gallery===p.sku&&Number.isInteger(carry)?carry:existing?.qty||(Number.isInteger(carry)&&carry>=p.moq&&carry<=9999999?carry:p.moq);
 modal(p.name,`<div class="details buy-layout">${galleryMarkup(p,frame)}
 <section class="buy-pane">
  <div class="pair-head product-title"><h3>${e(p.name)}</h3><button type="button" class="detail-save" data-a="fav:${p.sku}" aria-pressed="${saved}" aria-label="Saved items">${ico('Heart',22)}</button></div>
  <div class="finish-text"><span>${e(p.finish)}</span><i></i><span>${e(p.material)}</span></div>
  <div class="price-band"><div class="bigprice">${money(p.price)} <small>/ <span>${e(p.unit)}</span></small></div><span>USD · EXW</span></div>
  <div class="minimum-label"><span>Min. order</span> <b>${qty(p.moq)} <span>${e(units(p))}</span></b> <i></i> <span>Sample price</span></div>
  ${variantMenu(p)}
  ${estimate(p)}
  <details class="spec-sheet"><summary>Product specifications ${ico('ChevronDown',18)}</summary>
   ${row('Finish',p.finish)+row('Material',p.material)+row('Key spec',p.spec)+row('US reference',p.us)+row('Minimum',qty(p.moq)+' × '+p.unit)}
   <p>${e(p.detail)}</p><div class="note">Exact dimensions govern. Inch equivalents may be rounded. Confirm fit against a drawing and sample.</div>
  </details>
  <details class="spec-sheet"><summary><span class="matching-head"><span>How factory quotes work</span><small><span>Matching factories</span> · ${db.fs.filter(t=>eligible(t,p)).length}</small></span> ${ico('ChevronDown',18)}</summary><p>Choose factories, review the specification and send a trial request. Compare replies before asking for a sample. No payment is taken.</p>
  ${db.fs.filter(t=>eligible(t,p)).map(t=>btn('maker:'+t.id,e(t.name),'link','Factory')).join('')}</details>
 </section>
 </div>
 ${relatedProducts(p)}
 <div class="line splitfoot itemActions"><div class="orderMeta"><small>${e(p.sku)} · USD</small><b aria-live="polite">${money(n*p.price)}</b></div><div class="actions">
 ${existing?btn('addline:'+p.sku,'Update list','outline','Check'):listButton(p)}${quoteLive(p,n)}</div></div>`,true,p.cat+'  /  '+p.sku);
 dialog.classList.add('pdp');
 const count=dialog.querySelector('#count-item');count.value=n;syncEstimate();setupAlbum();
 if(same){
  dialog.scrollTop=pos;
  dialog.querySelector('.spec-chooser .selected')?.focus({preventScroll:true})
 }
}
