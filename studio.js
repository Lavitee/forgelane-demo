'use strict';
// Areas are net square feet. Each estimate rounds once after multiplying room count.
const spaces=[
 {id:'kitchen',tag:'Kitchen',name:'Oak & brass',items:[['P128',41,63,18],['B015',68,42,1],['C024',38,39,32,16],['F075',71,89,180,23.75]]},
 {id:'bath',tag:'Bath',name:'Walnut & stone',items:[['P160',26,65,6],['B006',51,50,1],['C024',77,28,96,16],['C012',65,93,55,1]]},
 {id:'study',tag:'Study',name:'The quiet study',items:[['T096',61,30,65,16],['K032',51.5,56,4],['F024',69,87,165,16]]}
, 
 {id:'roomsA0',tag:'Living room',name:'Fireside',items:[['R003',54,44,72],['R007',85,44,32],['A101',34,28,5],['F024',80,79,270,16]]},
 {id:'roomsA1',tag:'Bedroom',name:'After hours',items:[['R011',54,28,18],['R051',84,38,2],['R013',15,43,5],['F075',74,91,225,23.75]]},
 {id:'roomsA2',tag:'Dining',name:'Olive & opal',items:[['R052',58,20,1],['R028',82,37,2],['R014',73,8,10],['R003',77,85,84]]},
 {id:'roomsA3',tag:'Laundry',name:'Blue linen',items:[['R032',51,67,4],['R030',60,24,1],['P128',34,27,14],['R004',70,91,150]]},
 {id:'roomsB0',tag:'Mudroom',name:'Welcome home',items:[['R026',42,35,1],['R049',33,47,1],['R047',78,22,8],['C024',62,91,65,16]]},
 {id:'roomsB1',tag:'Patio',name:'Under cedar',items:[['D096',70,91,48],['R028',53,35,1],['R173',77,38,2],['R010',64,12,14]]},
 {id:'roomsB2',tag:'Stair hall',name:'Light & line',items:[['R016',63,72,14],['R018',47,45,28],['R019',34,25,3],['R053',82,35,3]]},
 {id:'roomsB3',tag:'Closet',name:'Tailored oak',items:[['R035',67,26,4],['R056',79,18,4],['P128',62,65,16],['R031',24,55,6]]},
 {id:'roomsC0',tag:'Powder room',name:'Oxblood',items:[['R036',54,25,1],['R040',50,75,1],['R043',45,59,1],['R051',77,20,2]]},
 {id:'roomsC1',tag:'Sunroom',name:'Garden light',items:[['R058',58,12,1],['R028',60,42,2],['R004',75,89,210],['R030',18,37,4]]},
 {id:'roomsC2',tag:'Garage',name:'The workshop',items:[['R050',57,44,4],['R057',61,10,2],['R071',72,53,1],['R073',46,41,3]]},
 {id:'roomsC3',tag:'Hotel lobby',name:'The arrival',items:[['R011',59,57,14],['R051',71,22,5],['R003',45,32,95],['C024',70,88,740,16]]}
];
let shown=0,focusIndex=0;
const room=()=>spaces[shown];
function studio(){
 const s=room();
 return `<section class="studio" aria-label="Source by room">
 <div class="scene sc-${s.id}" aria-label="${s.tag} concept">
 <div class="scene-pic">${s.items.map(([sku,x,y],i)=>`<button class="pin ${x>55?'west':''} ${focusIndex===i?'lit':''}" data-a="pin:${i}" style="left:${x}%;top:${y}%" aria-label="Inspect ${product(sku).name}" aria-pressed="${i===focusIndex}"><span>${ico('Plus',16)}</span><b class="pinname">${e(product(sku).name)}</b></button>`).join('')}</div>
 ${Lens.trigger('data-view-space',shown,'Enlarge '+s.tag,'lens-scene')}
 <div class="roomtabs">${btn('rooms',s.tag+' · '+(shown+1)+'/'+spaces.length,'here','LayoutGrid')}${ib('previous','ChevronLeft','Previous room')}${ib('forward','ChevronRight','Next room')}</div>
 <div class="scene-caption"><div class="eyebrow">Material study &nbsp; / &nbsp; ${s.tag}</div><h1>${e(s.name)}</h1></div>
 </div>
 <div class="selection"><div><div class="eyebrow">${ico('Layers',17)} Sourcing studio</div><h2>Source this room</h2><p>Explore the finishes, then price your quantities with factories in China.</p></div>
 <div class="pickrows">${s.items.map(([sku],i)=>{const p=product(sku);return `<button class="pickrow ${focusIndex===i?'lit':''}" data-a="detail:${sku}" data-point="${i}">${photo(p,'chipshot')}<span><b>${p.name}</b><small>${p.finish} · ${p.spec}</small></span><span class="rowprice">${money(p.price)}<small> / ${unitShort(p)}</small></span></button>`}).join('')}</div>
 <div class="selectionfoot">${btn('plan','Plan quantities','solid','Ruler')}<small>Illustrative EXW prices · Sample palette</small></div>
 </div></section>
 <section class="fastrow">
 <div class="faststart"><span class="schematic">${pullDrawing(127,true)}</span><div><h3>Replacing cabinet pulls?</h3><p>Check a 5 in hole pattern against a 128 mm offer.</p></div></div><div class="actions">${btn('fit','Check fit','outline','Ruler')}${btn('fitdemo','Compare two bids','solid','Table2')}</div>
 </section>
`
}
function highlight(i){
 focusIndex=i;
 document.querySelectorAll('.pin,.pickrow').forEach(el=>{const active=Number(el.dataset.point??el.dataset.a.split(':')[1])===i;el.classList.toggle('lit',active);if(el.classList.contains('pin'))el.setAttribute('aria-pressed',active)});
}
function wireRoom(){
 const scene=$('.scene-pic');
 if(scene){
  let start,ignoreUntil=0;
  scene.addEventListener('pointerdown',ev=>{
   start=ev.isPrimary&&ev.pointerType!=='mouse'&&!ev.target.closest('button')?{x:ev.clientX,y:ev.clientY}:null
  });
  scene.addEventListener('pointercancel',()=>{start=null});
  scene.addEventListener('pointerup',ev=>{
   if(!start)return;
   const dx=ev.clientX-start.x,dy=ev.clientY-start.y;start=null;
   if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.5){
    ignoreUntil=performance.now()+420;pickScene(shown+(dx<0?1:-1))
   }
  });
  scene.addEventListener('click',ev=>{if(performance.now()<ignoreUntil)ev.stopPropagation()})
 }
 document.querySelectorAll('.pickrow').forEach(el=>{const select=()=>highlight(+el.dataset.point);el.onpointerenter=select;el.onfocus=select});
}
function planRoom(){
 const s=room();
 modal('Plan quantities',`<form class="plan" data-form="plan">
 <div class="planbanner sc-${s.id}"><h3>${s.name}</h3><small>${s.tag} · Sample project</small></div>
 <div class="two planinputs">${field('rooms','Identical rooms',60,'min="1" max="500" required','number')}${field('waste','Area waste %',10,'min="0" max="50" step="0.1" required','number')}</div>
 <p class="note">Edit the net area or count per room. Surfaces are rounded up to whole packs across the job. Hardware uses exact counts.</p>
 <div>${s.items.map(([sku,,,n,cover],i)=>{const p=product(sku);return `<div class="planline"><div class="line"><label class="tick"><input type="checkbox" name="use${i}" checked>${photo(p,'tiny')}<span>${p.name}<small>${cover?cover+' sq ft / '+p.unit:p.spec}</small></span></label>
 <label>${cover?'sq ft':'count'} / room<input name="n${i}" type="number" min="${cover?0.01:1}" step="${cover?'0.01':1}" max="5000" required value="${n}"></label></div>
 <div class="planlineout" id="out${i}"></div></div>`}).join('')}</div>
 <p class="note">Adjust quantities before requesting quotes. Existing items in your list will keep their quantities. No automatic increase to a factory minimum.</p>
 <div class="stickybar"><div class="line plannerprice"><span>Reference goods · EXW</span><b id="planamount"></b></div>${submit('Add selection to list','ClipboardList')}</div></form>`,true,'Sourcing studio / '+s.tag);
 const form=dialog.querySelector('form');form.oninput=()=>roomItems(form);roomItems(form)
}
function roomItems(form){
 const v=Object.fromEntries(new FormData(form)),ls=[];
 let sum=0,invalid=false;
 room().items.forEach(([sku,,,n,cover],i)=>{
  const p=product(sku),row=$('#out'+i),el=form.elements['n'+i],use=!!v['use'+i];el.disabled=!use;
  if(!use){row.textContent='Excluded';return}
  if(!el.checkValidity()||!form.elements.rooms.checkValidity()||!form.elements.waste.checkValidity()){invalid=true;row.textContent='Check inputs';return}
  const net=Number(el.value)*Number(v.rooms),calc=cover?FL.coverage(net,Number(v.waste),cover):{count:net},count=calc.count,amount=count*Math.round(p.price*100);
  sum+=amount;ls.push({sku,qty:count,target:''});
  row.innerHTML=`<div>${cover?qty(+calc.needed.toFixed(2))+' sq ft incl. waste · ':''}<b>${qty(count)} ${count===1?p.unit:units(p)}</b>${count<p.moq?' '+pill('Below MOQ '+p.moq,'warn'):''}</div><b>${money(amount/100)}</b>`
 });
 $('#planamount').textContent=invalid?'—':money(sum/100);
 form.querySelector('button[type=submit]').disabled=invalid||!ls.length;
 return invalid?[]:ls
}
function addRoom(form){
 const items=roomItems(form);if(!items.length)throw Error('Choose at least one material.');
 let existing=0;
 for(const l of items){if(db.list.some(t=>t.sku===l.sku))existing++;else db.list.push(l)}
 db.draft.title||=room().name+' · '+form.elements.rooms.value+' rooms';
 save();render();basket();
 if(existing){const info=document.createElement('p');info.className='alert';info.textContent='Existing quantities kept for '+existing+' overlapping line(s). Review below.';dialog.querySelector('.parts').before(info)}
}
function pullDrawing(mm,mini=false){
 const x=160-Number(mm)*.82,y=320-x;
 return `<svg class="pullsketch" viewBox="0 0 320 122" role="img" aria-label="${e(mm)} millimetres between hole centers"><g fill="none" stroke="currentColor" stroke-width="1.4">
 <rect x="28.8" y="29" width="262.4" height="20" rx="4" fill="currentColor" fill-opacity=".08"/>
 <path d="M31 34H289M31 45H289M${x-7} 49v19h14V49M${y-7} 49v19h14V49"/>
 <path stroke-dasharray="3 3" d="M${x} 19V110 M${y} 19V110"/><path d="M${x} 90H${y}M${x-4} 94l8 -8M${y-4} 94l8 -8"/>
 <circle cx="${x}" cy="90" r="2" fill="currentColor"/><circle cx="${y}" cy="90" r="2" fill="currentColor"/></g>
 <g font-family="Arial,sans-serif" font-size="13" text-anchor="middle" fill="currentColor">${mini?'':'<text x="160" y="18">160 mm overall</text>'}<text x="160" y="111" font-size="${mini?'20':'15'}">${e(mm)} mm C/C</text></g></svg>`
}
function fitForm(prior){
 const old=prior?.fit;
 modal('Match a cabinet pull',`<form data-form="fit" id="fitform" data-prior="${e(prior?.id||'')}">
 <div class="fitgrid"><section class="fitpic">${photo(product('P128'))}<div class="sketch" id="drawing"></div></section>
 <div class="fitfields"><p class="note">Measure from the center of one existing hole to the other. The 160 mm bar length stays fixed.</p>
 <div class="measure">${field('span','Hole spacing',old?.mm??5,'required step="any" min="0.01"','number')}<label>Unit<select name="measure">${opt('in','Inches',old?'mm':'in')}${opt('mm','Millimeters',old?'mm':'in')}</select></label></div>
 <div class="measure"><label>Screw thread<select name="thread">${opt('M4','M4',old?.thread)}${opt('8-32','8-32',old?.thread)}</select></label>${field('limit','Tolerance ± mm',old?.limit??0.2,'required min="0" max="2" step=".001"','number')}</div>
 <div id="fitout" aria-live="polite"></div><div class="measure">${field('ref','Part or drawing ID',old?.ref||'DWG-05A','required maxlength="75"')}${field('qty','Pulls needed',prior?.qty||600,'required min="1" max="9999999"','number')}</div>
 ${field('title','Project',prior?(prior.title+' · Repeat').slice(0,70):'Maple Court refit','required maxlength="70"')}
 <label>Invite<select name="target">${optionsFor(product('P128'),prior?.chosen||'')}</select></label></div></div>
 <p class="note">Satin brass · Solid brass · 12 mm bar. Values shown are editable examples. Confirm your own drawing and tolerance. No automatic substitution.</p>
 <div class="actions">${submit('Request exact match','Ruler')}${!LAB?btn('fitdemo','View example bids','outline','Table2'):''}</div></form>`,true,'Fit check / Retrofit hardware');
 const form=$('#fitform');
 form.oninput=()=>{
  const v=Object.fromEntries(new FormData(form));
  const mm=toMetric(v),delta=Math.abs(mm-128),match=mm===128&&v.thread==='M4';
  $('#drawing').innerHTML=mm>=30&&mm<=146?pullDrawing(mm):'Enter 30–146 mm between centers';
  $('#fitout').innerHTML=`<div class="fitout ${match?'fits':''}"><b>${match?'Catalog nominal match':mm>=30&&mm<=146?'Custom quote required':'Check spacing'}</b><div>${mm>=30&&mm<=146?e(v.span)+' '+v.measure+' = '+mm+' mm · '+Number(delta.toFixed(3))+' mm from P128'+(v.thread!=='M4'?' · different thread':''):'The 160 mm reference bar has a limited range.'}</div></div>`
 };form.oninput()
}
function toMetric(v){return Math.round(Number(v.span)*(v.measure==='in'?25.4:1)*1000)/1000}
function fitRequest(v){
 const fit={mm:toMetric(v),thread:v.thread,limit:Number(v.limit),ref:v.ref.trim()};
 FL.fitSpec(fit);
 if(!FL.integer(v.qty))throw Error('Check quantity');
 while(db.requests.some(x=>x.id==='RFQ-'+db.next))db.next++;
 const r={id:'RFQ-'+db.next++,sku:'P128',stage:'review',qty:Number(v.qty),title:v.title,fit,buyerOK:false,notes:'Match the drawing and confirm the finished sample.',target:v.target,bids:[],invites:[],events:[],messages:[]};
 const old=db.requests.find(x=>x.id===$('#fitform').dataset.prior);
 if(old?.inspection)r.prior={id:old.id,fit:structuredClone(old.fit),check:structuredClone(old.inspection),drawing:old.order.proof,price:old.order.price,factory:old.chosen};
 record(r,'Buyer','Requested measured variant',fit.ref);active=r.id;db.requests.unshift(r);save('Measurement saved');go('work')
}
function fitDemo(){
 if(LAB)return fitForm();
 if(!['A','C'].every(id=>eligible(factory(id),product('P128'))))return toast('Review the two demo factories under Operations before using this example.');
 let r=db.requests.find(x=>x.pilot&&x.stage==='open'&&x.bids.some(t=>t.spec.startsWith('128 mm')));
 if(!r){
  while(db.requests.some(x=>x.id==='RFQ-'+db.next))db.next++;
  r={id:'RFQ-'+db.next++,pilot:true,sku:'P128',qty:600,title:'Maple Court refit',fit:{mm:127,thread:'M4',limit:0.2,ref:'DWG-05A'},stage:'review',buyerOK:false,events:[],messages:[],invites:[],bids:[],notes:'Existing holes · 5 in center to center. No redrilling.'};
  FL.step(r,db.fs,'Ops','Release RFQ','DEMO-05');
  FL.bid(r,db.fs,FL.quote(r,'A',2.35,25,200));
  FL.bid(r,db.fs,{...FL.quote(r,'C',1.89,19,200,standard(product('P128'))),...FL.fromPack(18.90,10,r.qty)});
  db.requests.unshift(r);save()
 }
 role='Buyer';active=r.id;go('work');requestAnimationFrame(()=>$('.fit-review')?.scrollIntoView({block:'start'}))
}


function specCard(r){
 const english=role==='Buyer',f=r.fit;
 if(!f)return '';
 return `<section class="specrec"><div class="specimage">${pullDrawing(f.mm)}</div><div>
 <div class="eyebrow">${english?'Drawing reference':'图纸编号'} · ${e(f.ref)}</div>
 <h3>${f.mm} mm ${english?'hole spacing':'孔中心距'}</h3>
 <div>${qty(r.qty)} × ${english?'brass pull':'黄铜拉手'} · ${e(f.thread)} · ±${f.limit} mm</div>
 <small>${english?'Custom request based on P128 · Supplier must confirm fit':'定制询价 · 仅以 P128 为款式参考，需按本单图纸确认'}</small></div></section>${priorPanel(r)}`
}
function quoteGrid(r,list){
 const p=product(r.sku),dims=FL.lineSpec(r).split('|').map(x=>x.trim());
 if(!list.length)return '';
 const fields=['Specification','Finish','Material','Build & mounting'];
 const nc=list.filter(t=>t.total!==null).length;
 const flags=list.filter(t=>t.issues.length);
 const head=r.fit?'Hole spacing':(p.cat==='Hinges'?'Opening angle':'Size / profile');
 fields[0]=head;
 const split=t=>t.spec.split('|').map(v=>v.trim());
 const meta=(t)=>t.packSize&&t.packSize>1?money(t.packPrice)+' / '+t.packSize+' '+units(p):'Per '+p.unit;
 return `${fitReview(r,list)}<div class="comparison"><div class="ctitle"><b>${nc} of ${list.length} comparable</b>${flags.length?pill('Review '+flags.length,'warn'):pill('All match')}</div>
 <div class="table-scroll" tabindex="0" aria-label="Quote comparison"><table class="comparetable">
 <thead><tr><th>Factory</th>${list.map(t=>`<th>${e(facName(t.factory))}<small>${e(t.proof)}</small>${t.demo?'<small>Simulated</small>':t.imported?'<small>File reply</small>':''}</th>`).join('')}</tr></thead>
 <tbody><tr><th>Unit price<small>USD EXW</small></th>${list.map(t=>`<td>${t.basis==='USD_EXW'&&FL.money(t.price)&&t.unit===p.unit?`<b>${money(t.price)}</b><small>${e(meta(t))}</small>`:'Hold'}</td>`).join('')}</tr>
 ${dims.map((val,i)=>`<tr><th>${fields[i]}<small>${e(val)}</small></th>${list.map(t=>{
  const offer=split(t)[i]||'',same=offer.toLowerCase()===val.toLowerCase();
  const delta=i===0&&r.fit&&/^\d+(\.\d+)? mm centers$/i.test(offer)?Number((parseFloat(offer)-r.fit.mm).toFixed(3)):null;
  return `<td class="${same?'agree':'differs'}">${same?ico('Check',16)+(i>0?' Matches':e(offer)):e(offer||'Not stated')}${delta!=null&&delta!==0?'<small>'+ (delta>0?'+':'')+delta+' mm from drawing</small>':''}</td>`
 }).join('')}</tr>`).join('')}
 <tr><th>MOQ</th>${list.map(t=>`<td>${e(t.moq)}</td>`).join('')}</tr>
 <tr><th>Production</th>${list.map(t=>`<td>${e(t.days)} days</td>`).join('')}</tr>
 <tr><th>Goods total</th>${list.map(t=>`<td>${t.total===null?pill('Excluded','warn'):'<b>'+money(t.total/100)+'</b>'}</td>`).join('')}</tr>
 <tr class="nextrow"><th>Next step</th>${list.map(t=>`<td>${btn('pick:'+t.factory,t.total===null?'On hold':'Request sample','solid small','',t.total===null?'disabled':'')}${t.total===null?btn('clarify:'+t.factory,'Ask for revision','outline small'):''}${btn('chat:'+t.factory,'Message','link small')}${revisions(r,t)}</td>`).join('')}</tr>
 </tbody></table></div>
 ${flags.map(t=>`<div class="flagline"><div><b>${e(facName(t.factory))}</b><small>${e(t.issues.join(' · '))} · ${e(t.unit)} · ${e(t.basis)}</small></div></div>`).join('')}</div>`
}
function correction(r,id){
 const t=compare(r,db.fs).find(q=>q.factory===id);
 if(!t||!t.issues.length)return;
 const full=FL.lineSpec(r),diff=t.issues.join(', '),need=full.split('|'),got=t.spec.split('|');
 const bad=need.findIndex((x,i)=>x.trim().toLowerCase()!==(got[i]||'').trim().toLowerCase());
 const title=r.fit?.ref||r.sku;
 const issuesZh={'Spec differs':'规格不一致','Unit differs':'单位不一致','MOQ too high or invalid':'起订量需确认','Price basis differs':'报价口径有误','Missing spec reference':'缺少图号','Check production days':'生产天数待确认','Check price':'价格待确认'};
 const zh=t.issues.map(i=>issuesZh[i]||i).join('、');
 const draft=`${r.id} · ${title} · ${r.qty} × ${t.unit===product(r.sku).unit?t.unit:product(r.sku).unit}
${diff}. ${bad>=0?'We need '+need[bad].trim()+'; your offer shows '+(got[bad]?.trim()||'no value')+'. ':''}Please confirm against the drawing and return a revised quote with a new reference.

${zh}。${bad>=0?'我方要求 '+need[bad].trim()+'，贵厂报的是 '+(got[bad]?.trim()||'未提供')+'。':''}请核对图纸，回复实际规格、修订报价及新图号。`;
 chat(id);dialog.querySelector('textarea').value=draft.slice(0,700)
}
function revisions(r,t){
 const old=(r.history||[]).filter(x=>x.factory===t.factory);
 if(!old.length)return '';
 return `<details class="versions"><summary>${role==='Buyer'?'Earlier quotes':'历史报价'} · ${old.length}</summary>${old.map((v,i)=>`<p><b>V${i+1} · ${e(v.proof)}</b> · ${e(v.price)} ${e(v.basis)} / ${e(v.unit)}<br>${e(v.spec)}</p>`).join('')}</details>`
}
function submittal(r){
 const rows=linesFor(r),title=e(r.title),paper=rows.map(x=>{
  const p=product(x.sku);
  return `<section><small>${e(x.id)} · ${e(x.fit?'Measured variant':x.sku)}</small>
  <h2>${e(p.name)} · ${qty(x.qty)} × ${e(p.unit)}</h2>
  ${x.fit?pullDrawing(x.fit.mm)+'<p>Drawing '+e(x.fit.ref)+' · ±'+x.fit.limit+' mm</p>':''}
  <p>${e(FL.lineSpec(x))}</p>
  <p>${x.qa?'Sample reviewed by buyer':'Sample approval pending'}${x.inspection?' · measured '+e(x.inspection.mm)+' mm':''}</p>
  <div class="line">□ Accept finish &amp; dimensions &nbsp; □ Revise</div>
  </section>`
 }).join('');
 const content=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} · Material selections</title><style>body{color:#173d32;font:16px/1.5 Arial,sans-serif;max-width:820px;margin:36px auto;padding:0 5%;overflow-wrap:anywhere}h1,h2{font:normal 40px Georgia}h2{font-size:24px;margin:9px 0}section{padding:24px 0;border-top:1px solid #99a9a0;break-inside:avoid}small{letter-spacing:.12em;text-transform:uppercase}svg{display:block;width:250px}footer{margin:30px 0}b{font:700 25px Georgia}</style>
 <b>ForgeLane</b><h1>${title}</h1><p>Materials for client review · Demo · ${rows.length} selections</p>${paper}
 <footer>Client sign-off __________________ &nbsp; Date ____________<p>Selection worksheet only. Confirm final drawings and physical samples before ordering.</p></footer></html>`;
 modal('Client selection sheet',`<p>${rows.length} item(s) · Includes project title, specifications and drawing references. No supplier names, prices, internal notes or messages. Check identifiers before sharing.</p><div class="sheetprev">${paper}</div><p class="note">Download the HTML sheet. Open it in a browser to print or save as PDF. Nothing is sent.</p><button type="button" id="save-sheet" class="btn solid">${ico('Download')} Download sheet</button>`,true,'Project documents');
 $('#save-sheet').onclick=()=>download('Selections-'+r.id+'.html',content,'text/html;charset=utf-8')
}
function metricInputs(r){
 if(!r.fit)return '';
 return `<div class="inspect">${pullDrawing(r.fit.mm)}
 <p>Check sample ${e(r.sample)} against ${e(r.fit.ref)} · ±${r.fit.limit} mm.</p>
 ${field('measured','Actual hole spacing (mm)','','required step="any" min="1"','number')}
 <label class="tick"><input type="checkbox" required name="fitOK"> I verified the ${e(r.fit.thread)} thread, finish and drawing.</label></div>`
}
function packFields(o){
 return `<div class="packline">${field('packSize','报价含几个目录计价单位',o?.packSize||1,'required min="1" max="99999"','number')}<small>按单件、单箱或单套报填 1，按 10 件一包报填 10。起订量仍按目录单位填。</small></div>`
}
function bidValues(v,r){
 const old=r.bids.find(x=>x.factory===factoryID),pack=FL.fromPack(v.price,v.packSize,r.qty);
 if(old&&old.spec!==v.spec&&old.proof.trim()===v.proof.trim())throw Error('实际规格已变更，请提供更新后的图纸或报价编号。');
 return {...v,...pack}
}
function priorPanel(r){
 const old=r.prior;
 if(!old||role!=='Buyer')return '';
 const changed=!['mm','thread','limit','ref'].every(k=>old.fit[k]===r.fit[k]);
 const next=compare(r,db.fs).find(t=>t.factory===old.factory&&t.total!==null);
 return `<div class="prior"><div class="line"><b>Previous sample · ${e(old.check.sample)}</b>${pill(changed?'Spec changed':'Same request',changed?'warn':'')}</div>
 <div>${old.fit.mm} mm · ${e(old.fit.thread)} · ±${old.fit.limit} mm · Measured ${e(old.check.mm)} mm</div>
 <div class="note">${e(old.drawing)} · ${money(old.price)} each${next?' · Current '+money(next.price)+' · '+(next.proof===old.drawing?'Same drawing ID':'New drawing ID'):''}. Reconfirm this batch before approval.</div>
 ${btn('open:'+old.id,'View previous record','link')}</div>`
}
function doFitRepeat(r){
 fitForm(r)
}


// Show nominal differences before price, with a magnified, correctly scaled axis.
function fitReview(r,list){
 if(!r.fit)return '';
 const f=r.fit,valid=list.find(t=>t.total!==null),shown=list.filter(t=>t.issues.includes('Spec differs')).map(t=>{
  const text=t.spec.split('|')[0].trim();
  if(!/^\d{1,3}(\.\d{1,3})? mm centers$/i.test(text))return '';
  const offer=parseFloat(text),delta=Number((offer-f.mm).toFixed(3));
  if(!delta)return '';
  const end=Math.max(Math.abs(delta),f.limit,.001);
  const x=150+delta*95/end,w=f.limit*95/end;
  const gap=valid&&t.issues.length===1?valid.total-FL.cents(t,r.qty):0;
  const outside=Math.abs(delta)>f.limit;
  const range=[f.mm-f.limit,f.mm+f.limit].map(n=>Number(n.toFixed(3))).join(' – ');
  const title=outside?'Outside tolerance':'Different nominal size';
  return `<article class="fit-review">
  <div class="axis">
   <div><b>${f.mm} mm</b><b>${offer} mm</b></div>
   <svg viewBox="0 0 300 62" aria-label="Offered hole spacing ${delta} millimetres from nominal" role="img">
   <rect x="${150-w}" y="6" width="${2*w}" height="50" rx="3" fill="#c7e1d0"/>
   <path d="M8 31H292" stroke="#668277"/>
   <path stroke="#668277" d="${Array.from({length:29},(_,i)=>'M'+(10+i*10)+' 27v8').join(' ')}" />
   <path d="M150 3V59" stroke="#135043" stroke-width="2"/><circle cx="150" cy="31" r="5" fill="#135043"/>
   <path d="M${x} 9V53" stroke="#ad500f" stroke-width="2" stroke-dasharray="3,3"/>
   <circle cx="${x}" cy="31" r="6" fill="#b85814" stroke="white" stroke-width="2"/></svg>
   <small>Sample limits &nbsp; ${range} mm</small>
  </div><div class="explainer"><div class="eyebrow">${e(facName(t.factory))} · On hold</div>
  <h3>${delta>0?'+':''}${delta} mm · ${title}</h3>
  <p>${gap>0?'The offer is '+money(gap/100)+' lower for '+qty(r.qty)+' pulls. ':''}${outside?'Ask for the original hole spacing before sampling.':'The offer is within the sample limits, but the drawing calls for a different nominal size.'}</p>
  ${btn('clarify:'+t.factory,'Review bilingual request','outline small','MessageCircle')}</div></article>`
 }).join('');
 return shown
}

function sceneTiles(dialogue){
 return spaces.map((x,i)=>`<button type="button" class="tile5 ${i===shown?'here':''}" data-a="scene:${i}" aria-pressed="${i===shown}"><span class="scene-window"><span class="swatch5 sc-${x.id}"></span></span><span>${x.tag}${dialogue?'<small>'+x.name.replace('&','&amp;')+'</small>':''}</span></button>`).join('')
}
function roomRail(){
 return `<section class="rail5"><div class="line"><h2>Explore by room</h2><div class="railTools">${btn('rooms','All '+spaces.length+' rooms','link','LayoutGrid')+ib('rail:prev','ChevronLeft','Previous rooms')+ib('rail:next','ChevronRight','More rooms')}</div></div><div class="reel5">${sceneTiles(false)}</div></section>`
}
function showRooms(){
 modal('Explore by room',`<div class="tiles5">${sceneTiles(true)}</div>`,true,'Material studies · '+spaces.length+' spaces');
}
function pickScene(index){
 if(!LAB)roomMode=true;
 shown=(index+spaces.length)%spaces.length;focusIndex=0;dialog.close();render();
 const hero=$('.import-hero')||$('.studio');
 if(hero.getBoundingClientRect().top<0)hero.scrollIntoView({block:'start'});
 const reel=$('.reel5'),tile=$('.reel5 .here');if(reel&&tile)reel.scrollLeft=tile.offsetLeft-reel.clientWidth/2+tile.clientWidth/2
}
function catalogSwitch(p){
 if(p.design==null)return '';
 return `<div class="size5"><b>Choose specification</b><div class="actions">${products.filter(v=>v.design===p.design).map(v=>btn('detail:'+v.sku,e(v.spec),'chip '+(v.sku===p.sku?'selected':''))).join('')}</div><small>Sample prices and shared design image. Confirm exact dimensions with the factory.</small></div>`
}
function allCategories(){
 modal('Browse materials',`<div class="allcats5">${Object.entries(FL.groups).map(([name,types])=>`<section><h3>${e(name)}</h3>${types.map(t=>btn('type5:'+t,e(t)+' <small>'+products.filter(p=>p.cat===t).length+'</small>','link small')).join('')}</section>`).join('')}</div>`,true,products.length+' catalog specifications')
}
