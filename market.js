'use strict';
// The editorial shelves point at catalog SKUs. Prices, units and minimums always come from the catalog.
const collections = [
  ['Featured picks',['B015','F075','R032','R011','C024','L060']],
  ['Small minimums',null],
  ['Cabinet hardware',null],
  ['Bathroom picks',['R040','C024','L060','B015','P128','R011']]
];
let collection=0;
const shopParams=new URLSearchParams(location.search);
let roomMode=['studio','rooms','plan'].includes(shopParams.get('demo'))||shopParams.has('space');
function displayStore(){
 if(roomMode||LAB||role!=='Buyer'||!liveStudio)return hero();
 return storefront()
}
function toggleStudio(next){
 roomMode=next;
 const url=new URL(location.href);
 for(const key of ['space','sku','demo'])url.searchParams.delete(key);
 if(next)url.searchParams.set('demo','studio');
 history.replaceState(history.state,'',url)
}
const bagIcon=`<svg class="icon" width="23" height="23" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16l1 14H3L4 7ZM8 9V6a4 4 0 0 1 8 0v3"/></svg>`;
function storeHeader(){
 const bag=db.list.length?`<em>${db.list.length}</em>`:'';
 const navs=[['Hardware','Hardware'],['Wood & floors','Floors & wood'],['Tile & bath','Tile'],['Kitchen & bath','Kitchen & bath'],['Lighting & air','Lighting & air'],['Openings','Doors & windows'],['Steel','Steel'],['Paint & tools','Paint & tools'],['Outdoor','Outdoor']];
 return `<header class="store-head">
  <div class="wrap mast">
   <button type="button" data-a="home" class="shop-logo"><img alt="" src="assets/mark.svg?v=16">ForgeLane</button>
   <form class="shop-search" role="search" data-form="search">
    <input aria-label="Search materials" name="q" type="search" enterkeyhint="search" maxlength="80" value="${e(search)}" placeholder="Search products or SKU">
    <button type="submit" aria-label="Search">${ico('Search',22)}</button>
   </form>
   <button type="button" class="toolscan" data-a="${typeof draftScan!=='undefined'&&draftScan?'resume':'upload'}">${ico('ScanLine',23)}<span>${typeof draftScan!=='undefined'&&draftScan?'Return to draft':'Shop a plan'}</span></button>
   <button type="button" data-a="roles">${ico('UserRound',23)}<span>Account</span></button>
   <button type="button" data-a="saved">${ico('Heart',23)}<span>Saved items</span></button>
   <button type="button" data-a="list">${bagIcon}<span>Quote list</span>${bag}</button>
  </div>
  <div class="wrap dept-shell"><div class="departments">
   <button type="button" data-a="categories5">${ico('Menu',18)}All categories</button>
   ${navs.map(([id,title])=>`<button type="button" data-a="department:${e(id)}" class="${id===category?'active':''}">${e(title)}</button>`).join('')}
   <button type="button" data-a="makers">Factories</button>
  </div></div>
  <div class="wrap top"><nav>
  ${btn('home','Shop','navlink '+(page==='catalog'?'current':''),'Store')}
  ${nav('browse5','Materials',false)+nav('makers','Factories',page==='makers')+nav('work','My RFQs',page==='work')}
  ${btn('list',bagIcon+'List'+bag,'mobile-new')}
  </nav></div>
 </header>`
}
function shopItems(){
 const firstStyle=products.filter(p=>p.design==null||!p.variant);
 if(collection===1)return firstStyle.slice().sort((a,b)=>a.moq-b.moq).slice(0,6);
 if(collection===2)return firstStyle.filter(p=>p.group==='Hardware').slice(0,6);
 return collections[collection][1].map(product)
}
function marketCard(p){
 const has=db.list.some(l=>l.sku===p.sku),saved=db.saved.includes(p.sku);
 const art=shoppingPhoto(p);
 return `<article class="pick-product">
  <button class="pick-info" data-a="detail:${p.sku}">${art}
   <strong>${e(p.name)}</strong>
   <span class="pick-cost">${money(p.price)} <small>/ <span>${e(p.unit)}</span></small></span>
   <span class="pick-min"><span>Min. order</span> ${qty(p.moq)} <span>${e(units(p))}</span></span>
  </button>
  <button type="button" class="pick-zoom" data-view-sku="${p.sku}" aria-label="Enlarge ${e(p.name)}">${ico('Search',17)}</button>
  <button class="pick-save" aria-label="${e(saved?'Remove from saved':'Save '+p.name)}" aria-pressed="${saved}" data-a="fav:${p.sku}">${ico('Heart',18)}</button>
  <button class="pick-buy" aria-label="${e(has?'View list':'Add to list')} · ${p.sku}" data-a="${has?'list':'addline:'+p.sku}">${has?ico('Check',19):bagIcon}</button>
 </article>`
}
function storefront(){
 const p=product('P128');
 return `<section class="market">
 <div class="shop-hero">
  <button type="button" class="shop-spot" data-a="detail:${p.sku}">
   <img fetchpriority="high" src="assets/shop/hardware.webp" width="1536" height="1024" alt="">
   <span class="spot-copy">
    <span class="spot-cat">Cabinet hardware</span>
    <strong>Satin brass pulls</strong>
    <span class="spot-spec">${e(p.spec)}<i></i><span>Min. order</span> ${p.moq}</span>
    <span class="spot-price">${money(p.price)} <small>/ <span>${e(p.unit)}</span></small></span>
    <span class="spot-link">Shop this pull ${ico('ChevronRight',16)}</span>
   </span>
  </button>
  <button type="button" class="shop-room" data-a="shoprooms">
   <img src="assets/kitchen.webp" alt="" width="1536" height="1024">
   <span><small>15 interiors</small><strong>Shop by room</strong></span>${ico('ChevronRight',21)}
  </button>
 </div>
 <div class="shortcuts">
  <button type="button" data-a="shoprooms">${ico('PanelsTopLeft',20)}<span>Shop by room</span></button>
  <button type="button" data-a="upload">${ico('ScanLine',20)}<span>Shop a plan</span></button>
  <button type="button" data-a="makers">${ico('Factory',20)}<span>Find factories</span></button>
  <a href="workspace.html?view=compare">${ico('Table2',19)}<span>Compare bids</span></a>
  <a href="live.html">${ico('MessagesSquare',20)}<span>Live translation</span></a>
 </div>
 <div class="shelf-heading"><div class="shop-title"><h1>Shop materials</h1><span>Sample EXW prices in USD</span><button type="button" data-a="allitems">${products.length} <span>items</span> ${ico('ChevronRight',16)}</button></div>
 <div class="shop-sorts">${collections.map(([name],i)=>`<button type="button" data-a="collection:${i}" aria-pressed="${i===collection}">${name}</button>`).join('')}</div>
 </div><div class="shop-grid">${shopItems().map(marketCard).join('')}</div>
 <div class="browse-all"><button type="button" data-a="allitems">Browse all materials ${ico('ChevronRight',17)}</button></div>
 </section>`
}

function estimate(p){
 const n=db.list.find(l=>l.sku===p.sku)?.qty||p.moq;
 return `<div class="estimate" data-estimate="${p.sku}">
  <div class="calc-top"><label for="count-item">Quantity</label>
  <div><button type="button" data-step="-1" aria-label="Decrease quantity">${ico('Minus',16)}</button>
  <input id="count-item" type="number" inputmode="numeric" required min="${p.moq}" max="9999999" step="1" value="${n}">
  <button type="button" data-step="1" aria-label="Increase quantity">${ico('Plus',16)}</button></div></div>
  <div class="order-presets">${[1,2,5].filter(n=>n*p.moq<=9999999).map(k=>`<button type="button" data-amount="${k*p.moq}">${qty(k*p.moq)} <span>${e(units(p))}</span></button>`).join('')}</div>
  <div class="qty-issue" role="status" hidden>Enter a whole quantity at or above the minimum.</div>
  <div class="calc-top"><span>Estimated goods total</span><output for="count-item">${money(p.price*n)}</output></div>
  <small><span>Min. order</span> ${p.moq} <span>${e(units(p))}</span> · <span>Freight and duties excluded</span></small>
 </div>`
}
function syncEstimate(){
 const block=dialog.querySelector('[data-estimate]');if(!block)return;
 const p=product(block.dataset.estimate),input=block.querySelector('input'),n=input.valueAsNumber,valid=input.validity.valid;
 const link=dialog.querySelector('.itemActions a'),add=dialog.querySelector('.itemActions button');
 input.setAttribute('aria-invalid',String(!valid));
 const value=valid?money(n*Math.round(p.price*100)/100):'—';
 block.querySelector('output').textContent=value;
 dialog.querySelector('.orderMeta b').textContent=value;
 block.querySelector('.qty-issue').hidden=valid;
 block.querySelectorAll('[data-amount]').forEach(b=>b.setAttribute('aria-pressed',String(n===+b.dataset.amount)));
 block.querySelector('[data-step="-1"]').disabled=valid&&n<=p.moq;
 block.querySelector('[data-step="1"]').disabled=valid&&n>=Number(input.max);
 link.setAttribute('aria-disabled',String(!valid));
 if(valid)link.href='workspace.html?reference='+encodeURIComponent(p.sku)+'&qty='+n+'&lang='+Language.current+'&v=16';
 else link.removeAttribute('href');
 add.disabled=!valid;
}
document.addEventListener('input',event=>{if(event.target.id==='count-item')syncEstimate()});
document.addEventListener('click',event=>{
 const preset=event.target.closest('[data-amount]');
 if(preset){dialog.querySelector('#count-item').value=preset.dataset.amount;syncEstimate();return}
 const b=event.target.closest('[data-step]');if(!b)return;
 const input=b.parentElement.querySelector('input');
 input.value=Math.min(+input.max,Math.max(+input.min,Math.round(input.valueAsNumber||0)+Number(b.dataset.step)));
 syncEstimate()
});
