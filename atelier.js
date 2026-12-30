'use strict';
// Keep the same actions and session when switching between compact and wide navigation.
(()=>{
 const studio=document.body.classList.contains('studio-site');
 const viewport=window.visualViewport;
 if(viewport){
  const root=document.documentElement;
  const fitEditor=()=>{
   const editing=innerWidth<=830&&Math.abs(viewport.scale-1)<.01&&viewport.height<innerHeight-75&&
    document.activeElement?.matches('input,textarea,select');
   root.classList.toggle('editing',Boolean(editing));
   if(editing){
    root.style.setProperty('--window-y',viewport.offsetTop+'px');
    root.style.setProperty('--window-h',Math.floor(viewport.height)+'px')
   }
  };
  viewport.addEventListener('resize',fitEditor);viewport.addEventListener('scroll',fitEditor);
  document.addEventListener('focusin',fitEditor);document.addEventListener('focusout',()=>requestAnimationFrame(fitEditor))
 }
 if(studio){
  const code=new URLSearchParams(location.search).get('sku');
  if(code&&/^[A-Z]\d{3}$/.test(code)&&FL.product(code))document.querySelector('.product-link[data-a="detail:'+code+'"]')?.click()
 }
 if(studio)document.addEventListener('click',async ev=>{
  const button=ev.target.closest('[data-copy-sku]');if(!button)return;
  const url=new URL('index.html',location.href);
  url.search=new URLSearchParams({sku:button.dataset.copySku,lang:Language.current,v:'16'});
  const label=button.querySelector('span');
  try{
   await navigator.clipboard.writeText(url.href);label.textContent='Link copied';
   setTimeout(()=>{if(label.isConnected)label.textContent='Copy item link'},2250)
  }catch{
   if(!button.isConnected)return;
   const bar=button.parentElement;
   const fallback=bar.querySelector('input')||document.createElement('input');
   fallback.type='text';fallback.readOnly=true;fallback.value=url.href;fallback.setAttribute('aria-label','Item link');
   fallback.onfocus=()=>fallback.select();bar.append(fallback);
   label.textContent='Select and copy';fallback.focus();fallback.select()
  }
 });
 if(studio){
  let tick=0;
  const indicate=()=>{
   tick=0;
   const shelf=document.getElementById('catalog');
   const rooms=document.querySelector('nav [data-a=home]'),materials=document.querySelector('nav [data-a=browse5]');
   if(!shelf||!rooms||!materials)return;
   const active=shelf.getBoundingClientRect().top<Math.min(innerHeight*.45,285);
   rooms.classList.toggle('current',!active&&!!document.querySelector('#dropzone,.market'));
   materials.classList.toggle('current',active);
  };
  window.wireShelf=()=>{if(!tick)tick=requestAnimationFrame(indicate)};
  addEventListener('scroll',wireShelf,{passive:true});
  addEventListener('resize',wireShelf);wireShelf()
 }
 const menu=document.createElement('dialog');
 menu.className='flmenu';menu.setAttribute('aria-labelledby','more-heading');
 const svg=(n)=>`<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">${glyphs[n]}</svg>`;
 const row=(name,icon,target)=>`<button type="button" data-route="${target}">${svg(icon)}${name}${svg('ChevronRight')}</button>`;
 const langLink=path=>{const u=new URL(path,location.href);u.searchParams.set('lang',Language.current);u.searchParams.set('v','16');return u.href};
 if(!document.getElementById('live'))document.body.append(menu);
 document.addEventListener('click',ev=>{
  const op=ev.target.closest('[data-more]');
  if(!op)return;
  menu.innerHTML=`<div class="menutop"><h2 id="more-heading">Project menu</h2><button type="button" aria-label="Close" data-exit>${svg('X')}</button></div>
   <a href="${langLink('index.html?demo=studio')}">${svg('Layers')}Room selection${svg('ChevronRight')}</a>
   ${row('Compare factory bids','Table2','bids')}
   <a href="${langLink('live.html')}">${svg('MessagesSquare')}Test a live room${svg('ChevronRight')}</a>
   ${studio&&document.querySelector('header [data-a="saved"]')?row('Saved items','Bookmark','saved'):''}
   ${row('Switch account','Users','roles')}
   <a href="${langLink('factory.html')}">${svg('Factory')}About ForgeLane${svg('ChevronRight')}</a>
   <p>Illustrative prices only</p>`;
  menu.showModal();op.setAttribute('aria-expanded','true')
 });
 menu.addEventListener('close',()=>document.querySelector('[data-more]')?.setAttribute('aria-expanded','false'));
 menu.addEventListener('click',e=>{
  const action=e.target.closest('[data-route]')?.dataset.route;
  if(e.target.closest('[data-exit]')||e.target===menu||action)menu.close();
  if(action==='bids')document.querySelector('.showbar [data-x="compare"],.showbar [href*="view=compare"]')?.click();
  if(action==='roles')document.querySelector('header [data-a="roles"],header [data-x="profile"]')?.click();
  if(action==='saved')document.querySelector('header [data-a="saved"]')?.click()
 });
 document.addEventListener('keydown',e=>{
  if(e.key==='/'&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!document.querySelector('dialog[open]')&&!e.target.closest('input,textarea,select,[contenteditable]')){
   const input=document.querySelector('.shop-search input[name=q],.catalog-tools input[name=q], #query');if(input){e.preventDefault();input.focus()}
  }
 });
})();
