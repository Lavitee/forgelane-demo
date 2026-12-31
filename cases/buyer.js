import {loadPhotos} from './store.js'
import {catalog} from '../v17/catalog.js'
import {api,preview,start,refresh,state,actions,forms,$,el,sheet,esc,t,en,icon,btn,brand,language,helper,foot,money,show,closeBtn,numberField,threadRows,labelThread,latest,notice,categories} from './common.js'
import {gallery,display,modelable} from './view.js'
const groups=new Map()
for(const p of catalog){
 const list=groups.get(p.card)||[];list.push(p);groups.set(p.card,list)
}
const popular=['P128','B015','F024','R051','C024','R026','T096','K025','B010','R036','R001','L060','C012','A101','R071','K032']
const rank=p=>popular.includes(p.sku)?popular.indexOf(p.sku):100
const base=[...groups.values()].map(a=>a[0]).sort((a,b)=>rank(a)-rank(b))
const key=p=>p.id||p.sku,title=p=>p.id?p.name:t(p.cn,p.name),unit=p=>p.id?t('件','unit'):t(p.cu,p.unit),spec=p=>p.id?p.spec:t(p.cs,p.spec)
const path=new URL(location.href)
const firstPage=innerWidth<720?8:12
let category='',term='',sort='',limit=firstPage,inventory=[],fav,chosen,loaded=false,initial=true
const find=id=>state.products.find(x=>x.id===id)||catalog.find(x=>x.sku===id)
const saved=t('收藏','Saved'),inbox=t('询价','Inquiries')
const heart=p=>btn('heart','Heart',fav.has(key(p))?t('移出收藏','Remove saved'):t('收藏商品','Save product'),key(p),'ico heart'+(fav.has(key(p))?' on':''))
const label=t('搜索商品、型号或尺寸','Search materials, SKU or size')
function frame(){
 el.innerHTML=`${helper()}<header class="buyerTop"><div class="wrap">
 ${brand}<form id="search" role="search"><input type="search" autocomplete="off" name="q" aria-label="${label}" placeholder="${label}"><button aria-label="${t('搜索','Search')}">${icon('Search')}</button></form>
 <nav>${language}<button data-act="cat" data-key="saved" aria-label="${saved}">${icon('Heart')}<span>${saved}</span></button><button data-act="inbox">${icon('MessageCircle')}<span>${inbox}</span> <b class="count"></b></button></nav>
 </div></header>
 <main class="wrap store"><nav id="categories" aria-label="${t('商品分类','Categories')}">${Object.entries({'':t('全部建材','All materials'),...categories}).map(([k,v])=>`<button data-act="cat" data-key="${k}">${v}</button>`).join('')}</nav>
 <div id="features">
 <div class="campaign"><article><img src="assets/kitchen.webp" alt="" fetchpriority="high"><div><small>FORGELANE / MATERIALS</small>
 <h1>${t('自然木色厨房','Warm oak kitchens')}</h1><button data-act="cat" data-key="kitchen">${t('查看厨房建材','Explore materials')} ${icon('ChevronRight',16)}</button></div></article>
 <article class="focus"><img src="${new URL('../v17/brass.webp',import.meta.url)}" alt=""><div><small>360° · 3D</small><h2>${t('缎面黄铜拉手','Satin brass pulls')}</h2><button data-act="model" data-key="P128">${icon('Boxes',17)} ${t('旋转看细节','Explore in 3D')}</button></div></article>
 </div></div>
 <aside class="sampleIntro"><span>${t('案例库 · 245 款 / 445 个规格，示例价不含税运','245 sample designs / 445 options · Sample EXW prices')}</span><button data-act="compare">${t('看报价对比','Compare quotes')} ${icon('ArrowRight',15)}</button></aside>
 <section id="browse"><div class="line"><h2 id="results"></h2><div class="filter">
 <button data-act="cat" id="clear">${t('清除','Clear')} ${icon('X',15)}</button><label>${icon('SlidersHorizontal',16)}<select id="sort" aria-label="${t('排序','Sort')}"><option value="">${t('推荐排序','Featured')}</option><option value="price">${t('价格从低到高','Price: low first')}</option><option value="moq">${t('起订量最低','Lowest MOQ')}</option></select></label></div></div>
 <div id="grid"></div><div id="more"></div></section>
 <div class="extra"><button data-act="inbox">${icon('MessageCircle')} ${t('查看询价与消息','Open inquiries')}</button><button data-act="compare">${icon('Table2')} ${t('对比收到的报价','Compare quotes')}</button></div>${foot()}</main>
 <nav class="mobileBar">${[['home','Store',t('选购','Shop')],['saved','Heart',saved],['inbox','MessageCircle',inbox],['compare','Table2',t('比价','Compare')]].map(([a,i,l])=>`<button data-act="${a}">${icon(i)}${l}</button>`).join('')}</nav>`
 $('#sort').onchange=e=>{sort=e.target.value;limit=firstPage;renderGrid()}
 $('#search input').onsearch=e=>{if(!e.target.value)actions.home()}
}
function card(p,index){
 const flag=modelable(p)?'3D':p.photos.length>=8?'360°':p.id?t('工厂上新','New'):t('示例','Sample')
 const id=esc(key(p))
 return `<article class="card"><button data-act="product" data-key="${id}" class="cardBody"><span class="photo"><img loading="${index<firstPage?'eager':'lazy'}" decoding="async" src="${esc(p.card||p.photos[0])}" alt="">${flag?`<span class="flag">${flag}</span>`:''}</span>
 <span class="productTitle">${esc(title(p))}</span>
 <span class="sub">${esc([p.id?'':t(p.cf,p.finish),spec(p)].filter(Boolean).join(' · '))}</span>
 <span class="rate"><strong>${money(p.price)}</strong> / ${esc(unit(p))}</span>
 <span class="minimum">${t('起订量','MOQ')} ${p.moq.toLocaleString()}${!p.id&&groups.get(p.card).length>1?t(' · 可选规格',' · Options'):''}</span></button>${heart(p)}</article>`
}
function renderGrid(){
 let shown=inventory.slice()
 if(category==='saved')shown=[...fav].map(find).filter(Boolean)
 else if(category==='kitchen')shown=shown.filter(x=>['hardware','wood','bath','surfaces','lighting'].includes(x.category))
 else if(category)shown=shown.filter(x=>x.category===category)
 if(term){
  const match=p=>[p.sku,p.spec,p.cn,p.name,p.cs,p.material,p.cm,p.finish,p.cf].join(' ').toLowerCase().includes(term.toLowerCase())
  shown=shown.map(p=>p.id?(match(p)?p:null):groups.get(p.card).find(match)).filter(Boolean)
 }
 if(sort)shown.sort((a,b)=>a[sort]-b[sort])
 $('#features').hidden=!!(category||term)
 $('#clear').hidden=!category&&!term
 $('#categories').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.key===category&&!term)))
 $('#results').innerHTML=esc(term||categories[category]||({saved,kitchen:t('厨房选材','Kitchen edit')})[category]||t('全部商品','All products'))+` <small>${shown.length}${t(' 款','')}</small>`
 $('#grid').innerHTML=shown.slice(0,limit).map(card).join('')||`<div class="empty">${category==='saved'?t('点商品上的爱心即可收藏','Tap the heart on a product to save it.'):!inventory.length?t('等待工厂上传第一件商品，发布后会自动出现在这里。','Waiting for your supplier to publish the first product. This page updates automatically.'):t('未找到商品，试试型号或尺寸。','No matches. Try a SKU or dimension.')}<button data-act="home">${t('浏览全部','Browse all')}</button></div>`
 $('#more').innerHTML=shown.length>limit?`<button data-act="more" class="outline">${t('查看更多','Load more')} ${icon('ChevronDown',17)}</button>`:''
}
actions.more=()=>{limit+=24;renderGrid()}
actions.cat=(k='')=>{category=k;term='';$('#search input').value='';limit=firstPage;renderGrid();window.scrollTo(0,0)}
actions.home=()=>{actions.cat('');$('#categories').scrollLeft=0}
actions.saved=()=>actions.cat('saved')
forms.search=v=>{term=v.q.trim();category='';limit=firstPage;$('#search input').blur();renderGrid();window.scrollTo(0,0)}
actions.heart=k=>{
 if(fav.has(k))fav.delete(k);else fav.add(k)
 localStorage.setItem('fl17-saved-'+state.me.id,JSON.stringify([...fav]))
 renderGrid();const h=$('#sheet .heart');if(h)h.outerHTML=heart(chosen)
}
function compareBody(){
 const list=state.threads.filter(x=>x.quotes.length).sort((a,b)=>a.sku.localeCompare(b.sku)||latest(a).price-latest(b).price)
 return list.map(x=>`<button class="quoteRow" data-act="thread" data-key="${esc(x.id)}"><strong>${esc(labelThread(x))} · ${esc(x.sku)}</strong><small>${esc(x.example&&x.spec.includes(' | ')?x.spec.split(' | ')[en?1:0]:x.spec)} · ${t('数量','Qty')} ${x.qty}</small>${x.quotes.map((q,i)=>{
 const delta=i?Math.round((q.price-x.quotes[i-1].price)*x.qty*100)/100:0
 return `<span class="round"><strong>${i===x.quotes.length-1?t('最新','Latest'):t('第 ','Round ')+(i+1)+t(' 轮','')} · ${money(q.price)} × ${x.qty} = ${money(q.price*x.qty)}</strong><small>MOQ ${q.moq} · ${q.days} ${t('天','days')} ${x.qty<q.moq?t('· 未达起订量','· Below MOQ'):''} ${delta? t(' · 较上轮',' · Change ')+(delta>0?'+':'−')+money(Math.abs(delta)):''}</small>${q.note?`<small>${esc(q.note)}</small>`:''}</span>`
 }).reverse().join('')}</button>`).join('')||`<p class="empty">${t('工厂报价后可在这里查看每次改价。','Supplier quotes and revisions appear here.')}</p>`
}
actions.compare=()=>show(`<div class="pad"><div class="line"><h2>${t('报价对比','Compare quotes')}</h2>${closeBtn()}</div><p>${t('按每次询价比较各轮货值。请另核对交期、起订量和税运条款。','Compare each quote at the requested quantity. Check MOQ, lead time, freight and tax separately.')}</p><div id="comparison">${compareBody()}</div></div>`,'small')
actions.model=k=>detail(k,'model')
actions.product=k=>detail(k)
async function detail(k,mode){
 const p=find(k);if(!p)return;if(p.id)await loadPhotos(p);chosen=p
 const variants=p.id?[]:groups.get(p.card)
 const rows=p.id?[[t('供应商','Supplier'),p.factoryName],['SKU',p.sku]]:[['SKU',p.sku],[t('材质','Material'),t(p.cm,p.material)],[t('饰面','Finish'),t(p.cf,p.finish)],[t('美规','US dimensions'),p.us],[t('安装与核对','Details'),t(p.cd,p.detail)]]
 show(`<div class="line detailHead"><span>${esc(categories[p.category]||categories.other)}</span>${closeBtn()}</div>
 <div class="detailGrid">${gallery(p)}<section class="facts"><div class="line"><h2>${esc(title(p))}</h2>${heart(p)}</div><div><span class="price">${money(p.price)}</span> / ${esc(unit(p))} · ${p.id?t('工厂参考价','Supplier price'):t('示例出厂价','Sample EXW')}</div>
 <p>${t('起订量','Minimum')} ${p.moq} ${esc(unit(p))}</p>
 <h3>${t('规格','Size & specification')}</h3><div class="variants">${variants.length?variants.map(v=>`<button aria-pressed="${p===v}" data-act="product" data-key="${v.sku}">${esc(spec(v))}</button>`).join(''):esc(p.spec)}</div>
 <dl>${rows.filter(a=>a[1]).map(([l,v])=>`<dt>${l}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
 <form id="rfq" class="stack">${numberField('qty',t('采购数量','Quantity'),p.moq)}
 <label>${t('询价要求','Requirements')}<textarea name="note" maxlength="2500" placeholder="${t('如收货邮编、样品、交期等','ZIP code, samples, lead time…')}"></textarea></label>
 <div class="stickyBuy"><span id="total">${money(p.price*p.moq)}</span><button class="primary">${t('模拟询价','Try inquiry')}${icon('ChevronRight',17)}</button></div>
 <small>${t('预估货值不含税运，提交后进入对话，不扣款。','Estimated subtotal excludes tax and freight. No charge.')}</small></form></section></div>`,'detail',title(p))
 const input=$('#rfq [name=qty]');input.min=p.moq
 input.oninput=()=>$('#total').textContent=money(input.value*p.price)
 display(mode??(p.photos.length>=8?'spin':0))
}
forms.rfq=async v=>{
 const p=chosen
 const r=await api('/threads',{productId:p.id||"sample-"+p.sku,sku:p.sku,name:p.id?p.name:"Sample / "+p.name+" · 示例 / "+p.cn,example:!p.id,qty:+v.qty,spec:[p.spec,p.finish,!p.id?p.unit:null,v.note.trim()].filter(Boolean).join(' · ').slice(0,5000),factoryId:p.factoryId})
 await refresh();actions.thread(r.id);notice(t('询价已存至本机案例','Inquiry saved in this browser'))
}
start(()=>{
 if(!loaded){fav=new Set(JSON.parse(localStorage.getItem('fl17-saved-'+state.me.id)||'[]'));frame();loaded=true}
 inventory=[...state.products,...base]
 $('.count').textContent=state.threads.length||''
 if($('#comparison'))$('#comparison').innerHTML=compareBody()
 if($('#rows'))$('#rows').innerHTML=threadRows(state.threads)
 renderGrid()
 if(initial){
  initial=false
  const sku=path.searchParams.get('sku')
  if(sku&&find(sku))detail(sku,path.searchParams.get('view')==='3d'&&modelable(find(sku))?'model':undefined)
 }
})

