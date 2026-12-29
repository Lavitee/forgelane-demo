'use strict';
const zhUnit=p=>({carton:'箱',each:'件',set:'套',piece:'件',panel:'张',roll:'卷',sheet:'张',pair:'对',length:'根',can:'桶',pack:'包',slab:'板',bundle:'捆',unit:'个',coil:'卷',kit:'套',tube:'支',box:'盒',bag:'袋'}[p.unit]||p.unit);
let queueTab='all',replyRows=null;
const mine4=x=>x.bids.find(t=>t.factory===factoryID);
const isDue=x=>x.stage==='open'&&!mine4(x);
const queueRows=()=>db.requests.filter(x=>x.invites.includes(factoryID));
const relevant4=x=>x.messages.filter(m=>m.id===factoryID);
function filterDesk(key){queueTab=key;render()}
function nextPending(){const a=queueRows().find(isDue);if(a){queueTab='all';active=a.id;go('work')}}
function factoryDesk(){
 const f=factory(factoryID),all=queueRows();
 const tabs=[['all','全部',()=>true],['todo','待回标',isDue],['sent','已回标',x=>!!mine4(x)],['talk','有对话',x=>relevant4(x).length>0]];
 const rows=all.filter(tabs.find(t=>t[0]===queueTab)[2]);
 const r=rows.find(x=>x.id===active)||rows[0];active=r?.id||'';
 const total=all.filter(isDue).length;
 return `<section class="vendor4"><div class="factory-banner"><div><div class="eyebrow">${ico('Factory',18)} 供应商工作台　/　演示</div>
 <h1>${e(f.name)}</h1><p>${ico('MapPin',16)} ${e(f.city)} · ${e(f.process)}</p></div>
 <label>切换演示工厂<select id="factory">${db.fs.map(x=>opt(x.id,x.name+(!x.approved?' · 待审核':''),factoryID)).join('')}</select></label></div>
 <div class="line queue-head"><h2>询价收件箱</h2><div class="queue-tabs">${tabs.map(([id,name,test])=>btn('queue4:'+id,name+' '+all.filter(test).length,'chip '+(id===queueTab?'selected':''))).join('')}</div></div>
 ${r?`<div class="desk vendorgrid"><aside>${rows.map(x=>{
  const p=product(x.sku);return `<button data-a="open:${x.id}" class="request r4 ${x.id===r.id?'focus':''}">
  <span class="line"><small>${x.id}</small>${pill(isDue(x)?'待回标':x.stage==='open'?'已回标':zhLabels[FL.steps.indexOf(x.stage)],isDue(x)?'warn':'gray')}</span>
  <b>${e(p.zh.split(' · ')[0])} · ${qty(x.qty)} ${zhUnit(p)}</b><small>${e(x.title)}</small>${relevant4(x).length?' <small>有对话</small>':''}</button>`
 }).join('')}</aside><div class="maincol factory-card">${factoryLine(r)}
 <div class="actions return4">${btn('handoff:Buyer:','查看买家比价页','outline','Eye')}${total&&!isDue(r)?btn('bidnext','处理下一条询价','solid','Inbox'):''}</div>
 </div></div>`:empty(all.length?'本分组暂无记录':'这家工厂还没有收到邀请',all.length?btn('queue4:all','全部询价','solid'):btn('role:Buyer','返回买家端','outline'))}
 <p class="privacy4">${ico('LockKeyhole',16)} 当前视图只列出本厂受邀的询价。演示角色共用本机数据，不会对外发信。</p></section>`
}
function factoryLine(r){
 const p=product(r.sku),old=mine4(r),msgs=relevant4(r),spec=FL.lineSpec(r).split(' | ');
 return `<div class="line"><div class="eyebrow">${r.id}　/　${r.sku}</div>${status(r)}</div>
 <h2>${e(r.title)}</h2>
 <div class="vendor-product">${photo(p,'makerphoto')}<div><small>${e(p.sku)}</small><h3>${e(p.name)}</h3>
 <strong>${qty(r.qty)} <span>${p.unit}</span></strong><p>美元出厂价 · EXW</p></div></div>
 ${r.fit?specCard(r):''}
 <div class="vendor-spec">${spec.map((s,i)=>`<div><small>${['尺寸要求','表面处理','材质','工艺与安装'][i]}</small><div>${e(s)}</div></div>`).join('')}</div>
 ${r.notes?`<div class="buyer-note"><b>买家备注</b><p>${e(r.notes)}</p></div>`:''}
 ${msgs.length?`<div class="buyer-note"><b>最近对话 · ${msgs.at(-1).by==='Buyer'?'买家':'本厂'}</b><p data-verbatim ${msgs.at(-1).by==='Buyer'?'data-incoming="factory"':''}>${e(msgs.at(-1).text)}</p></div>`:''}
 ${r.stage==='open'&&!old?`<div class="actions vendor-send">${btn('bid','填写报价','solid','FileText')+btn('chat:'+factoryID,'买家对话','outline','MessageCircle')}</div>`:r.stage==='open'||r.stage==='sample'?sourcing(r):order(r)}`
}
function wireBid(){
 const form=dialog.querySelector('[data-form="bid"]'),r=request();
 form.classList.add('offer4');
 const n=document.createElement('div');n.className='quote-preview';form.querySelector('.packline').after(n);
 const calc=()=>{const v=Object.fromEntries(new FormData(form));Language.canonical(form,v);
 try{const pack=FL.fromPack(v.price,v.packSize,r.qty);n.innerHTML=`<span>每${zhUnit(product(r.sku))} <b>${money(pack.price)}</b></span><span>${qty(r.qty)} × 单价 <b>${money(FL.cents(pack,r.qty)/100)}</b></span>`+
  (Number(v.moq)>r.qty?'<em>起订量高于本单需求，买家需另行确认。</em>':'')+
  (v.spec.trim()!==FL.lineSpec(r)?'<em>与询价规格有差异，买家端将提示复核。</em>':'')}
 catch(err){n.textContent=v.price?err.message:'输入报价后显示单价及整单货值。'}};
 form.oninput=calc;calc()
}
function fileExchange(r){
 const rows=linesFor(r).filter(x=>x.stage==='open'),ids=[...new Set(rows.flatMap(x=>x.invites))];
 modal('Factory quote files',`<p>Each offline form includes one factory’s invited lines, project name, notes and product specs. Review them before sharing. No source image, buyer cost or other offers are included.</p>
 ${ids.map(id=>`<div class="line filemaker"><span><b>${e(facName(id))}</b><small>${rows.filter(x=>x.invites.includes(id)).length} line(s)</small></span>${btn('ticket:'+id,'Save form','outline small','Download')}</div>`).join('')}
 <p>Open the HTML form in a browser. The factory can fill it in Chinese, save a JSON reply and return it to you. Import only replies from known contacts. Sender identity is not verified by the file.</p>
 <input id="reply-file" type="file" accept=".json,application/json" hidden>${btn('returnfile','Review a returned quote','solid','Upload')}`,false,'Offline exchange · No automatic delivery');
 $('#reply-file').onchange=ev=>{const file=ev.target.files[0];if(file)readReply(file,r).catch(report)}
}
function ticketJS(){
 const form=document.querySelector('form');
 form.onsubmit=ev=>{
  ev.preventDefault();const v=new FormData(form),bids=[];
  for(const el of form.querySelectorAll('fieldset')){
   const i=el.dataset.id,field=k=>String(v.get(k+i)||'').trim();
   if(!v.has('use'+i))continue;
   if(!field('proof')||!field('spec')||+field('price')<=0||!Number.isInteger(+field('moq'))||+field('moq')<=0||!Number.isInteger(+field('days'))||+field('days')<=0||+field('days')>730)return alert('请补齐所选行的单价、起订量、天数、规格和图号');
   bids.push({id:i,sku:el.dataset.sku,qty:+el.dataset.qty,unit:el.dataset.unit,basis:'USD_EXW',price:field('price'),moq:+field('moq'),days:+field('days'),proof:field('proof'),spec:field('spec')})
  }
  if(!bids.length)return alert('请至少选择一行');
  const a=document.createElement('a'),project=form.dataset.project,factory=form.dataset.factory;
  a.href=URL.createObjectURL(new Blob([JSON.stringify({project,factory,bids},null,2)],{type:'application/json'}));a.download=project+'-'+factory+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),8000)
 }
}
function downloadTicket(r,id){
 const rows=linesFor(r).filter(x=>x.stage==='open'&&x.invites.includes(id));if(!rows.length)throw Error('No open lines');
 const html=`<!doctype html><html lang="zh"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none';style-src 'unsafe-inline';script-src 'unsafe-inline';form-action 'none'"><title>工厂回标表</title><style>*{box-sizing:border-box}body{font:16px/1.5 system-ui;color:#193d33;max-width:740px;margin:35px auto;padding:0 5%;overflow-wrap:anywhere}fieldset{min-width:0;border:1px solid #c8d7cf;border-radius:12px;padding:20px;margin:24px 0}button,input:not([type=checkbox]),textarea{display:block;background:#f5f7f3;border:1px solid #bccbc3;border-radius:7px;padding:11px;width:100%;font:inherit;margin:5px 0 12px}button{background:#133f35;color:white}legend{font-weight:bold;padding:0 6px}small{color:#52645c}</style>
 <h2>ForgeLane　/　工厂回标</h2><h3>${e(facName(id))}　·　${e(r.title)}</h3>仅含本厂受邀行。请按目录单位报美元出厂单价，保留规格差异。导出后自行交还买家。此文件不构成订单或付款承诺。
 <form data-project="${e(r.project)}" data-factory="${e(id)}">${rows.map(x=>{
 const p=product(x.sku);return `<fieldset data-id="${x.id}" data-sku="${p.sku}" data-unit="${p.unit}" data-qty="${x.qty}"><legend><label><input type="checkbox" checked name="use${x.id}"> ${e(p.zh)} · ${x.id}</label></legend>
 <b>${e(p.name)} · ${x.qty} × ${p.unit}</b><p>${e(x.notes)}</p>要求规格<p>${e(FL.lineSpec(x))}</p>
 <label>实际规格<textarea rows="3" name="spec${x.id}" maxlength="420">${e(FL.lineSpec(x))}</textarea></label>
 <label>单价 USD EXW / ${p.unit}<input name="price${x.id}" type="number" min=".01" step=".01" max="99999"></label>
 <label>起订量<input name="moq${x.id}" type="number" min="1"></label><label>生产天数<input name="days${x.id}" type="number" min="1" max="730"></label><label>报价或图纸编号<input name="proof${x.id}" maxlength="80"></label></fieldset>`}).join('')}
 <button>保存回标文件 · JSON</button></form><script>(${ticketJS.toString()})()<\/script></html>`;
 download(r.project+'-'+id+'-RFQ.html',html,'text/html;charset=utf-8')
}
async function readReply(file,r){
 if(file.size>250000)throw Error('File too large');
 const reply=JSON.parse(await file.text());
 if(role!=='Buyer'||!dialog.open||request()!==r||!$('#reply-file'))return;
 if(!r.project||reply.project!==r.project||!Array.isArray(reply.bids)||!reply.bids.length||typeof reply.factory!=='string')throw Error('This quote belongs to a different project or is incomplete.');
 const id=reply.factory,seen=new Set(),staged=[];
 for(const b of reply.bids){
  const x=linesFor(r).find(t=>t.id===b.id);
  if(!x||seen.has(x.id)||!x.invites.includes(id)||b.sku!==x.sku||b.qty!==x.qty||b.unit!==product(x.sku).unit||b.basis!=='USD_EXW'||!['string','number'].includes(typeof b.price)||!FL.money(b.price)||!Number.isInteger(b.moq)||b.moq<1||!Number.isInteger(b.days)||b.days<1||b.days>730||typeof b.spec!=='string'||!b.spec.trim()||b.spec.length>420||typeof b.proof!=='string'||!b.proof.trim()||b.proof.length>80)throw Error('Check invitation, line ID, quantity, unit, terms and proof. Nothing imported.');
  seen.add(x.id);
  const v=structuredClone(x),old=x.bids.find(t=>t.factory===id);
  if(old&&old.spec!==b.spec&&b.proof.trim()===old.proof.trim())throw Error('Changed specs need a new reference.');
  FL.bid(v,db.fs,{factory:id,id:x.id,sku:x.sku,price:b.price,qty:x.qty,unit:b.unit,basis:b.basis,spec:b.spec,proof:b.proof,moq:b.moq,days:b.days,imported:true});
  staged.push({x,v})
 }
 replyRows=staged;
 modal('Review before importing',`<p>${e(facName(id))} · ${staged.length} line(s). Verify the sender independently. Updated quotes preserve the earlier version.</p>${staged.map(({v})=>{const t=compare(v,db.fs).find(b=>b.factory===id);return `<div class="reviewrow"><b>${e(product(v.sku).name)} · ${money(t.price)} / ${e(t.unit)}</b><p>${e(t.spec)} · ${e(t.proof)} · MOQ ${t.moq} · ${t.days} days</p>${pill(t.issues.length?e(t.issues.join(' / ')):'Comparable',t.issues.length?'warn':'')}</div>`}).join('')}${btn('postreply','Confirm import','solid','Check')}`)
}
function applyReply(){
 if(role!=='Buyer'||!replyRows||!replyRows.every(t=>t.x.stage==='open'&&t.x.project===request().project))throw Error('Re-open this project and review the reply.');
 for(const {x,v} of replyRows)Object.assign(x,v);
 replyRows=null;commit('Returned quote saved')
}
