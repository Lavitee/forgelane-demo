'use strict';
(()=>{
const $=sel=>document.querySelector(sel),root=$('#portal'),dlg=$('dialog');
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=(k,size=19)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">${glyphs[k]||''}</svg>`;
const btn=(key,label,i='',c='',disabled=false)=>`<button type="button" class="btn ${c}" data-x="${esc(key)}" ${disabled?'disabled':''}>${i?icon(i):''}${esc(label)}</button>`;
const usd=c=>(c/100).toLocaleString('en-US',{style:'currency',currency:'USD'}),number=n=>Number(n).toLocaleString('en-US');
const formatTime=n=>new Date(n).toLocaleString(Language.current==='zh'?'zh-CN':'en-US',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'});
const dt=n=>`<time data-verbatim data-stamp="${Number(n)}">${formatTime(n)}</time>`;
document.addEventListener('fl-language',()=>{for(const el of document.querySelectorAll('time[data-stamp]'))el.textContent=formatTime(Number(el.dataset.stamp))});
const field=(key,label,value='',extra='',type='text')=>`<label>${esc(label)}<input type="${type}" name="${key}" value="${esc(value)}" ${extra}></label>`;
const qty=(key,label,n='',max=9999999)=>field(key,label,n,'required min=1 max='+max+' step=1 inputmode=numeric','number');
const price=(n='')=>field('price','美元单价 · EXW',n,'required min=0.01 max=999999.99 step=0.01 inputmode=decimal','number');
const area=(k,l,t='',max=1100,req=false)=>`<label>${esc(l)}<textarea name="${k}" maxlength="${max}" ${req?'required':''}>${esc(t)}</textarea></label>`;
const submit=t=>`<p class="error" role="alert"></p><button class="btn primary" type="submit">${esc(t)}</button>`;
const flag=(t,c='')=>`<span class="pill ${c}">${esc(t)}</span>`;
const logo=`<a class="brand" href="index.html"><img width="31" height="33" src="assets/mark.svg?v=16" alt="">ForgeLane</a>`;
const tip=(t,c='')=>`<p class="tip ${c}">${t}</p>`;
const empty=(i,t,p,button='')=>`<section class="empty">${icon(i,30)}<h3>${t}</h3><p>${p}</p>${button}</section>`;
let data,me,maker=false,admin=false,screen='home',query='',category='',notice,busy=false,offline=false,current=null,version=-1,initial=true;
const word=(en,zh)=>maker?zh:en;
const drafts=new Map();
const deals=()=>data.deals.filter(d=>d.kind==='rfq'),groups=()=>[...new Set(deals().map(d=>d.batch))];
const find=id=>data.deals.find(t=>t.id===id),offers=id=>data.offers.filter(b=>b.deal===id),latest=id=>offers(id)[0];
const badge=n=>n?' <em>'+n+'</em>':'';
const shortId=id=>'RFQ · '+id.slice(0,7).toUpperCase();
function notify(s){clearTimeout(notice);$('#status').textContent=s;notice=setTimeout(()=>$('#status').textContent='',4200)}
function dialog(title,html,kicker='ForgeLane',wide=false){
 current=null;delete dlg.dataset.watch;dlg.className=wide?'wide':'';
 dlg.innerHTML=`<div class="dtop"><div><small class="eyebrow">${esc(kicker)}</small><h2 tabindex="-1" id="title">${esc(title)}</h2></div>${Language.switcher()}<button class="close" aria-label="Close" type="button" data-x="exit">${icon('X')}</button></div>${html}`;
 dlg.querySelectorAll('[data-local-fields] input[type=text],[data-local-fields] textarea[name=spec]').forEach(el=>el.setAttribute('data-preset',''));
 if(!dlg.open){dlg.showModal();dlg.querySelector('#title')?.focus({preventScroll:true})}dlg.scrollTop=0
}
function shut(){current=null;dlg.close();dlg.innerHTML='';Conversation.previews(false)}
function locked(t){root.textContent=t}
const api=tour.run;
async function viewAs(key,room='',mode=''){
 shut();if(mode==='chat'&&!initial)Conversation.role(key!=='buyer');tour.role(key);me=data=null;screen='home';await sync(true);window.scrollTo(0,0);
 if(room&&find(room)){
  if(mode==='chat')chat(find(room));else viewBatch(find(room).batch)
 }
}
function switcher(){
 dialog('Switch role · 切换角色',`<p class="tip">Choose a sample participant. This demo runs in this tab. No messages or orders leave your device.</p>${tour.people.map(u=>`<button class="job" data-x="as:${u.id}"><span class="initial">${esc(u.name[0])}</span><span class="flex"><strong>${esc(u.name)}</strong><small>${u.kind==='buyer'?'Buyer · 买家':esc(u.trade)}</small></span>${me.id===u.id?icon('Check'):''}</button>`).join('')}<div class="actions end">${btn('resetDemo','Reset scenario · 重置演示','RefreshCcw')}</div>`,'Interactive demo')
}
function tourbar(){
 return `<div class="showbar"><div><a href="index.html" class="flbrand" aria-label="ForgeLane"><img src="assets/mark.svg?v=16" width="25" height="27" alt="">ForgeLane</a><a href="index.html">Shop</a><button data-x="as:buyer" class="${maker?'':'on'}">Buyers</button><button data-x="as:${tour.last}" class="${maker?'on':''}">Suppliers</button><button data-x="compare">Bids</button><a href="live.html?v=16" class="room-link"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 18H5a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h14a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3h-8l-5 4Z"/><path d="M7 9h10M7 13h6"/></svg>Live room</a><button class="navmore" type="button" data-more aria-label="More options" aria-expanded="false"><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button></div></div>`
}
async function sync(force=false){
 const step=++version;
 try{
  const d=await api();if(step!==version)return;
  const changed=JSON.stringify(data)!==JSON.stringify(d)||offline;
  const withQuotes=dlg.open&&dlg.dataset.watch;
  const newResponse=data?.offers&&d.offers.some(o=>!data.offers.some(prior=>prior.id===o.id));
  const newInquiry=data?.deals&&d.deals.some(x=>x.kind==='rfq'&&!data.deals.some(prior=>prior.id===x.id));
  offline=false;
  
  data=d;me=d.me;maker=me.kind==='maker';admin=me.kind==='owner';
  if(changed||force)render();
  if(withQuotes&&changed&&!busy){const pos=dlg.scrollTop;viewBatch(withQuotes);dlg.scrollTop=pos}
  if(!force&&!busy&&newResponse&&!maker)notify('New quote received · My RFQs');
  if(!force&&!busy&&newInquiry&&maker)notify('收到新的询价，请前往询价单查看。');
  if(initial){
   initial=false;
   const args=new URLSearchParams(location.search),p=FL.product(args.get('reference'));
   if(!maker&&p){requestForm({sku:p.sku,name:p.name,spec:FL.standard(p),unit:p.unit,qty:+args.get('qty')||p.moq})}
   else if(args.get('view')==='compare')viewBatch('Oak2401');
   else if(args.get('view')==='chat')chat(find('room0'));
   else if(args.get('view')==='quote')viewBatch('fresh')
  }
 }catch(err){
  if(step!==version)return;
  if(!me){locked(err.message);return}
  offline=true;const lamp=$('#connection');if(lamp)lamp.textContent=word('Reconnecting…','正在重连…')
 }
}
const heading=(title,actions='')=>`<div class="heading"><h2>${title}</h2><div class="actions">${actions}</div></div>`;
function render(){
 if(!me)return;
 const unread=data.deals.reduce((n,d)=>n+d.unread,0);
 const nav=[['home',word('Overview','首页'),'PanelsTopLeft'],['goods',word('Catalog','我的商品'),'Boxes'],['rfqs',word('My RFQs','询价单'),'FileText'],['messages',word('Messages','消息'),'MessagesSquare']];
 const focus=document.activeElement?.id,pos=focus==='query'?$('#query').selectionStart:0;
 root.innerHTML=`${tourbar()}<header><div class="wrap top">${logo}<nav>${nav.map(([id,t,i])=>`<button data-x="go:${id}" class="${screen===id?'here':''}">${icon(i)}${t}${id==='messages'?badge(unread):''}</button>`).join('')}</nav>
 <button class="who" aria-label="Switch role · 切换角色" data-x="profile"><span class="initial">${esc(me.name[0])}</span><span>${esc(me.name)}<small>${admin?'Owner · Buyer':word('Buyer','工厂管理员')}</small></span>${icon('ChevronDown',16)}</button></div></header>
 <main class="wrap"><div class="strap"><span>${icon('CirclePlay',16)} ${word('Sample data · Local only','工厂演示 · 仅本机可见')}</span><button data-x="profile" id="connection">${icon('RefreshCcw',15)} ${word('Switch role','切换角色')}</button></div>
 ${screen==='home'?overview():screen==='goods'?catalog():screen==='rfqs'?rfqs():inbox()}</main>
 <footer class="wrap">${word('USD · EXW pricing. Freight, duties and payment are handled separately.','报价采用美元出厂价。运费、关税及支付另行处理。')}${maker?'':'<a href="index.html">Open sample studio</a>'}</footer>`;
 Conversation.previews(screen==='messages');
 if(focus==='query'&&$('#query')){$('#query').focus();$('#query').setSelectionRange(pos,pos)}
}
function go(id){shut();screen=id;render();scrollTo(0,0)}
function overview(){
 const n=data.factories.length,waiting=deals().filter(d=>!d.closed&&!latest(d.id)).length;
 const core=maker?btn('edit','上传商品','Plus','light'):btn('ask','New RFQ','Plus','light');
 const secondary=maker?btn('go:rfqs','查看询价','FileText','ghost'):'<a class="btn ghost" href="index.html?demo=studio">'+icon('Layers')+'Room studio</a>';
 const stats=maker?[[waiting,'待报价','rfqs'],[data.goods.filter(g=>g.published).length,'已上架','goods'],[deals().filter(d=>latest(d.id)).length,'已回标','rfqs']]:[[n,'Active factories','goods'],[data.goods.length,'Sample listings','goods'],[groups().length,'RFQs','rfqs']];
 const pending=deals().filter(d=>!d.closed&&!latest(d.id));
 const head=maker?(waiting?'Pending quotes':'All caught up'):'Your sourcing desk';
 return `<section class="hero workHero ${maker?'maker':''}"><div><small class="eyebrow">${maker?'Supplier desk':'Buyer workspace'}　/　${esc(me.name)}</small>
 <h1><span>${head}</span>${maker&&waiting?' <b>'+waiting+'</b>':''}</h1>
 <p>${maker?'Review specifications and reply to buyers in your language.':'Collect quotes, compare terms and confirm specifications.'}</p>
 <div class="actions">${maker&&waiting?btn('show:'+pending[0].batch,'Review inquiry','FileText','primary'):maker?secondary:core}${maker?core:secondary}</div></div>
 <div class="room">${Lens.trigger('data-room',maker?'study':'kitchen','Enlarge room','lens-scene')}</div></section>
 <div class="stats">${stats.map(([n,label,key],i)=>`<button data-x="go:${key}">${icon((maker?['Clock','Boxes','FileCheck2']:['Factory','Package','FileText'])[i],20)}<span>${label}</span><strong>${n}</strong></button>`).join('')}</div>
 <div class="columns"><section>${heading(word('Recent RFQs','最近询价'),btn('go:rfqs',word('View all','查看全部'),'','link'))}${rfqRows(4)}</section>
 <section>${heading(word('Conversations','近期消息'),btn('go:messages',word('Inbox','全部消息'),'','link'))}${threads(4)}</section></div>
 ${!maker?`<section>${heading('Material studio','<a class="link" href="index.html?demo=rooms">Explore 15 rooms</a>')}<div class="rooms">${['kitchen','roomsB1','roomsA3'].map((src,i)=>`<a href="index.html?space=${[0,8,6][i]}"><span class="scene-window"><img src="assets/${src}.webp" alt=""></span><b>${['Kitchen','Patio','Laundry'][i]}</b></a>`).join('')}</div>${tip('Choose a reference piece and select Try RFQ to test a sample quote request.')}</section>`:''}`
}
function productArtwork(g){
 if(g.picture||g.verbatim||!/^g[0-5]$/.test(g.id))return '';
 return ['oak','m11','m42','m32','m31','m16'][Number(g.id[1])];
}
function listingSource(g){
 const key=productArtwork(g);if(key)return 'assets/products/card/'+key+'.webp?v=16';
 return g.picture?.startsWith('data:image/jpeg;base64,')?g.picture:g.scene?'assets/'+g.scene+'.webp':''
}
function listingSlide(g){
 const key=productArtwork(g);if(key)return {title:g.name,caption:g.spec+' · Studio render',preview:listingSource(g),source:'assets/products/zoom/'+key+'.webp?v=16',render:true};
 return g.picture?{title:g.name,caption:g.spec,preview:g.picture,source:g.picture}:Lens.room(g.scene,g.name,g.spec)
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-listing],[data-room]');if(!b)return;
 if(b.dataset.room)return Lens.open([Lens.room(b.dataset.room,maker?'Study':'Kitchen','ForgeLane')]);
 const items=b.closest('.cardwrap')?Array.from($('#catalog').querySelectorAll('[data-listing]'),el=>data.goods.find(g=>g.id===el.dataset.listing)):[data.goods.find(g=>g.id===b.dataset.listing)];
 Lens.open(items.map(listingSlide),items.findIndex(g=>g.id===b.dataset.listing))
});
function listing(g){
 const url=listingSource(g);
 return url?`<img class="picture" ${productArtwork(g)?'data-model="true"':''} ${!productArtwork(g)&&!g.picture&&g.scene?'data-room-art="'+esc(g.scene)+'"':''} loading="lazy" src="${esc(url)}" alt="${esc(g.name)}">`:`<div class="picture placeholder">${icon('Package',38)}<span>${esc(g.cat)}</span></div>`
}
function catalog(){
 return heading(word('Factory catalog','我的商品'),maker?btn('edit','上传商品','Plus','primary'):btn('ask','New RFQ','Plus','primary'))+
 `<div class="filter"><label>${icon('Search')}<input id="query" type="search" aria-label="Search" value="${esc(query)}" placeholder="${word('Search products, companies or specs','搜索商品或规格')}"></label>
 <select aria-label="Category" id="cat"><option value="">${word('All categories','全部品类')}</option>${[...new Set(data.goods.map(g=>g.cat))].map(t=>`<option value="${esc(t)}" ${t===category?'selected':''}>${esc(t)}</option>`).join('')}</select></div>
 <div id="catalog">${cards()}</div>${!maker?heading('Your suppliers')+factoryRows():''}`
}
function cards(){
 const list=data.goods.filter(g=>(!category||category===g.cat)&&[g.name,g.spec,g.cat,g.company,g.city].map(Language.both).join(' ').toLowerCase().includes(query.trim().toLowerCase()));
 return list.length?`<section class="grid">${list.map(g=>`<div class="cardwrap"><button class="card" data-x="item:${g.id}"><span class="listing-window">${listing(g)}</span><small>${esc(g.cat)} · ${esc(g.company)}</small><h3 ${g.verbatim?'data-verbatim':''}>${esc(g.name)}</h3><b>${usd(g.price)} / ${esc(g.unit)}</b><p>MOQ ${number(g.moq)} · ${g.days} ${word('days','天')} ${maker&&!g.published?'· 未上架':''}</p></button>${listingSource(g)?Lens.trigger('data-listing',g.id,word('Enlarge photo','查看大图')):''}</div>`).join('')}</section>`:
 empty('Package',word('No matching listings','暂无匹配商品'),word('Only products published by active factories appear here.','上传真实的产品照片和规格，发布后可供受邀买家询价。'),maker?btn('edit','上传商品','Plus'):btn('reset','Clear filters'))
}
function factoryRows(){
 return data.factories.map(f=>`<div class="member"><div class="initial">${esc(f.name[0])}</div><div class="flex"><b>${esc(f.name)}</b><small>${esc(f.city)} · ${esc(f.trade)}</small></div><div class="actions">${btn('talk:'+f.id,'Message','MessageCircle','small')+btn('ask:'+f.id,'Request quote','','small')}</div></div>`).join('')||empty('Factory','No active factories','A supplier appears here after accepting the invitation.','')
}
function item(g){
 dialog(g.name,`<div class="item">${listingSource(g)?`<button type="button" class="lens-detail" data-listing="${g.id}" aria-label="${word('Enlarge photo','查看大图')}">${listing(g)}${Lens.hint()}</button>`:listing(g)}<div><h3>${usd(g.price)} / ${esc(g.unit)}</h3><p>EXW · MOQ ${number(g.moq)} · ${g.days} ${word('production days','生产天数')}</p><p class="spec" ${g.verbatim?'data-verbatim':''}>${esc(g.spec)}</p><small>${esc(g.company)} · ${esc(g.city)}</small></div></div>
 <div class="actions end">${maker?btn('toggle:'+g.id,g.published?'下架':'上架')+btn('edit:'+g.id,'编辑商品','Pencil','primary'):btn('talkitem:'+g.id,'Ask factory','MessageCircle')+btn('askitem:'+g.id,'Request quotes','FileText','primary')}</div>`,g.cat,true);
 if(productArtwork(g))Lens.original(dlg.querySelector('.picture'),listingSlide(g))
}
function edit(g={}){
 dialog(g.id?'编辑商品':'上传商品',`<form ${g.verbatim?'':'data-local-fields'} data-form="product" data-id="${g.id||''}" data-updated="${g.updated||''}">
 <label class="upload"><span>${icon('Upload')} 上传商品照片 · 选填</span><small>JPG、PNG、WebP · 12 MB 以内，上传前压缩</small><input type="file" id="file" accept="image/jpeg,image/png,image/webp"><img id="preview" ${g.picture?'src="'+esc(g.picture)+'"':'hidden'} alt="商品预览"></label>
 ${field('name','商品名称（建议中英文）',g.name,'required maxlength=110')}
 <div class="pair">${field('cat','品类',g.cat,'required maxlength=80 list=cats')}<datalist id="cats">${Object.values(FL.groups).flat().map(t=>'<option>'+esc(t)+'</option>').join('')}</datalist>${field('unit','计价单位',g.unit||'piece','required maxlength=30')}</div>
 ${area('spec','规格、材质、尺寸与表面处理',g.spec,1200,true)}
 <div class="trio">${price(g.price?g.price/100:'')+qty('moq','起订量',g.moq)+qty('days','生产天数',g.days,730)}</div>
 ${tip(g.id?'已发出的询价会保留当时的规格。':'只在此浏览器中模拟上架。请使用示例资料，照片不会上传。')}
 ${submit(g.id?'保存修改':'模拟发布商品')}</form>`,'工厂目录')
}
async function imageData(f){
 if(f.size>12582912||!['image/jpeg','image/png','image/webp'].includes(f.type))throw Error('请选择 12 MB 以内的 JPG、PNG、WebP 照片。');
 const img=await createImageBitmap(f),canvas=document.createElement('canvas'),s=Math.min(1,2560/Math.max(img.width,img.height));
 canvas.width=Math.max(1,Math.round(img.width*s));canvas.height=Math.max(1,Math.round(img.height*s));
 const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);img.close();
 for(const q of [.95,.91,.87,.81,.76,.70]){const result=canvas.toDataURL('image/jpeg',q);if(result.length<2300000)return result}
 const reduced=document.createElement('canvas');reduced.width=Math.round(canvas.width*.72);reduced.height=Math.round(canvas.height*.72);
 const out=reduced.getContext('2d');out.imageSmoothingQuality='high';out.drawImage(canvas,0,0,reduced.width,reduced.height);
 return reduced.toDataURL('image/jpeg',.85)
}

function requestForm(g={},only='',question=false){
 const ref=g.sku&&FL.product(g.sku);
 const key=ref&&(ref.design==null?'f'+(ref.idx+1):'m'+(ref.design+1));
 const all=ref?tour.matches(ref):data.factories.filter(f=>!question||f.id===(only||g.maker));
 const selected=only||g.maker;
 if(!all.length)return dialog('Connect a factory',empty('Users','No active supplier','Wait for a factory to accept its invitation, then return to this specification.',admin?btn('invite','Invite a factory','Plus','primary'):btn('exit','Close')));
 dialog(question?'Ask '+all[0].name:'New quote request',`<form ${g.verbatim?'':'data-local-fields'} data-form="${question?'contact':'request'}" data-nonce="${crypto.randomUUID()}">
 ${ref?`<aside class="rfq-review" data-reference="${esc(ref.sku)}">
   <img width="88" height="88" src="assets/look/tile/${key}.webp?v=16" alt="">
   <div><small>${esc(ref.sku)} · USD</small><strong>${esc(ref.name)}</strong><span>${esc(ref.finish)}</span> · <span>${esc(ref.spec)}</span></div>
   <div class="rfq-total"><small>Estimated goods total</small><output></output><small>Freight and duties excluded</small></div>
  </aside>`:''}
 ${field('title',question?'Subject':'Item / project',g.name||'','required maxlength=120')}
 ${area('spec',question?'Specification or context':'Required specifications',g.spec||'',1600,true)}
 <div class="pair">${qty('qty','Quantity',g.qty||g.moq||1)+field('unit','Order unit',g.unit||'piece','required maxlength=30')}</div>
 ${question?area('body','Message','',1500,true):'<div class="invite-label"><b>Invite factories</b><span><span>Selected</span> <output data-picked>0</output> / '+all.length+'</span></div>'}
 <div class="pick">${all.map(f=>`<label><input type="checkbox" name="to" value="${f.id}" ${f.id===selected?'checked':''}><span>${esc(f.name)}<small>${esc(f.city)} · ${esc(ref?ref.cat:f.trade)}</small></span></label>`).join('')}</div>
 ${tip(question?'Use sample text. You can read this message in the factory view.':'Choose a sample factory. Switch to its view to submit a bid. Nothing is sent externally.')}
 ${submit(question?'Send in demo':'Send demo RFQ')}</form>`,question?'Direct conversation':'Buyer  /  Sample request',true);
 const form=dlg.querySelector('form');
 const update=()=>{
  const selected=form.querySelector('[data-picked]');
  if(selected)selected.textContent=form.querySelectorAll('[name=to]:checked').length;
  if(ref){
   const count=form.elements.qty;
   const applicable=count.validity.valid;
   form.querySelector('.rfq-total output').textContent=applicable?usd(Math.round(ref.price*100)*count.valueAsNumber):'—'
  }
 };
 if(ref){form.elements.qty.min=ref.moq;form.elements.unit.readOnly=true}
 form.oninput=update;update();
}
function rfqs(){return heading(word('My requests','询价收件箱'),maker?'':btn('ask','New RFQ','Plus','primary'))+rfqRows()}
function rfqRows(limit){
 return groups().slice(0,limit).map(k=>{
 const rows=deals().filter(d=>d.batch===k),d=rows[0],n=rows.filter(d=>latest(d.id)).length;
 return `<button class="job" data-x="show:${k}"><span class="jobicon">${icon('FileText',22)}</span><span class="flex"><small>${esc(maker?d.company:shortId(k))} · ${dt(d.created)}</small><strong ${d.verbatim?'data-verbatim':''}>${esc(d.title)}</strong><span>${number(d.qty)} × ${esc(d.unit)}</span></span>${flag(d.closed?word('Closed','已截止'):maker?n?'已回标':'待报价':n+' / '+rows.length+' quotes',!d.closed&&n?'green':'sand')}</button>`
 }).join('')||empty('FileText',word('No RFQs yet','暂无询价'),word('Invite active suppliers to bid on one shared specification.','买家发来的询价会显示在这里。'),maker?'':btn('ask','New RFQ','Plus'))
}
const valid=(d,b)=>b&&b.match&&b.moq<=d.qty&&d.peerState==='active';
const labelSpec=d=>`<div class="context"><b>${number(d.qty)} × ${esc(d.unit)} · USD / EXW</b><p class="spec" ${d.verbatim?'data-verbatim':''}>${esc(d.spec)}</p></div>`;
function viewBatch(k){
 const rows=deals().filter(d=>d.batch===k),d=rows[0];if(!d)return;
 const value=t=>valid(t,latest(t.id))?latest(t.id).price:Infinity;
 rows.sort((a,b)=>value(a)-value(b));
 const first=rows.find(t=>Number.isFinite(value(t))),count=rows.filter(t=>Number.isFinite(value(t))).length;
 const eligible=rows.filter(t=>Number.isFinite(value(t)));
 const fastest=eligible.length?Math.min(...eligible.map(t=>latest(t.id).days)):0;
 const comparison=!maker&&rows.length>1;
 const selection=dlg.dataset.watch===k&&dlg.querySelector('.bidSwitch [aria-pressed=true]')?.dataset.bid;
 const activeBid=rows.some(t=>t.id===selection)?selection:rows[0].id;
 const summary=comparison?`<div class="bidSwitch" role="group" aria-label="Compare quotes">${rows.map(t=>{
  const b=latest(t.id);
  return `<button type="button" aria-pressed="${t.id===activeBid}" data-bid="${esc(t.id)}"><span>${esc(t.company.split(' · ')[0])}</span><b>${valid(t,b)?usd(b.price*t.qty):b?'Review required':'Awaiting bid'}</b></button>`
 }).join('')}</div>`:'';
 const body=`${labelSpec(d)}<div class="heading"><h3>${word('Compare quotes','本厂报价')}</h3>${flag(d.closed?word('Closed','已截止'):word(count+' comparable','报价中'),d.closed?'sand':'green')}</div>
 ${!maker&&count>=2?`<div class="insight"><div><small>Lowest eligible total</small><strong>${usd(value(first)*d.qty)}</strong></div><div><small>Below next offer</small><strong>${usd((value(rows[1])-value(first))*d.qty)}</strong></div><div class="speed"><small>Shortest lead time</small><strong>${fastest} days</strong></div></div>`:''}
 ${summary}
 <div class="bidCollection${comparison?' multiple':''}">
 ${rows.map(t=>{
 const history=offers(t.id),b=history[0],ok=valid(t,b);
 return `<section data-bid-panel="${esc(t.id)}" class="offer ${!maker&&first===t&&count>1?'best':''}${activeBid===t.id?' chosen':''}"><div class="line"><b>${esc(t.company)}</b>${t.peerState!=='active'?flag(word('Unavailable','对方已暂停'),'sand'):b?flag(!ok?word('Review required','需复核'):!maker&&count>1&&first===t?'Lowest comparable':!maker&&count>1&&b.days===fastest?'Fastest lead time':word('Comparable','符合要求'),ok?'green':'sand'):flag(word('Awaiting bid','未报价'))}</div>
 ${b?`<div class="numbers"><div><small>${word('Unit price','单价')}</small><b>${usd(b.price)}</b></div><div><small>${word('Goods total','货值合计')}</small><b>${ok?usd(b.price*t.qty):'—'}</b></div><div><small>MOQ</small><b>${number(b.moq)}</b></div><div><small>${word('Lead time','生产周期')}</small><b>${b.days} ${word('days','天')}</b></div></div>
 ${!b.match?tip(word('Factory proposed a specification change.','与询价规格不同。'),'warning'):''}
 ${b.moq>t.qty?tip(word('Minimum exceeds the requested quantity.','起订量超过采购量。'),'warning'):''}
 <p class="spec" ${b.sample?'':'data-verbatim'}>${esc(b.notes)}</p><small>V${b.rev} · ${dt(b.created)}</small>
 ${history.length>1?`<details><summary>${word('Previous versions','历史版本')} (${history.length-1})</summary>${history.slice(1).map(o=>`<p>V${o.rev} · ${dt(o.created)} · ${usd(o.price)} · MOQ ${number(o.moq)} · ${o.days} ${word('days','天')} · ${o.match?word('As requested','规格一致'):word('Alternative','规格不同')}<br><span ${o.sample?'':'data-verbatim'}>${esc(o.notes)}</span></p>`).join('')}</details>`:''}`:''}
 <div class="actions">${btn('chat:'+t.id,word('Message','联系买家'),'MessageCircle','small')}${btn('quoteAs:'+t.id,word('Factory view','买家比价'),'Repeat2','small')}${maker&&!d.closed?btn('offer:'+t.id,b?'修改报价':'填写报价','Pencil','primary small',t.peerState!=='active'):''}</div></section>`
 }).join('')}</div>
 ${maker?tip('买家仅能看到您在此询价提交的报价和回复。请在提交前核对规格和计价单位。'):tip('Ranked by current EXW goods total for the same quantity. Only matching offers with an MOQ at or below your order quantity qualify. Verify specifications before ordering.')}
 <div class="actions end">${btn('show:'+k,word('Refresh quotes','刷新报价'),'RefreshCcw','small')}${!maker&&!d.closed?btn('end:'+k,'Close bidding','','small'):''}</div>`;
 dialog(d.title,body,word(shortId(k),d.company+' / 询价明细'),true);
 dlg.dataset.watch=k;
 if(comparison){
  const rail=dlg.querySelector('.bidSwitch');
  const choose=button=>{
   rail.querySelectorAll('button').forEach(el=>el.setAttribute('aria-pressed',String(el===button)));
   dlg.querySelectorAll('[data-bid-panel]').forEach(el=>el.classList.toggle('chosen',el.dataset.bidPanel===button.dataset.bid));
   rail.scrollLeft+=button.getBoundingClientRect().left-rail.getBoundingClientRect().left-(rail.clientWidth-button.offsetWidth)/2
  };
  rail.addEventListener('click',ev=>{const t=ev.target.closest('[data-bid]');if(t)choose(t)});
  choose(rail.querySelector('[aria-pressed=true]'))
 }
}
function offer(d){
 const b=latest(d.id);
 dialog(b?'修改报价':'提交报价',`${labelSpec(d)}<form data-form="offer" data-id="${d.id}" data-rev="${(b?.rev||0)+1}">
 <div class="trio">${price(b?b.price/100:'')+qty('moq','起订量',b?.moq||1)+qty('days','生产天数',b?.days||'',730)}</div>
 <label>规格核对<select name="match" required><option value="">请选择</option><option value="yes">完全符合询价要求</option><option value="no">有差异，提供替代方案</option></select></label>${area('notes','报价说明、有效期及差异（如有差异必填）',b?.notes||'')}
 ${tip('本次按每 '+esc(d.unit)+' 美元出厂价报价。提交后仅询价买家可见。修改将保留旧版本。')+submit('确认提交报价')}</form>`,d.title)
}
function threads(limit){
 const list=[...data.deals].sort((a,b)=>(b.lastTime||b.created)-(a.lastTime||a.created));
 return list.slice(0,limit).map(t=>`<button class="job" data-x="chat:${t.id}"><span class="initial">${esc(t.company[0])}</span><span class="flex"><strong>${esc(t.company)}</strong><small ${t.verbatim?'data-verbatim':''}>${esc(t.title)}</small><span class="clip" ${t.lastText?'data-verbatim':''} ${t.lastText&&(t.lastIncoming||t.sampleText)?'data-incoming="'+(maker?'factory':'buyer')+'"':''}>${esc(t.lastText||word('Open conversation','打开对话'))}</span></span><span><small>${dt(t.lastTime||t.created)}</small>${badge(t.unread)}</span></button>`).join('')||empty('MessagesSquare',word('No conversations yet','暂无对话'),word('Talk directly to a supplier from the catalog or a quote.','可在询价单中与买家单独沟通。'))
}
function inbox(){return heading(word('Messages','消息中心'),'<a class="btn primary" href="live.html?v=16">'+icon('MessagesSquare')+'实时联机</a>')+threads()}
function chat(d){
 if(!d)return;
 delete dlg.dataset.watch;
 dlg.className='conversation-shell';
 const key=me.id+'|'+d.id;
 dlg.innerHTML=Conversation.layout({d,deals:data.deals,b:latest(d.id),maker,draft:drafts.get(key)?.body||''});
 if(!dlg.open)dlg.showModal();
 dlg.scrollTop=0;
 const thread=current={id:d.id,rows:[],more:false,read:0,receipt:0};
 $('#posts').onscroll=()=>markRead(thread);
 const area=dlg.querySelector('textarea');
 if(area)area.oninput=e=>drafts.set(key,{body:e.target.value});
 Conversation.bind(dlg.querySelector('[data-conversation]'),maker,()=>chat(find(d.id)));
 dlg.querySelector('[data-x=exit]').focus({preventScroll:true,focusVisible:false});
 poll(thread)
}
function atBottom(box){return box.scrollHeight-box.clientHeight-box.scrollTop<45}
async function markRead(s){
 if(current!==s||s.marking||document.hidden||!atBottom($('#posts')))return;
 const last=s.rows.findLast(t=>!t.mine)?.id;if(!last||s.read>=last)return;
 s.marking=true;
 try{await api({action:'seen',id:s.id,last});s.read=last;sync()}catch{}finally{s.marking=false}
}
async function poll(s,older=false){
 if(current!==s||!s||document.hidden)return;
 if(s.loading){if(!older)s.again=true;return}
 s.loading=true;
 try{
  const r=await api(null,'?room='+s.id+(older?'&before='+s.rows[0].id:'&after='+(s.rows.at(-1)?.id||0)));
  if(current!==s)return;
  if($('#connected').textContent)$('#connected').textContent='';
  if(!s.rows.length||older)s.more=r.more;else if(r.more)s.again=true;
  const box=$('#posts');
  if(r.posts.length||r.receipt!==s.receipt||!box.innerHTML){
   const height=box.scrollHeight,top=box.scrollTop,stick=atBottom(box);
   s.rows=older?r.posts.concat(s.rows):s.rows.concat(r.posts);s.receipt=r.receipt;
   Conversation.paint(box,s.rows,maker,s.receipt,s.more);
   box.scrollTop=older?top+box.scrollHeight-height:stick?box.scrollHeight:top
  }
  markRead(s)
 }catch{if(s===current)$('#connected').textContent=word('Reconnecting…','正在重连…')}
 finally{s.loading=false;if(s.again){s.again=false;poll(s)}}
}
async function formSubmit(f){
 const a=f.dataset.form,id=f.dataset.id,fd=new FormData(f),v=Object.fromEntries(fd),payload={...v,action:a,id};
 Language.canonical(f,payload);
 if(a==='access')payload.pause=v.pause==='yes';
 if(a==='send'){
  const body=v.body.trim(),key=me.id+'|'+id,old=drafts.get(key);
  if(!body)throw Error(word('Enter a message','请填写消息'));
  const nonce=old?.nonce&&old.body.trim()===body?old.nonce:crypto.randomUUID();
  drafts.set(key,{body,nonce});f.elements.body.readOnly=true;
  try{
   await api({action:a,id,body,nonce});drafts.delete(key);f.elements.body.value='';const posts=$('#posts');if(posts)posts.scrollTop=posts.scrollHeight;
   if(current?.id===id)poll(current);sync()
  }finally{f.elements.body.readOnly=false}
  return
 }
 if(a==='request'||a==='contact'){
  payload.verbatim=!f.hasAttribute('data-local-fields')||!f.elements.spec.hasAttribute('data-preset')||f.elements.spec.value!==Language.translate(f.elements.spec.defaultValue);
  const ref=f.querySelector('[data-reference]');if(ref)payload.sku=ref.dataset.reference;
  payload.to=fd.getAll('to');if(!payload.to.length)throw Error('Select at least one factory');
  payload.nonce=f.dataset.nonce
 }
 if(a==='product'){
  const file=$('#file').files[0];if(file)payload.photo=await imageData(file);payload.updated=f.dataset.updated
 }
 if(a==='offer'){
  payload.rev=f.dataset.rev;payload.match=v.match==='yes';
  if(!payload.match&&!v.notes.trim())throw Error('请写明与询价要求的差异。')
 }
 const result=await api(payload);shut();
 
 if(a==='product')screen='goods';
 if(a==='request'||a==='offer')screen='rfqs';
 if(a==='contact')screen='messages';
 await sync(true);
 if(!me||offline)return;
 if(a==='contact'&&find(result.room))chat(find(result.room));
 if(a==='request')viewBatch(result.batch);
 if(a==='offer'&&find(id))viewBatch(find(id).batch);
 notify(({invite:'已保存名额，尚未发出邮件。',product:'商品已保存',request:'Demo RFQ ready',offer:'报价已提交',contact:'Message sent'})[a]||word('Saved','已保存'))
}
async function action(key){
 const [a,id]=key.split(':'),g=data?.goods?.find(t=>t.id===id),m=data?.members?.find(t=>t.id===id);
 switch(a){
 case 'go':return go(id);case 'reload':return sync(true);
 case 'exit':return shut();
 case 'reset':category=query='';return render();
 case 'profile':return switcher();
 case 'as':return viewAs(id);
 case 'answerAs':return viewAs(maker?'buyer':find(id).peer,id,'chat');
 case 'quoteAs':return viewAs(maker?'buyer':find(id).peer,id,'quotes');
 case 'compare':return viewAs('buyer','room0','quotes');
 case 'inboxTour':return chat(find('room0')||data.deals.find(t=>t.lastText)||data.deals[0]);
 case 'resetDemo':return dialog('Reset this demo?',`<p>Reload the sample RFQs and remove local changes to this workspace.</p><div class="actions end">${btn('exit','Cancel')+btn('doReset','Reset','RefreshCcw','primary')}</div>`);
 case 'doReset':return tour.reset();
 case 'item':return item(g);case 'edit':return edit(g);
 case 'toggle':await api({action:'toggle',id,publish:!g.published});shut();return sync(true);
 case 'ask':return requestForm({},id);
 case 'askitem':return requestForm(g);
 case 'talkitem':return requestForm(g,g.maker,true);
 case 'talk':return requestForm({},id,true);
 case 'convert':{const d=find(id);return requestForm({name:d.title,spec:d.spec,qty:d.qty,unit:d.unit},d.peer)}
 case 'show':await sync();if(me)viewBatch(id);return;
 case 'chat':return chat(find(id));case 'older':return poll(current,true);
 case 'offer':return offer(find(id));
 case 'end':return dialog('Close bidding?',`<form data-form="close"><input type="hidden" name="batch" value="${id}"><p>All offers and messages remain available. Suppliers will no longer be able to submit or revise bids for this request.</p>${submit('Confirm close')}</form>`)
 }
}
function report(e){
 const msg=e.message||word('Please retry','请重试'),error=$('dialog[open] .error')||$('.login .error');
 if(error)error.textContent=msg;else notify(msg)
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-x]');if(b&&!busy)action(b.dataset.x).catch(report)});
document.addEventListener('submit',async e=>{
 e.preventDefault();if(busy)return;
 const f=e.target,b=f.querySelector('[type=submit]');f.querySelector('.error').textContent='';busy=b.disabled=true;
 try{await formSubmit(f)}catch(err){report(err)}finally{busy=b.disabled=false}
});
document.addEventListener('input',e=>{if(e.target.id==='query'){query=e.target.value;$('#catalog').innerHTML=cards()}});
document.addEventListener('change',e=>{
 if(e.target.id==='cat'){category=e.target.value;$('#catalog').innerHTML=cards()}
 if(e.target.id==='file'&&e.target.files[0]){
  const img=$('#preview'),url=URL.createObjectURL(e.target.files[0]);img.onload=()=>URL.revokeObjectURL(url);img.src=url;img.hidden=false
 }
});
dlg.addEventListener('cancel',e=>{e.preventDefault();if(!busy)shut()});
let lastSync=0;
function tick(){
 if(document.hidden||!me)return;
 if(current)poll(current);
 if(!busy&&Date.now()-lastSync>=(screen==='messages'?3000:6000)){
  lastSync=Date.now();sync()
 }
}
document.addEventListener('visibilitychange',()=>{lastSync=0;tick()});
window.addEventListener('online',()=>{lastSync=0;tick()});
window.addEventListener('pageshow',e=>{if(e.persisted)sync(true)});
setInterval(tick,2000);sync(true);
})();
