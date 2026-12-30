'use strict';
const $=s=>document.querySelector(s), root=$('#root'), dialog=$('#dialog');
const {products,product,eligible,standard,compare,label,record}=FL;
const LAB=globalThis.localBatch;
const DB=LAB?'fl-local-'+LAB.key:'fl-public-gallery-v1';
function upgrade(s){
 if(!LAB){for(const f of FL.factories)if(!s.fs.some(old=>old.id===f.id))s.fs.push(structuredClone(f))}
 s.list??=[];s.draft??={title:'',notes:''};return s
}
const initial=()=>upgrade(LAB?structuredClone(LAB.state):FL.seed());
let db,role='Buyer',page='catalog',active='',factoryID='B',search='',category='All materials',filters={},tab='requests',timer;
try {db=JSON.parse(sessionStorage.getItem(DB))}catch{}
db=upgrade(db||initial());if(LAB){page='work';role='Ops';factoryID=db.fs[0]?.id||''}
const e=s=>String(s??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const ico=(n,s=18)=>`<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" width="${s}" height="${s}">${glyphs[n]||''}</svg>`;
const btn=(a,t,cl='',i='',attr='')=>`<button type="button" class="btn ${cl}" data-a="${e(a)}" ${attr}>${i?ico(i):''}${t}</button>`;
const ib=(a,n,t,cl='')=>btn(a,'','icon-btn '+cl,n,`title="${e(t)}" aria-label="${e(t)}"`);
const opt=(v,t,sel)=>`<option value="${e(v)}" ${v===sel?'selected':''}>${e(t)}</option>`;
const field=(name,l,v='',attr='',typ='text')=>`<label>${e(l)}<input name="${name}" type="${typ}" value="${e(v)}" maxlength="160" ${attr}></label>`;
const submit=(t,i='')=>`<button class="btn solid" type="submit">${i?ico(i):''}${t}</button>`;
const row=(k,v)=>`<div class="kv"><span>${e(k)}</span><b>${e(v)}</b></div>`;
const factory=id=>db.fs.find(f=>f.id===id);
const request=()=>db.requests.find(r=>r.id===active);
const money=x=>Number(x).toLocaleString('en-US',{style:'currency',currency:'USD'});
const qty=x=>Number(x).toLocaleString('en-US');
const pill=(t,cl='')=>`<span class="pill ${cl}">${e(t)}</span>`;
// One full 2K studio render per design, shared across its size variants.
function imageFiles(p){
 const id=p.design==null?'f'+(p.idx+1):'m'+(p.design+1);
 return {preview:'assets/products/card/'+id+'.webp?v=16',source:'assets/products/zoom/'+id+'.webp?v=16'}
}
function photo(p,cl=''){
 const {preview}=imageFiles(p);
 return `<span class="photo ${cl}" role="img" aria-label="${e(p.finish+' '+p.name)}"><span class="grain" data-art="${p.sku}"><img src="${preview}" alt="" loading="lazy" decoding="async" width="800" height="800"></span></span>`
}
function productSlide(p){
 return {...imageFiles(p),title:p.name,caption:p.sku+'  ·  '+p.finish+'  ·  '+p.spec+'  ·  Studio render',render:true}
}
document.addEventListener('click',ev=>{
 const b=ev.target.closest('[data-view-sku],[data-view-space]');if(!b)return;
 if(b.dataset.viewSpace!=null){
  Lens.open(spaces.map(s=>Lens.room(s.id,s.name,s.tag)),Number(b.dataset.viewSpace));return
 }
 const sku=b.dataset.viewSku;
 if(!LAB&&b.closest('.pick-product,.product'))return Lens.open(productAlbum(product(sku)));
 if(!b.closest('.product'))return Lens.open([productSlide(product(sku))]);
 const grid=b.closest('.grid');
 const ps=Array.from(grid.querySelectorAll('[data-view-sku]'),el=>product(el.dataset.viewSku));
 Lens.open(ps.map(productSlide),ps.findIndex(p=>p.sku===sku));
});
const toast=t=>{clearTimeout(timer);$('#toast').textContent=t;$('#toast').classList.add('show');timer=setTimeout(()=>$('#toast').classList.remove('show'),3600)};
function save(t){try{sessionStorage.setItem(DB,JSON.stringify(db));if(t)toast(t)}catch{toast('Storage unavailable · Export this session before closing.')}}
function modal(title,body,wide=false,kicker='ForgeLane  /  Demo'){
 dialog.className=wide?'wide':'';dialog.innerHTML=`<div class="dialog-body"><div class="dialog-head"><div><div class="eyebrow">${e(kicker)}</div><h2 tabindex="-1" id="dialog-title">${e(title)}</h2></div>${Language.switcher()}${ib('close','X','Close')}</div>${body}</div>`;
 if(!dialog.open){dialog.showModal();dialog.querySelector('#dialog-title')?.focus({preventScroll:true})}dialog.scrollTop=0;
}
function nav(a,t,selected){return btn(a,t,'navlink '+(selected?'current':''),({home:'LayoutGrid',browse5:'Boxes',makers:'Factory',work:'FileText'})[a]||'')}
const quoteLive=(p,n)=>`<a class="btn solid" href="workspace.html?reference=${encodeURIComponent(p.sku)}&qty=${Number(n)||p.moq}">Try RFQ · 询价</a>`;
function chat(id){return localChat(id)}
function header(){
 if(!LAB&&role==='Buyer')return storeHeader();
 const buyer=role==='Buyer',ops=role==='Ops';
 return `<header><div class="wrap top">
 <button class="brand" data-a="home" aria-label="ForgeLane home"><img alt="" src="assets/mark.svg?v=16">ForgeLane</button>
 <nav>${buyer?nav('home','Rooms',page==='catalog'||page==='reader')+nav('browse5','Materials',false)+nav('makers','Factories',page==='makers')+nav('work','My RFQs <span class="count">'+new Set(db.requests.map(r=>r.project||r.id)).size+'</span>',page==='work')+btn('list','List'+(db.list.length?'<em>'+db.list.length+'</em>':''),'solid mobile-new','ClipboardList'):nav('work',ops?'项目审批':'工厂报价',tab==='requests')+(ops?nav('registry','工厂准入',tab==='registry')+nav('tools','流程与回执',tab==='tools'):'')}</nav>
 <div class="bar">${buyer?ib('saved','Bookmark','Saved products',page==='saved'||db.saved.length?'marked':''):''}
 ${btn('roles',`<span class="live"></span>${buyer?'Buyer':ops?'运营':'工厂'}<span class="dim">${LAB?"Local":"Demo"}</span>${ico('ChevronDown',15)}`,'switch')}
 ${buyer?btn('list','Quote list'+(db.list.length?' · '+db.list.length:''),'solid topcta','ClipboardList'):btn('guide','使用说明','outline topcta','BookOpen')}
 </div></div></header>`;
}
function footer(){return `<footer><div class="wrap line"><div>ForgeLane &nbsp; / &nbsp; ${LAB?'Local batch · '+e(LAB.key)+' · Reference catalog, local decisions only.':'Public demo · Illustrative products, factories and prices.'} No live orders or payments.</div>${btn('guide','演示指南 · How it works','link','CircleHelp')}</div></footer>`}
function hero(){return liveStudio&&!LAB?sourceHero():studio()+roomRail()}
function favorite(p){let on=db.saved.includes(p.sku);return ib('fav:'+p.sku,'Bookmark',on?'Remove from saved':'Save '+p.name,'favorite '+(on?'marked':''))}
function card(p){return `<article class="product"><button class="product-link" data-a="detail:${p.sku}">${LAB?photo(p):shoppingPhoto(p)}
 <div class="cardtxt"><div class="stockid">${p.sku}</div><div class="line"><h3>${p.name}</h3><b class="price">${money(p.price)}<small> / ${unitShort(p)}</small></b></div>
 <p>${p.finish} · ${p.spec}</p><div class="line minor"><span>MOQ ${qty(p.moq)}</span><span>USD · EXW</span></div>${filters.budget||filters.sort==='subtotal'?`<div class="entry-cost"><span>Minimum spend</span><b>${money(orderCents(p)/100)}</b></div>`:''}</div></button>${favorite(p)}${Lens.trigger('data-view-sku',p.sku,'Enlarge '+p.name)}${listButton(p,true)}</article>`}
const cats=['All materials',...Object.keys(FL.groups)],types=[...new Set(products.map(p=>p.cat))];
const unitShort=p=>p.unit==='each'?'ea':p.unit;
const units=p=>({each:'pieces',piece:'pieces',length:'lengths',box:'boxes'}[p.unit]||p.unit+'s');
const priority=['W018','B015','F075','P128','M050','A102','C024','L060','A009','T096','H105','B019'];
const featured=[...priority.map(product),...products.filter(p=>p.variant===0),...products.filter(p=>p.design==null&&!priority.includes(p.sku)),...products.filter(p=>p.variant===1)];
const searchTerms=new Map(products.map(p=>[p,[p.name,p.finish,p.cat,p.group,p.spec,p.material].map(v=>Language.translate(v,'zh')).join(' ')]));
const orderCents=p=>Math.round(p.price*100)*p.moq;
function list(saved=false){
 const q=search.toLowerCase().trim().replace(/(\d)\s*(mm|in)/g,'$1$2').split(/\s+/);
 let ps=featured.filter(p=>(!saved||db.saved.includes(p.sku))&&(category===cats[0]||category===p.group)&&(!filters.type||p.cat===filters.type)&&(!filters.finish||filters.finish===p.finish)&&(!filters.limit||p.moq<=Number(filters.limit))&&(!filters.budget||orderCents(p)<=Math.round(100*Number(filters.budget)))&&q.every(w=>(Object.values(p).join(' ')+' '+searchTerms.get(p)).toLowerCase().replace(/(\d)\s*(mm|in)/g,'$1$2').includes(w)));
 if(filters.sort==='subtotal')ps.sort((a,b)=>orderCents(a)-orderCents(b));
 if(filters.sort==='price')ps.sort((a,b)=>a.price-b.price);
 if(filters.sort==='moq')ps.sort((a,b)=>a.moq-b.moq);
 const filtersOn=Boolean(search||Object.values(filters).some(Boolean)||category!==cats[0]);
 const groups=cats.map((c,i)=>{
  const count=products.filter(p=>(!saved||db.saved.includes(p.sku))&&(!i||p.group===c)).length;
  return btn('cat:'+c,'<span>'+e(c)+'</span><small>'+count+'</small>','chip '+(c===category?'selected':''),'','aria-pressed="'+(c===category)+'"')
 }).join('');
 return `<section id="catalog" class="catalog materialShelf" aria-label="Material catalog">
  <div class="shelfTop">
   <div class="shelfTitle"><h2>${saved?'Saved products':'Material catalog'} <small aria-live="polite">${ps.length}</small></h2>
   <div class="shelfLinks">${saved?btn('home','Browse catalog','link'):btn('import','Import list','link','Upload')+btn('example','Try sample list','link','ClipboardList')}</div></div>
   <div class="catalog-tools">
    <form data-form="search" class="search">${ico('Search',20)}<input type="search" inputmode="search" enterkeyhint="search" name="q" aria-label="Search materials" placeholder="Search materials" value="${e(search)}" maxlength="80">
     <button type="submit" class="btn solid" aria-label="Search"><span>Search</span>${ico('ChevronRight',17)}</button></form>
    ${saved?'':btn('categories5','<span>All '+types.length+' categories</span>','outline small allKinds','LayoutGrid','aria-label="All categories"')}
    ${btn('filter','Filters','outline small refine'+(Object.values(filters).some(Boolean)?' applied':''),'SlidersHorizontal')}
   </div>
  </div>
  <div class="shelfBody">
   <div class="filters"><div class="tabs">${groups}</div></div>
   <div class="shelfResults">${filtersOn?`<div class="selectionLine"><strong>${filters.type?e(filters.type):search?'Results for “'+e(search)+'”':e(category)}${filters.budget?` · <span>Minimum spend</span> ≤ ${money(filters.budget)}`:''}</strong>${btn('clear','Clear','link','X')}</div>`:''}
 ${ps.length?'<div class="grid">'+ps.map(card).join('')+'</div>':empty(saved&&!db.saved.length?'Save a product to revisit it here.':'No matching products.',btn(saved?'home':'clear','View all materials','outline'))}</div></div></section>`
}
function empty(t,cta=''){return `<div class="empty">${ico('Inbox',30)}<p>${e(t)}</p>${cta}</div>`}
function filterPanel(){modal('Refine catalog',`<form data-form="filter"><label>Product category<select name="type">${opt('','All categories')+types.filter(c=>category===cats[0]||FL.groups[category].includes(c)).map(c=>opt(c,c,filters.type)).join('')}</select></label><label>Finish<select name="finish">${opt('','All finishes')+Array.from(new Set(products.map(p=>p.finish))).map(f=>opt(f,f,filters.finish)).join('')}</select></label>
 ${field('limit','Show MOQs at or below',filters.limit||'','placeholder="Any MOQ" min="1" max="9999999"','number')}
 ${field('budget','Maximum initial spend per item (USD)',filters.budget||'','placeholder="No limit" min="0.01" max="999999999" step="0.01" inputmode="decimal"','number')}
 <small class="limit-note">Unit price × minimum order, excluding freight and duties.</small>
 <label>Sort by<select name="sort">${opt('','Featured')+opt('price','Lowest unit price',filters.sort)+opt('moq','Lowest MOQ',filters.sort)+opt('subtotal','Lowest minimum spend',filters.sort)}</select></label><div class="actions">${submit('Apply filters')}${btn('clear','Reset','outline')}</div></form>`)}
function detail(p){
 if(!LAB)return openProduct(p);
 const f=LAB?null:factory(p.factory);
 modal(p.name,`<div class="details"><div class="rel"><button type="button" class="lens-detail" data-view-sku="${p.sku}" aria-label="Enlarge ${e(p.name)}">${photo(p)}${Lens.hint()}</button>${favorite(p)}<div class="artlinks"><span class="artnote">Studio render</span><button type="button" data-copy-sku="${e(p.sku)}">${ico('ClipboardCopy',16)}<span aria-live="polite">Copy item link</span></button></div></div><div>
 <div class="line"><div class="bigprice">${money(p.price)} <small>/ ${p.unit}</small></div>${pill('USD · EXW')}</div><p class="note">Indicative demo price · Merchandise only</p>
 ${LAB?'':estimate(p)}${catalogSwitch(p)}${p.sku==='P128'?btn('fit','Check my existing holes','outline small','Ruler'):''}${row('Finish',p.finish)+row('Material',p.material)+row('Key spec',p.spec)+row('US reference',p.us)+row('Minimum',qty(p.moq)+' × '+p.unit)}
 <p>${e(p.detail)}</p><div class="note">Exact dimensions govern. Inch equivalents may be rounded. Confirm fit against a drawing and sample.</div>
 <div class="detailMaker">${f?btn('maker:'+f.id,e(f.name),'link','Factory'):pill('Reference SKU')}</div>
 </div></div><div class="line splitfoot itemActions"><div class="orderMeta"><small>${e(p.sku)} · USD</small><b>${money(p.price)} / ${unitShort(p)}</b></div><div class="actions">${!LAB&&db.list.some(l=>l.sku===p.sku)?btn('addline:'+p.sku,'Update list','outline','Check'):listButton(p)}${quoteLive(p)}</div></div>`,true,p.cat+'  /  '+p.sku);
 if(!LAB)syncEstimate();
 const image=dialog.querySelector('.grain img');image.loading='eager';Lens.original(image,productSlide(p));
}
function makers(){
 return `<div class="pagehead"><div class="eyebrow">Manufacturer directory</div><h1>Meet the factories</h1><p>Explore production specialties and request a quote for a specific part. All profiles are fictional.</p></div>
 <div class="makers">${db.fs.filter(f=>f.approved).map(f=>`<article class="box"><div class="avatar">${e(f.initial)}</div><h3>${e(f.name)}</h3><p class="note">${e(f.city)} · China</p><p>${e(f.process)}</p><div class="actions">${f.cats.map(c=>pill(c,'gray')).join('')}</div><hr>${btn('maker:'+f.id,'View capabilities','link','Factory')}</article>`).join('')}</div>`
}
function maker(f){
 modal(f.name,`<p>${e(f.process)} · ${e(f.city)}, China</p><p class="note">Approved in this demo only. Select a material for a direct inquiry to this factory. You can also open bidding to all matching factories.</p>${products.filter(p=>eligible(f,p)).map(p=>`<button class="part line" data-a="direct:${p.sku}:${f.id}">${summary(p)}${ico('Plus')}</button>`).join('')}`,false,'Factory profile  /  Demo')
}
function summary(p,s=''){return `<div class="inline">${LAB?photo(p,'thumb'):shoppingPhoto(p)}<div><b>${e(p.name)} · ${p.sku}</b><div class="note">${e(s||p.finish+' · '+p.spec)}</div></div></div>`}
function newRequest(sku,target=""){
 const p=product(sku)||products[0];
 modal('Request a quote',`<form data-form="request">
 <label>Project name${''}<input name="title" placeholder="e.g. Cedar Court remodel" required maxlength="70"></label>
 <label>Material specification<select id="part" name="sku">${products.map(k=>opt(k.sku,k.sku+' · '+k.name+' · '+k.spec,p.sku)).join('')}</select></label>
 <div class="info" id="spec">${summary(p,p.finish+' · '+p.us+' · '+p.detail)}</div>
 <label id="unitlabel">Quantity in ${units(p)}<input name="qty" required type="number" min="1" max="9999999" value="${p.moq*2}"></label>
 <label>Invite<select id="target" name="target">${optionsFor(p,target)}</select></label>
 <label>Questions for the factory<textarea name="notes" maxlength="450" placeholder="Ask about a drawing, sample or finish…"></textarea></label>
 <p class="note">This demo saves one specification per request in your browser. Questions are reviewed manually. No invitations leave this device.</p>
 ${submit('Create RFQ','ClipboardList')}</form>`,false,'Buyer  /  New RFQ');
 $('#part').onchange=ev=>{let x=product(ev.target.value);$('#spec').innerHTML=summary(x,x.finish+' · '+x.us+' · '+x.detail);$('#unitlabel').firstChild.nodeValue='Quantity in '+units(x);$('#unitlabel input').value=x.moq*2;$('#target').innerHTML=optionsFor(x)}
}


const zhLabels=['待核验','询价中','样品确认','订单草稿','条款确认','已验收','售后处理中','售后已关闭'];
const status=r=>pill(role==='Buyer'?label(r):zhLabels[FL.steps.indexOf(r.stage)],['case','review'].includes(r.stage)?'warn':'');
const facName=id=>factory(id)?.name||id;
function workspace(){
 if(role==='Factory'&&factory(factoryID))return factoryDesk();
 if(tab==='registry')return registry();
 if(tab==='tools')return toolsPanel();
 const b=role==='Buyer',f=role==='Factory';
 const rows=db.requests.filter(r=>!f||r.invites.includes(factoryID));
 const side=f?rows:rows.filter((x,i)=>!x.project||rows.findIndex(y=>y.project===x.project)===i);
 const r=rows.find(x=>x.id===active)||rows[0];active=r?.id||'';
 return `<div class="pagehead line"><div><div class="eyebrow">${b?'Buyer workspace':f?'Factory portal':'Operations'}</div><h1>${b?'My RFQs':f?'工厂报价台':'询价审批台'}</h1></div>
 ${b?btn('new','New RFQ','solid','Plus'):f?`<label>当前工厂<select id="factory">${db.fs.map(x=>opt(x.id,x.name+(!x.approved?' · 待审核':''),factoryID)).join('')}</select></label>`:btn('registry','工厂准入','outline','Factory')}</div>
 ${rows.length?`<div class="desk"><aside><div class="eyebrow">${b?'Projects':'项目'} &nbsp; ${side.length}</div>${side.map(x=>`<button class="request ${r.id===x.id||(!f&&r.project&&x.project===r.project)?'focus':''}" data-a="open:${x.id}"><span class="line"><small>${x.id}</small>${x.project&&!f?pill(linesFor(x).length+(b?" items":" 项"),"gray"):status(x)}</span><b>${e(x.title)}</b><span class="note">${x.project&&!f?linesFor(x).slice(0,4).map(v=>v.sku).join(" · ")+(linesFor(x).length>4?" …":""):x.sku+" · "+qty(x.qty)+" × "+product(x.sku).unit}</span></button>`).join('')}</aside>
 <div class="maincol"><div class="line"><h2>${e(r.title)}</h2>${status(r)}</div>
 ${progress(r)}${b&&r.takeoff?buyerExchange(r):''}${projectBox(r)}<div id="line-detail" class="specbox">${r.fit?specCard(r):summary(product(r.sku),qty(r.qty)+' × '+product(r.sku).unit+' · '+product(r.sku).us)}
 <p>${e(FL.lineSpec(r))}${r.target?'<br>'+pill((b?'Direct · ':'定向询价 · ')+facName(r.target)):''}</p>${r.notes?`<p class="note">${b?'Buyer note':'买家备注'} &nbsp; ${e(r.notes)}</p>`:''}</div>
 ${r.stage==='review'?review(r):['open','sample'].includes(r.stage)?sourcing(r):order(r)}
 ${b?btn('sheet','Client sheet · no prices','outline','FileText'):''}${handoff(r)}${role!=='Factory'?requestHistory(r):''}</div></div>`:empty(f?'暂无邀请。只有审核通过且品类匹配的工厂才能收到询价。':'No requests yet.',f?btn('roles','切换视角','outline'):btn('new','New RFQ','solid'))}`
}
function review(r){
 if(role==='Buyer')return notice('Review pending','Switch to 运营 to review the buyer, confirm the spec and release this demo request.',btn('role:Ops','Review as operator','outline','UserRoundCheck'));
 const fs=FL.candidates(r,db.fs);
 return `<h3>核验买家与规格</h3><p>核对公司资料、项目用量、图纸版本及备注。若备注改变标准规格，请重新建单。</p><p class="note">按能力匹配的候选工厂</p><div class="actions">${fs.map(f=>pill(f.name)).join('')||pill('暂无匹配','warn')}</div>
 <form data-form="approve" class="box"><label class="tick"><input type="checkbox" required> 已模拟核对买家身份、规格、单位和备注</label>
 ${field('ref','核验凭证编号（演示）','','required minlength="2" placeholder="DEMO-US-02"')}
 ${submit('通过并邀请匹配工厂','Check')}</form>`
}
const notice=(title,txt,cta='')=>`<div class="notice"><h3>${e(title)}</h3><p>${e(txt)}</p>${cta}</div>`;
function bidBox(r,t){
 const p=product(r.sku),b=role==='Buyer',f=role==='Factory',ok=!t.issues.length;
 const match=r.chosen===t.factory;
 return `<article class="bid box"><div class="line"><h3>${e(facName(t.factory))}</h3>${match?pill('Selected'):ok?pill('Spec match'):pill('Needs review','warn')}</div>
 <div class="metrics"><div><small>${b?'Unit price':'出厂单价'}</small><b>${t.basis==="USD_EXW"&&FL.money(t.price)?money(t.price):e(t.price)||"—"}</b></div><div><small>MOQ</small><b>${FL.integer(t.moq)?qty(t.moq):e(t.moq)||"—"}</b></div><div><small>${b?'Production':'生产周期'}</small><b>${e(t.days)} ${b?'days':'天'}</b></div><div><small>${b?'Goods total':'货值合计'}</small><b>${ok?money(t.total/100):'—'}</b></div></div>
 ${ok?'':`<div class="alert"><b>${e(t.issues.join(' · '))}</b><p>${b?'Requested':'要求'} &nbsp; ${e(FL.lineSpec(r))}</p><p>${b?'Offered':'报价'} &nbsp; ${e(t.spec)}</p>${specDiff(r,t)}</div>`}
 ${revisions(r,t)}<div class="note">${t.packSize>1?money(t.packPrice)+' / '+t.packSize+' × '+e(t.unit)+' · ':''}${e(t.proof)} · ${e(t.basis.replaceAll("_"," "))} / ${e(t.unit)}</div>
 <div class="actions">${b&&r.stage==='open'?btn('pick:'+t.factory,'Request sample','solid small','Package',ok?'':'disabled'):''}
 ${role!=='Ops'?btn('chat:'+t.factory,b?'Message factory':'买家对话','outline small','MessageCircle'):''}
 ${f&&r.stage==='open'?btn('bid','修改报价','outline small','Pencil'):''}</div></article>`
}
function sourcing(r){
 const b=role==='Buyer',f=role==='Factory',all=compare(r,db.fs),ts=all.filter(t=>(!f||t.factory===factoryID)&&(!r.chosen||t.factory===r.chosen));
 const mine=ts.length>0;
 let s='';
 if(r.stage==='sample'){
  if(f&&factoryID!==r.chosen)return notice('本轮已暂停','买家正在确认其他样品，报价保留。');
  s=notice(b?'Sample review':'样品确认',r.sample?(b?'Sample ID · ':'样品编号 · ')+r.sample:(b?'Awaiting a sample reference from the factory.':'等待工厂录入样品编号。'),
  `<div class="actions">${f&&!r.sample?btn('step:Submit sample','录入样品编号','solid'):b?(r.sample?btn('step:Approve sample','Approve sample','solid','Check'):btn('role:Factory','Switch to factory','outline'))+btn('step:Reopen quotes','Reject & reopen','outline'):''}</div>`);
 }else if(f){
  if(!mine)s=notice('收到新询价','按图纸如实填写参数。若规格有差异，请保留实际规格，供买家复核。',btn('bid','填写报价','solid','FileText')+btn('chat:'+factoryID,'买家对话','outline','MessageCircle'));
 }else{
  s=`<div class="line"><h3>${b?'Compare quotes':'报价核对'} · ${ts.length}/${r.invites.length}</h3>${btn('csv',b?'Export':'导出','link','Download')}</div>
  <p class="note">${b?'Matching bids ranked by goods total. USD factory prices only. Confirm notes and samples separately.':'按同规格出厂货值排序。仅计算商品金额，备注和样品需人工核实。'}</p>`;
  if(!ts.length)s+=notice(b?'Awaiting quotes':'待回标',b?'Open a factory view to enter a bid.':'可在工厂视角录入回标。',btn('role:Factory',b?'Switch to factory':'切换到工厂','outline'));
 }
 return s+(b&&r.stage==='open'?quoteGrid(r,ts):ts.map(t=>bidBox(r,t)).join(''))+(!f&&r.stage==='open'?r.invites.filter(id=>!r.bids.some(t=>t.factory===id)).map(id=>`<div class="kv"><span>${e(facName(id))}</span>${b?btn('chat:'+id,'Message','link','MessageCircle'):pill('待回标','gray')}</div>`).join(''):'')
}
function bidForm(r){
 const p=product(r.sku),o=r.bids.find(t=>t.factory===factoryID);
 modal(o?'修改报价':'提交工厂报价',`<p class="note">${e(p.zh)} · ${e(FL.lineSpec(r))} · ${qty(r.qty)} × ${p.unit}</p>
 <form data-form="bid"><div class="two">${field('price','每份报价 · USD',o?.packPrice||o?.price||'','required min=".01" max="99999" step=".01"','number')}
 ${field('moq','最小起订量',o?.moq||p.moq,'required min="1" max="9999999"','number')}</div>
 ${packFields(o)}${field('days','生产周期（天）',o?.days||'','required min="1" max="730"','number')}
 <label>实际规格 · 保留任何差异<textarea required maxlength="420" name="spec" ${o?.spec&&o.spec!==FL.lineSpec(r)?'':'data-preset'}>${e(o?.spec||FL.lineSpec(r))}</textarea></label>
 ${field('proof','对应图纸或报价单编号',o?.proof||'','required minlength="2" placeholder="DEMO-DWG-03"')}
 ${!LAB&&!o?btn('bidfill','填入演示报价','outline small','FileText'):''}<label class="tick"><input type="checkbox" required> 我已核对买家备注，按 USD EXW 报价</label>${submit('提交回标','Save')}</form>`,false,r.id+'  /  '+facName(factoryID));wireBid()
}
function order(r){
 const b=role==='Buyer',f=role==='Factory',o=r.order;
 if(f&&factoryID!==r.chosen)return notice('本轮已结束','未选中本厂报价。');
 let actions=btn('order',b?'Order record':'导出订单记录','outline small','FileDown');
 if(role!=='Ops')actions+=btn('chat:'+r.chosen,b?'Messages':'买家对话','outline small','MessageCircle');
 if(r.stage==='draft'&&f)actions+=btn('step:Confirm terms','确认订单条款','solid');
 if(r.stage==='draft'&&b)actions+=btn('role:Factory','Switch to factory','solid');
 if(r.stage==='confirmed'&&b)actions+=btn('step:Record acceptance','Record acceptance','solid');
 if(['confirmed','accepted'].includes(r.stage)&&b)actions+=btn('step:Open issue','Report issue','outline');
 if(r.stage==='case'&&f)actions+=btn('step:Propose remedy','提交处理方案','solid');
 if(r.stage==='case'&&r.remedy&&b)actions+=btn('step:Close issue','Accept remedy & close','solid');
 return `<div class="box"><div class="line"><h3>${e(facName(o.factory))}</h3>${pill('PO · v'+o.version)}</div>
 ${r.inspection?row(b?'Measured spacing':'实测孔距',r.inspection.mm+' mm · '+r.inspection.drawing):''}${protection(r)}${row('USD EXW',qty(r.qty)+' × '+money(o.price))+row(b?'Goods total':'订单货值',money(o.total/100))+row(b?'Sample / QA':'样品与验收',o.sample+' · '+o.qa)}
 ${[['terms','Factory terms','条款确认'],['acceptance','Acceptance','验收'],['issue','Issue','问题'],['remedy','Remedy','工厂方案'],['resolution','Resolution','买家结论']].map(([k,en,zh])=>r[k]?row(b?en:zh,r[k]):'').join('')}
 <p class="note">${b?'Simulation only. No payment, escrow, guarantee or binding order.':'仅演练，未下真实订单。未接入支付、托管或付款担保。'}</p>
 <div class="actions">${actions}</div></div>`
}
const prompts={'Submit sample':['录入样品编号','样品批次与图纸版本'],'Reopen quotes':['Reject sample & reopen','Reason for rejection'],'Approve sample':['Approve & create draft','Sample inspection record or reference'],'Confirm terms':['确认条款','确认的订单版本及售后条款编号'],'Record acceptance':['Record acceptance','Inspection or acceptance reference'],'Open issue':['Report an issue','Describe defect, quantity and evidence ID'],'Propose remedy':['提交售后方案','责任、处理方式和期限'],'Close issue':['Close issue','Resolution and confirmation reference']};
function stepForm(act){const [name,hint]=prompts[act];modal(name,`<form data-form="step" data-act="${act}">${act==='Approve sample'?metricInputs(request()):''}<label>${hint}<textarea name="ref" required minlength="2" maxlength="350"></textarea></label>${act==='Close issue'&&request().funds==='frozen'?'<label>Simulated outcome<select name="outcome" required><option value="">Choose outcome</option><option value="refund">Return to buyer</option><option value="release">Release to factory</option></select></label>':''}<p class="note">Demo only · No money moves. 仅保存本机演练记录。</p>${submit(name,'Check')}</form>`,false,active)}
function requestHistory(r){return `<details class="log"><summary>${role==='Buyer'?'Activity log':'操作回执'} · ${r.events.length}</summary>${[...r.events].reverse().map(a=>`<div class="event"><b>${e(a.action)}</b><div>${e(a.ref)}</div><small>${e(a.by)} · ${a.at==='Demo'?'Demo':e(new Date(a.at).toLocaleString())}</small></div>`).join('')}</details>`}
function localChat(id,draft=''){
 const r=request(),b=role==='Buyer',ms=r.messages.filter(t=>t.id===id);
 modal(b?facName(id):'买家对话',Conversation.mini({id},!b,draft),false,r.id+'  /  '+r.sku);
 const box=$('.msgs'),root=box.closest('[data-conversation]');
 Conversation.bind(root,!b,()=>localChat(id,root.querySelector('textarea').value));
 Conversation.paint(box,ms.map((m,i)=>({id:i+1,mine:m.by===role,created:m.at,body:m.text})),!b);
 box.scrollTop=box.scrollHeight
}

function registry(){return `<div class="pagehead line"><div><div class="eyebrow">Operations / Manufacturers</div><h1>工厂准入</h1></div>${btn('add','新增工厂','solid','Plus')}</div>
 <p>新资料默认待审。核验通过后，只参加此后发布且匹配的询价。请仅使用虚构资料演练。</p>
 <div class="makers">${db.fs.map(f=>`<article class="box"><div class="line"><div class="avatar">${e(f.initial)}</div>${pill(f.approved?'演示已核':'资料待核',f.approved?'':'warn')}</div><h3>${e(f.name)}</h3><p>${e(f.city)} · ${e(f.process)}</p><div class="actions">${f.cats.map(c=>pill(c,'gray')).join('')}</div><hr>${f.approved?'<span class="note">凭证 · '+e(f.proof)+'</span>':btn('verify:'+f.id,'核验资料','outline','UserRoundCheck')}</article>`).join('')}</div>`}
function toolsPanel(){
 const rs=db.requests;
 return `<div class="pagehead"><div class="eyebrow">Operations / Receipts</div><h1>流程与回执</h1></div>
 <div class="box"><h3>本浏览器 · ${LAB?"本地工作副本":"示例数据"}</h3><div class="metrics">${[['询价',rs.length],['已回标',rs.reduce((a,r)=>a+r.bids.length,0)],['进入订单',rs.filter(r=>r.order).length],['待处理售后',rs.filter(r=>r.stage==='case').length]].map(([k,v])=>`<div><small>${k}</small><b>${v}</b></div>`).join('')}</div>
 <div class="actions">${btn('export','导出全部演练记录','solid','Download')}${btn('guide','走一遍流程','outline','BookOpen')}${btn('reset','重置演示','link','RefreshCcw')}</div></div>
 ${rs.map(r=>`<div class="box"><div class="line"><h3>${r.id} · ${e(r.title)}</h3>${btn('open:'+r.id,'查看','link')}</div>${requestHistory(r)}</div>`).join('')}`
}
function roles(){
 modal('Switch workspace',`<div class="rolelist">${[['Buyer','Buyer · 美国采购方','Catalog, RFQs, samples & support','BriefcaseBusiness'],['Factory','Factory · 中国工厂','受邀查看规格、回复买家、提交报价','Factory'],['Ops','Operations · 平台运营','工厂准入、买家核验、回执导出','ListChecks']].map(([key,t,s,i])=>`<button data-a="role:${key}" class="role line ${key===role?'focus':''}">${ico(i,24)}<div><b>${t}</b><div class="note">${s}</div></div>${key===role?ico('Check'):''}</button>`).join('')}</div><p class="note">All roles share one browser for this simulation. No external messages or transactions. 请勿录入真实资料。</p>${btn('guide','演示指南 · How it works','link','CircleHelp')}`,false,'ForgeLane / Demo')
}
function guide(){
 if(!LAB)return modal('Demo guide',`<ol class="guide">
 <li><b>Explore by room</b><p>Tap a marker to see the material. Open a photo to zoom, then swipe through the gallery.</p></li>
 <li><b>Upload plan or photo</b><p>Try a sample or upload a drawing. Confirm suggested items, measurements and quantities before matching factories.</p></li>
 <li><b>Request quotes</b><p>Select Try RFQ on a product, choose factories, then open Factory view to submit a bid.</p></li>
 <li><b>Compare quotes</b><p>Compare matching bids, check the minimum order and lead time, then switch roles to reply.</p></li></ol>
 <p class="note">Use sample data only. No messages or orders leave this browser.</p>${btn('start','View example RFQ-1042','solid','ClipboardList')}`)

 if(LAB)return modal('本地批次复核',`<p>当前批次 ${e(LAB.key)} · 输入、报价和处理记录留在本机。目录为规格样例，实际报价请看项目页。所有对话、审批、订单均只在本浏览器内演练。</p><p>切换身份查看项目。运营 → 流程与回执可导出本次处理结果。修改原始 CSV 后重新运行会生成新批次，旧版操作记录不会自动合并。</p>${role==='Ops'?btn('tools','查看回执','solid'):btn('role:Ops','切换运营','solid')}`);
}
function download(name,body,type='application/json'){
 const a=document.createElement('a'),u=URL.createObjectURL(new Blob([body],{type}));a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),2000)
}
const csvCell=x=>{let s=String(x??'');return '"'+(/^[\s]*[=+@-]/.test(s)?"'":'')+s.replaceAll('"','""')+'"'};
function csv(r){
 let lines=[['rfq','sku','factory','qty','unit','basis','price','pack_size','pack_price','moq','days','required','offered','goods_USD','review','proof'],...compare(r,db.fs).map(t=>[r.id,r.sku,facName(t.factory),r.qty,t.unit,t.basis,t.price,t.packSize||1,t.packPrice||t.price,t.moq,t.days,FL.lineSpec(r),t.spec,t.total===null?'':(t.total/100).toFixed(2),t.issues.join(' | ')||'Spec match',t.proof])];
 download(r.id+'-quotes.csv','\uFEFF'+lines.map(l=>l.map(csvCell).join(',')).join('\r\n'),'text/csv;charset=utf-8')
}
function render(){
 root.innerHTML=header()+`<main class="wrap">${page==='reader'?scanPage():page==='catalog'?displayStore()+list():page==='makers'?makers():page==='saved'?list(true):workspace()}</main>`+footer();

 wireRoom();if(window.wireShelf)wireShelf();bindEntrance();if(page==='work')Conversation.previews();if(page==='reader')bindScan();const sel=$('#factory');if(sel)sel.onchange=()=>{factoryID=sel.value;queueTab='all';render()};
}
function resetFilters(){search='';category=cats[0];filters={}}
function go(where,sub='requests'){$('#toast').classList.remove('show');dialog.close();page=where;tab=sub;render();window.scrollTo(0,0)}
function commit(t){dialog.close();save(t);render()}
function refresh(){dialog.close();render();const rail=$('.filters .tabs'),selected=$('.filters .selected');if(rail&&selected){const b=selected.getBoundingClientRect(),r=rail.getBoundingClientRect();rail.scrollLeft+=b.left-r.left-14;rail.scrollTop+=b.top-r.top-(rail.clientHeight-b.height)/2}$('#catalog')?.scrollIntoView({block:'start'})}
function switchRole(next){
 const r=request();role=next;queueTab='all';if(role!=='Ops')Conversation.role(role==='Factory');
 if(role==='Factory'&&r?.invites.length)factoryID=r.chosen||r.lastThreadFactory||r.messages.findLast(m=>m.by==='Buyer'&&r.invites.includes(m.id))?.id||r.invites.find(id=>!r.bids.some(b=>b.factory===id))||r.invites[0];
 go(role==='Buyer'&&!r?'catalog':'work')
}
function act(action){
 const [a,x,z]=action.split(':'),r=request();
 switch(a){
 case 'close':return dialog.close();
 case 'scene':pickScene(Number(x));$('#dropzone')?.scrollIntoView({block:'start'});return;
 case 'previous':case 'forward':{
  pickScene(shown+(a==='previous'?-1:1));
  $('.roomtabs [data-a="'+a+'"]')?.focus({preventScroll:true});return
 }
 case 'rooms':return showRooms();
 case 'shoprooms':toggleStudio(true);return go('catalog');
 case 'collection':collection=Number(x);$('.shop-grid').innerHTML=shopItems().map(marketCard).join('');document.querySelectorAll('.shop-sorts button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===collection)));return;
 case 'allitems':resetFilters();page='catalog';return refresh();
 case 'department':resetFilters();category=x;page='catalog';return refresh();
 case 'browse5':page='catalog';return refresh();
 case 'categories5':return allCategories();
 case 'type5':resetFilters();category=products.find(p=>p.cat===x)?.group||cats[0];filters.type=x;page='catalog';return refresh();
 case 'pin':highlight(+x);return detail(product(room().items[Number(x)][0]));
 case 'plan':return planRoom();
 case 'fit':return fitForm();
 case 'fitdemo':return fitDemo();
 case 'sheet':return submittal(r);
 case 'clarify':return correction(r,x);
 case 'home':role='Buyer';if(!LAB)toggleStudio(false);resetFilters();return go('catalog');
 case 'saved':resetFilters();return go('saved');
 case 'makers':case 'work':return go(a);
 case 'registry':case 'tools':return go('work',a);
 case 'guide':return guide();
 case 'roles':return roles();
 case 'role':return switchRole(x);
 case 'start':role='Buyer';active=LAB?db.requests[0]?.id:'RFQ-1042';return go('work');
 case 'cat':delete filters.type;category=x;refresh();$('.filters .selected')?.focus({preventScroll:true});return;
 case 'rail':{
  const rail=$('.reel5');if(!rail)return;
  rail.scrollBy({left:Math.round(rail.clientWidth*.79)*(x==='next'?1:-1),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});return
 }
 case 'clear':resetFilters();return refresh();
 case 'filter':return filterPanel();
 case 'fav':{
  const has=db.saved.includes(x);
  db.saved=has?db.saved.filter(s=>s!==x):db.saved.concat(x);save(has?'Removed from saved':'Product saved');render();
  if(dialog.open&&dialog.classList.contains('pdp')){
   dialog.querySelector('.detail-save').setAttribute('aria-pressed',String(!has))
  }else if(dialog.open)detail(product(x));return}
 case 'new':return newRequest(x);
 case 'direct':return newRequest(x,z);
 case 'list':return basket();
 case 'addline':return addline(x);
 case 'remove':db.list=db.list.filter(l=>l.sku!==x);save();render();return basket();
 case 'example':return sampleProject();
 case 'use-sample':return importLines(exampleCSV,true);
 case 'import':return importPanel();
 case 'template':return download('ForgeLane-list.csv',exampleCSV,'text/csv');
 case 'projectcsv':return projectCSV(r);
 case 'batchreview':return reviewAll(r);
 case 'handoff':if(x==='Factory'&&z){queueTab='all';factoryID=z;role=x;Conversation.role(true);return go('work')}return switchRole(x);
 case 'mockbids':return generateBids(r);
 case 'bidfill':return fillExample(r);
 case 'funds':FL.step(r,db.fs,role,x==='hold'?'Simulate hold':'Simulate release');return commit('Simulation saved · No money moved');
 case 'repeat':return r.fit?doFitRepeat(r):repeatRequest(r);
 case 'reopenlist':return basket();
 case 'detail':return detail(product(x));
 case 'maker':return maker(factory(x));
 case 'line':active=x;render();$('#line-detail')?.scrollIntoView({block:'start'});return;
 case 'intake':return intakeCSV(r);
 case 'open':active=x;return go('work');
 case 'bid':return bidForm(r);
 case 'chat':return chat(x);
 case 'pick':FL.step(r,db.fs,role,'Request sample','',x);return commit('Sample requested in demo');
 case 'step':return stepForm(x);
 case 'csv':return csv(r);
 case 'order':return download('DEMO-'+active+'.json',JSON.stringify({simulation:true,payment:'not_connected',...r,factory:facName(r.chosen),bids:undefined,history:undefined,messages:undefined},null,2));
 case 'export':return download('ForgeLane-session.json',JSON.stringify({simulation:true,...db},null,2));
 case 'reset':return modal('重置当前浏览器演示？',`<p>本地添加的工厂、询价、留言和收藏将被删除。请先导出需要保留的本地记录。</p><div class="actions">${btn('export','导出','outline')}${btn('confirm-reset','确认重置','solid')}${btn('close','取消','outline')}</div>`);
 case 'confirm-reset':clearScan();db=initial();active='';role=LAB?'Ops':'Buyer';resetFilters();save('Demo reset');return go(LAB?'work':'catalog');
 case 'add':return modal('登记工厂',`<form data-form="add">${field('name','演示工厂代号','','required')+field('city','所在城市','','required')+field('process','主要工艺','','required')}<label>品类<select name="cat">${types.map(c=>opt(c,c)).join('')}</select></label>${submit('加入待审队列')}</form>`);
 case 'verify':return modal('工厂核验',`<p>${e(facName(x))} · 仅演练</p><form data-form="verify" data-id="${x}">${['主体和签约授权已核对','生产能力和图纸已核对','样品和售后责任人已核对'].map(t=>`<label class="tick"><input type="checkbox" required>${t}</label>`).join('')}${field('ref','审核记录编号','','required minlength="2"')}${submit('标记审核通过')}</form>`)
 default:return scanAction(a,x)
 }
}
function formSubmit(form){
 const v=Object.fromEntries(new FormData(form)),r=request(),kind=form.dataset.form;
 Language.canonical(form,v);
 for(const input of form.querySelectorAll('[required]'))if(input.type!=='checkbox'&&input.value.trim().length<Math.max(1,input.minLength)){input.focus();throw Error('Please complete the field · 请填写有效内容')}
 switch(kind){
 case 'dispatch4':return sendDemo(form);
 case 'area4':return setArea(form,v);
 case 'pick4':return changeProduct(form.dataset.index===''?null:+form.dataset.index,v.sku);
 case 'fit':return fitRequest(v);
 case 'plan':return addRoom(form);
 case 'import':return importLines(v.rows,false);
 case 'basket':return createProject(form);
 case 'approveall':return approveAll(r,v.ref);
 case 'search':if(page!=='saved'||form.matches('.shop-search'))page='catalog';search=v.q.trim();category=cats[0];filters={};return refresh();
 case 'filter':filters=v;return refresh();
 case 'request':{
  while(db.requests.some(t=>t.id==='RFQ-'+db.next))db.next++; const x={...v,qty:Number(v.qty),id:'RFQ-'+db.next++,stage:'review',buyerOK:false,invites:[],bids:[],events:[],messages:[]};
  record(x,role,'Created request',x.sku);db.requests.unshift(x);active=x.id;save('RFQ saved for review');return go('work')}
 case 'approve':FL.step(r,db.fs,role,'Release RFQ',v.ref);return commit('已在本机生成邀请');
 case 'bid':queueTab='all';FL.bid(r,db.fs,{...bidValues(v,r),id:r.id,sku:r.sku,factory:factoryID,unit:product(r.sku).unit,basis:'USD_EXW'});return commit('回标已保存 · 仅本机演示');
 case 'step':FL.step(r,db.fs,role,form.dataset.act,v.ref,role==='Factory'?factoryID:(v.outcome||''),v);return commit('Saved · 已记录');
 
 case 'chat':r.messages.push({id:form.dataset.id,text:v.body.trim(),by:role,at:new Date().toISOString()});record(r,role,'Message saved',form.dataset.id);save();render();return chat(form.dataset.id);
 case 'add':if(db.fs.some(f=>f.name.toLowerCase()===v.name.trim().toLowerCase()))throw Error('已有同名工厂');
  db.fs.unshift({...v,id:'F'+Date.now().toString(36),initial:v.name.trim()[0],approved:false,proof:'',cats:[v.cat]});return commit('已登记，待核验');
 case 'verify':{const f=factory(form.dataset.id);f.proof=v.ref;f.approved=true;f.reviewedAt=new Date().toISOString();return commit('已通过演示核验')}
 }
}
document.addEventListener('click',ev=>{const button=ev.target.closest('[data-a]');if(button)try{act(button.dataset.a)}catch(err){report(err)}});
document.addEventListener('submit',ev=>{ev.preventDefault();try{formSubmit(ev.target)}catch(err){report(err)}});
function report(err){if(dialog.open){dialog.querySelector('.err')?.remove();let n=document.createElement('p');n.className='alert err';n.textContent=err.message;dialog.querySelector('.dialog-body').append(n);n.scrollIntoView()}else toast(err.message)}
dialog.addEventListener('click',ev=>{if(ev.target===dialog)dialog.close()});


// A project is a grouped set of RFQ lines. Quotes, samples and terms stay per line.
const optionsFor=(p,sel='')=>opt('','All matches',sel)+db.fs.filter(f=>eligible(f,p)).map(f=>opt(f.id,'Only '+f.name,sel)).join('');
const exampleCSV='sku,qty,unit\nW018,80,sheet\nB015,55,set\nC024,105,carton\nP128,600,each';
const linesFor=r=>r.project?db.requests.filter(x=>x.project===r.project):[r];
function listButton(p,short=false){
 const has=db.list.some(l=>l.sku===p.sku);
 return btn(has?'list':'addline:'+p.sku,has?'View list':'Add to list',(short?'addline':'outline')+(has?' added':''),has?'Check':'Plus')
}
function addline(sku){
 const p=product(sku);
 if(!p)return;
 const input=dialog.open?dialog.querySelector('[data-estimate="'+sku+'"] input'):null;
 if(input&&!input.reportValidity())return;
 const existing=db.list.find(l=>l.sku===sku);
 if(!existing)db.list.push({sku,qty:input?.valueAsNumber||p.moq,target:''});
 else if(input)existing.qty=input.valueAsNumber;
 save('Added to quote list · '+db.list.length);render();
 if(dialog.open)basket()
}
function sampleProject(){
 modal('A kitchen renovation',`<p>Four materials, one list. Compare factory bids for a sample project, or choose a specific maker for each item.</p>${exampleCSV.split('\n').slice(1).map(v=>{const [sku,q,u]=v.split(',');return `<div class="part">${summary(product(sku))}<b>${q} × ${u}</b></div>`}).join('')}
 <p class="note">Demo only. Items already in your list keep their quantities.</p>${btn('use-sample','Add sample to list','solid','ClipboardList')}`,false,'Project preview')
}
function importPanel(){
 modal('Import a material list',`<form data-form="import">
 <p class="note">Choose a CSV, or paste rows from a spreadsheet. Use the catalog SKU, an integer quantity and the exact unit. One line per SKU. This stays in this browser.</p>
 <label>Choose a file<input type="file" accept=".csv,.tsv,.txt,text/csv" id="csvfile"></label>
 <label>Paste rows<textarea name="rows" required rows="6" maxlength="20000" placeholder="${e(exampleCSV)}"></textarea></label>
 <div class="actions">${submit('Review list','ClipboardList')}${btn('template','CSV example','outline','Download')}</div></form>`,false,'Buyer / Quote list');
 $('#csvfile').onchange=async ev=>{const file=ev.target.files[0];if(!file)return;try{
 if(file.size>30000)throw Error('Choose a file under 30 KB.');
 const target=dialog.querySelector('textarea');target.value=await file.text()
 }catch(err){report(err)}}
}
function importLines(raw,sample){
 const lines=raw.replace(/^\uFEFF/,'').trim().split(/\r?\n/).map(l=>l.split(/[,\t]/).map(t=>t.trim().replace(/^"([^"]*)"$/,'$1')));
 if(lines[0]?.[0]?.toLowerCase()==='sku')lines.shift();
 const seen=new Set(),items=[],errors=[];
 for(let [rawSKU,q,unit,...other] of lines){
  const sku=rawSKU.toUpperCase(),p=product(sku);
  if(!p||!FL.integer(q)||unit?.toLowerCase()!==p.unit||other.length||seen.has(sku)){
   errors.push((sku||'Blank')+' — '+(!p?'unknown SKU':seen.has(sku)?'duplicate SKU':'use '+sku+',qty,'+p.unit));continue}
  seen.add(sku);items.push({sku,qty:Number(q),target:''})
 }
 if(errors.length||!items.length)throw Error(errors.slice(0,5).join(' · ')||'Add at least one line');
 for(const line of items){
  let old=db.list.find(x=>x.sku===line.sku);
  if(!old)db.list.push(line);
  else if(!sample)old.qty=line.qty
 }
 if(sample&&!db.draft.title)db.draft.title='Cedar Court kitchens';
 save();render();basket()
}
function basket(){
 const menu=btn('import','Import CSV','link','Upload')+btn('example','Try sample','link','Layers');
 if(!db.list.length)return modal('Quote list',`<div class="empty">${ico('ClipboardList',35)}<p>Add products or start with a sample project.</p><div class="actions center">${btn('home','Browse catalog','solid')}${btn('new','Single RFQ','outline')}</div></div><div class="actions center">${menu}</div>`);
 modal('Quote list · '+db.list.length,`<form data-form="basket" class="project-list">
 <div class="listmenu">${btn('home','Catalog','link','LayoutGrid')}${menu}</div>
 ${field('title','Project name',db.draft.title,'required maxlength="70" placeholder="Project or site alias"')}
 <div class="parts">${db.list.map((l,i)=>{const p=product(l.sku);return `<div class="draftrow">
 <div class="line">${summary(p,p.spec+' · '+p.finish+' · MOQ '+p.moq)}${ib('remove:'+l.sku,'Trash2','Remove '+p.name)}</div>
 <div class="linefields"><label>Qty · ${p.unit}<input name="qty${i}" type="number" min="1" max="9999999" required value="${e(l.qty)}"></label>
 <label>Invite<select name="target${i}">${optionsFor(p,l.target)}</select></label></div>
 </div>`}).join('')}</div>
 <label>Message for invited factories<textarea name="notes" maxlength="450" placeholder="Add a sample question or drawing reference">${e(db.draft.notes)}</textarea></label>
 <p class="note">Each factory sees its own invited lines in this demo. No external invitations, orders or payments.</p>
 <div class="list-value"><span>Estimated goods total</span><output></output><small>Freight and duties excluded</small></div>
 <div class="stickybar">${submit('Submit for review','ClipboardList')}</div></form>`,true,'Buyer  /  Project sourcing');
 const form=dialog.querySelector('form');
 const total=()=>{
  const value=db.list.reduce((sum,l,i)=>sum+(form.elements['qty'+i].validity.valid?form.elements['qty'+i].valueAsNumber:NaN)*Math.round(product(l.sku).price*100),0);
  form.querySelector('.list-value output').textContent=Number.isFinite(value)?money(value/100):'—'
 };
 total();
 form.oninput=()=>{
  total();
  const vals=new FormData(form);db.draft={title:vals.get('title'),notes:vals.get('notes')};
  db.list.forEach((l,i)=>{l.qty=vals.get('qty'+i);l.target=vals.get('target'+i)});save()
 }
}
function createProject(form){
 if(role!=='Buyer'||!db.list.length)throw Error('Empty list');
 form.oninput();
 const created=[],project='PRJ-'+Date.now().toString(36).toUpperCase();
 for(const l of db.list){
  if(!FL.integer(l.qty)||!product(l.sku)||!FL.candidates(l,db.fs).length)throw Error('Check quantity and invited factories for '+l.sku);
  while(db.requests.some(t=>t.id==='RFQ-'+db.next))db.next++;
  const x={...db.draft,...l,project,qty:Number(l.qty),id:'RFQ-'+db.next++,stage:'review',buyerOK:false,invites:[],bids:[],messages:[],events:[]};
  record(x,role,'Project line created',l.sku);created.push(x)
 }
 db.requests.unshift(...created);active=created[0].id;db.list=[];db.draft={title:'',notes:''};save('Submitted for review · Demo');go('work')
}
function repeatRequest(r){
 for(const x of linesFor(r))if(!db.list.some(l=>l.sku===x.sku))db.list.push({sku:x.sku,qty:x.qty,target:x.chosen||x.target||''});
 db.draft.title||=(r.title+' · Repeat').slice(0,70);save();render();basket()
}
function progress(r){
 const b=role==='Buyer',st=['review','open','sample','draft','confirmed','accepted','case','resolved'].indexOf(r.stage);
 const labels=b?['Review','Bids','Sample','Terms','Accept','Support']:['核验','回标','样品','条款','验收','售后'];
 let current=[0,1,2,3,4,4,5,5][st];
 return `<ol class="pathline">${labels.map((l,i)=>`<li class="${i<current||(i===4&&st===5)||(i===5&&st===7)?'done':i===current?'now':''}">${l}</li>`).join('')}</ol>`
}
function metricsFor(x){
 const bids=compare(x,db.fs).filter(t=>t.total!==null);
 const best=x.order||bids.find(t=>t.factory===x.chosen)||bids[0];
 return {bids,best,held:x.bids.length-bids.length}
}
function projectBox(r){
 const b=role==='Buyer',rows=linesFor(r);
 if(role==='Factory')return '';
 if(!r.project)return '';
 let sum=0,priced=0,flags=0;
 const lines=rows.map(x=>{
  const p=product(x.sku),{bids,best,held}=metricsFor(x);
  if(best){sum+=best.total;priced++}flags+=held;
  return `<button type="button" data-a="line:${x.id}" class="projectrow ${r===x?'chosen':''}">${photo(p,'tiny')}<div><b>${e(p.name)}</b><small>${qty(x.qty)} × ${p.unit} · ${bids.length} ${b?'matching':'份可比报价'}</small></div><div><b>${best?money(best.total/100):'—'}</b><small>${e(b?label(x):zhLabels[FL.steps.indexOf(x.stage)])}</small></div></button>`
 }).join('');
 return `<section class="projectbox"><div class="line"><div class="eyebrow">${b?'Project list':'整单进度'} · ${rows.length}</div>${btn('projectcsv',b?'Export list':'整单导出','link','Download')}</div>
 ${lines}<div class="rollup"><div>${b?'Priced lines':'已有可比报价'} · ${priced}/${rows.length} &nbsp; ${b?'Flagged bids':'异常报价'} · ${flags}</div><b>${priced?money(sum/100):'—'}</b></div>
 <div class="note">${b?'USD EXW · Selected or lowest matching price per line. Unpriced lines excluded.':'美元出厂货值。取已选报价或该行最低可比价。缺价行不计入。'}</div>
 ${role==='Ops'&&rows.filter(x=>x.stage==='review').length>1?btn('batchreview','核验整张清单','solid','ListChecks'):''}</section>`
}
function reviewAll(r){
 const rows=linesFor(r).filter(t=>t.stage==='review');
 modal('整单核验',`<p class="note">逐条核对品类、计量单位、备注及定向邀请。确认后仅建立本地演示邀请。</p>
 <form data-form="approveall">${rows.map(x=>`<div class="reviewrow">${summary(product(x.sku),x.qty+' × '+product(x.sku).unit+' · '+FL.lineSpec(x))}
 <p class="note">${e(x.notes)} · ${e(FL.candidates(x,db.fs).map(f=>f.name).join(' / ')||'无匹配工厂')}</p><label class="tick"><input type="checkbox" required>本行参数和邀请名单已核对</label></div>`).join('')}
 ${field('ref','买家及本批核验编号','','required minlength="2" placeholder="DEMO-REVIEW-01"')}
 ${submit('确认并生成本地邀请','Check')}</form>`,true,r.project)
}
function approveAll(r,ref){
 if(role!=='Ops'||!r.project)throw Error('Review required');
 const rows=linesFor(r).filter(t=>t.stage==='review');
 const staged=structuredClone(rows);
 for(const x of staged)FL.step(x,db.fs,role,'Release RFQ',ref);
 staged.forEach((x,i)=>Object.assign(rows[i],x));commit('本地邀请已生成')
}
function projectCSV(r){
 const lines=[['project','rfq','sku','qty','unit','stage','matched','flagged','factory','basis','goods_USD','selection'],...linesFor(r).map(x=>{
  const {bids,best,held}=metricsFor(x);return [x.project,x.id,x.sku,x.qty,product(x.sku).unit,label(x),bids.length,held,best?facName(best.factory):'','USD_EXW',best?(best.total/100).toFixed(2):'',x.chosen?'Selected':best?'Lowest comparable':'Unpriced']
 })];
 download(r.project+'.csv','\uFEFF'+lines.map(l=>l.map(csvCell).join(',')).join('\r\n'),'text/csv;charset=utf-8')
}


function specDiff(r,t){
 const expected=FL.lineSpec(r).split('|'),offered=t.spec.split('|');
 const diffs=expected.map((val,i)=>val.trim().toLowerCase()!==(offered[i]||'').trim().toLowerCase()?`<div class="diff"><del>${e((offered[i]||'—').trim())}</del> · ${e(val.trim())} ${role==='Buyer'?'required':'为所需规格'}</div>`:'').join('');
 return diffs
}
function protection(r){
 if(r.stage==='draft')return '';
 const b=role==='Buyer',value=r.funds||'none';
 const states={none:['No hold','未模拟锁款'],held:['On hold','已模拟锁款'],frozen:['Frozen for review','争议冻结'],released:['Released','已模拟放款'],refunded:['Returned to buyer','已模拟退回买家']};
 let action='';
 if(b&&r.stage==='confirmed'&&!r.funds)action=btn('funds:hold','Simulate hold','outline small','LockKeyhole');
 if(b&&r.stage==='accepted'&&value==='held')action=btn('funds:release','Simulate release','outline small','Check');
 return `<div class="funds"><div class="line"><strong>${b?'Payment simulation':'付款演练'}</strong>${pill(states[value][b?0:1],value==='frozen'?'warn':'gray')}</div>
 <p class="note">${b?'No money moves. A demo hold freezes if an issue is opened before release.':'无真实资金。模拟锁款后如在放款前发起争议，将冻结至买家确认处理方案。'}</p>${action}</div>`
}
function exampleQuote(r,id){
 const p=product(r.sku),k=r.invites.indexOf(id);
 if(r.fit&&k===1)return FL.quote(r,id,1.89,19,p.moq,standard(p));
 return FL.quote(r,id,(p.price*(k===0?1:1+0.04*k)).toFixed(2),22+3*k,p.moq)
}
function fillExample(r){
 if(LAB||role!=='Factory'||!r.invites.includes(factoryID))return;
 const q=exampleQuote(r,factoryID);
 for(const k of ['price','moq','days','proof','spec'])dialog.querySelector('[name="'+k+'"]').value=q[k];dialog.querySelector('form').oninput?.()
}
function intakeCSV(r){
 const rows=[['id','title','sku','qty','buyerOK','buyerRef','notes','project','target','fit'],...linesFor(r).map(x=>[x.id,x.title,x.sku,x.qty,'no','',x.notes,x.project||'',x.target||'',x.fit?JSON.stringify(x.fit):''])];
 download('requests.csv','\uFEFF'+rows.map(row=>row.map(csvCell).join(',')).join('\r\n'),'text/csv;charset=utf-8')
}
function generateBids(r){
 if(LAB||role!=='Ops')throw Error('演示操作仅限运营');
 let n=0;
 for(const x of linesFor(r).filter(t=>t.stage==='open')){
  for(const id of x.invites)if(!x.bids.some(t=>t.factory===id)&&FL.eligible(factory(id),product(x.sku))){
   FL.bid(x,db.fs,exampleQuote(x,id));n++
  }
 }
 commit('已生成 '+n+' 份示例回标，未联系真实工厂')
}
function handoff(r){
 const b=role==='Buyer',f=role==='Factory';
 const rows=linesFor(r),pending=rows.some(x=>x.stage==='open'&&x.invites.some(i=>!x.bids.some(t=>t.factory===i)));
 let actions='';
 const to=(id,label,fid='')=>btn('handoff:'+id+':'+fid,label,'outline small','Users');
 if(role==='Ops')actions+=btn('intake','导出本地询价表','outline small','Download');
 if(!LAB&&role==='Ops'&&pending)actions+=btn('mockbids','补齐本项目模拟回标','solid small','FileText');
 if(!b)actions+=to('Buyer','查看买家视角');
 if(!f&&r.stage!=='review'){
  let next=r.chosen||r.invites.find(id=>!r.bids.some(t=>t.factory===id))||r.invites[0];
  if(next)actions+=to('Factory',b?'Factory view':'进入工厂视角',next)
 }
 if(b&&r.stage==='open'&&pending&&!LAB)actions+=to('Ops','Simulate bids as operator');
 if(b&&(['confirmed','accepted','resolved'].includes(r.stage)||r.inspection&&r.stage==='draft'))actions+=btn('repeat','Repeat inquiry','outline small','Repeat2');
 if(!actions)return '';
 return `<section class="handoff"><div class="eyebrow">${b?'Demo controls':'演练操作'}</div><div class="actions">${actions}</div>
 ${!LAB&&role==='Ops'&&pending?'<small>模拟回标仅补空位，保留工厂已填的报价。询价与报价仅在本浏览器中演练。</small>':''}</section>`
}
render()
if(!LAB&&new URLSearchParams(location.search).get('demo')==='fit')fitDemo()
if(!LAB&&liveStudio){const demo=new URLSearchParams(location.search).get('demo');if(demo==='plan'||spaces.some(x=>x.id===demo))sourceSample(demo);if(demo==='rooms')showRooms();const n=Number(new URLSearchParams(location.search).get('space'));if(Number.isInteger(n)&&n>0&&n<spaces.length)pickScene(n);if(demo==='messages')location.href='workspace.html?view=chat';if(demo==='studio'||n>0)$('#dropzone')?.scrollIntoView({block:'start'});if(demo==='catalog')$('#catalog').scrollIntoView({block:'start'})}
