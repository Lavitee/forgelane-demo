'use strict';
const liveStudio=location.protocol.startsWith('http');
const uploadTypes='.jpg,.jpeg,.webp,.png,.pdf,.heic,.heif,image/jpeg,image/png,image/webp,application/pdf';
let draftScan=null,scanTask=null;
const pageInfo=()=>draftScan.pages[draftScan.pg];
const chosenMaterials=()=>Object.entries(draftScan.pages).flatMap(([pg,v])=>v.items.filter(x=>x.use).map(x=>({...x,pg,via:v.via})));
function sourceHero(){
 const s=room(),original=studio(),scene=original.slice(original.indexOf('<div class="scene '),original.indexOf('<div class="selection">'));
 const copy=original.slice(original.indexOf('<div class="pickrows">'),original.indexOf('<div class="selectionfoot">'));
 return `<div class="import-hero" id="dropzone">
 <div class="sourcelead"><div class="eyebrow">${ico('ScanLine',17)} AI material takeoff</div>
 <h1>One plan.<br><i>Factory quotes.</i></h1>
 <p>Upload your plan, confirm the materials and request quotes directly from factories in China.</p>
 <div class="heroAction"><button class="btn uploadmain" data-a="upload">${ico('Upload',20)} Upload plan or photo</button><a class="peek" href="workspace.html?view=compare&amp;v=15">See sample bids ${ico('ChevronRight',16)}</a></div>
 <small>PDF, JPG, PNG or WebP · Up to 25 MB · On device</small>
 <div class="tryset"><span>Try a sample</span>
 ${btn('source:plan','Floor plan','trial','FileText')+btn('source:'+s.id,'Room photo','trial','PanelsTopLeft')}</div>
 ${draftScan?btn('resume','Return to draft','trial','FolderOpen'):''}</div>
 ${scene.replace('Material study &nbsp; / &nbsp;','Sample room &nbsp; / &nbsp;')}
 </div>
 ${roomRail()}<div class="room-shelf"><div class="line"><h2>Shop the ${s.tag.toLowerCase()}</h2>${btn('plan','Plan quantities','outline small','Ruler')}</div>${copy}</div>
 <div class="pricecaption">Suggested finishes · Sample EXW unit prices</div>
 ${original.substring(original.indexOf('<section class="fastrow">'))}`
}
function chooseScan(){
 const input=document.createElement('input');input.type='file';input.accept=uploadTypes;
 input.onchange=()=>{if(input.files[0])newScan(input.files[0])};input.click()
}
async function sourceSample(id){
 if(id!=='plan'&&!spaces.some(x=>x.id===id))return;
 const file=id==='plan'?'fieldhouse.pdf':id+'.webp';
 try{const r=await fetch('assets/'+file);if(!r.ok)throw Error();if(role!=='Buyer')return;
 newScan(new File([await r.blob()],file),true)}catch{toast('Sample unavailable. Choose a local file instead.')}
}
function newScan(file,sample=false){
 if(draftScan&&!confirm('Replace this unsent draft? Your existing requests will stay saved.'))return;
 draftScan={file,sample,pages:{},pg:1,total:1,status:'',title:sample?'Juniper Court':'',notes:'',pos:0,stage:0};
 runScan(1,'auto')
}
function scanRender(top=false){
 if(page!=='reader'||role!=='Buyer')return;
 const main=$('main.wrap');main.innerHTML=scanPage();if(top)window.scrollTo(0,0);bindScan()
}
async function runScan(pg,mode){
 const d=draftScan;scanTask?.abort();
 const token=scanTask=new AbortController();
 if(d.pages[pg]&&mode!=='saved'&&!confirm('Run this sheet again? Edits on this page will be replaced.'))return;
 Object.assign(d,{pg,stage:0,pos:0,preview:'',failure:'',status:'Preparing file…'});go('reader');
 if(mode==='saved'){d.status='';scanRender();return}
 const notify=(status,img)=>{if(token!==scanTask||!draftScan)return;d.status=status;d.preview=img||'';scanRender()};
 let timeout;
 try{
  const data=await Promise.race([Reader.scan(d.file,pg,mode,notify,token.signal),
   new Promise((_,reject)=>{timeout=setTimeout(()=>reject(Error('Analysis timed out. Retry with one smaller sheet or add products manually.')),85000)})]);
  if(token!==scanTask||!draftScan)return;
  d.total=data.pages;
  d.pages[pg]={...data,canvas:null,lines:null,items:data.items.map(x=>({...x,use:!x.hazard,target:'',memo:'',qty:x.qty||''}))};
  d.status='';d.preview='';scanRender(true)
 }catch(err){
  if(token!==scanTask||!draftScan)return;
  d.failure=String(err.message||'Try another file.').slice(0,150);
  d.status='';scanRender(true)
 }finally{clearTimeout(timeout);token.abort()}
}
function skipScan(){
 const d=draftScan;scanTask?.abort();scanTask=null;
 d.pages[d.pg]={items:[],via:'Manual selection',preview:d.preview};d.status='';d.failure='';scanRender(true)
}
function scanNav(i){
 return `<ol class="steps4">${['Review materials','Match factories','Compare bids'].map((t,k)=>`<li class="${i===k?'current':i>k?'past':''}"><span>${i>k?ico('Check',15):k+1}</span> ${t}</li>`).join('')}</ol>`
}
function scanPage(){
 const d=draftScan;if(!d)return sourceHero();
 const current=pageInfo();
 const top=`<div class="take-head">${scanNav(d.stage)}${btn('clearfile','Discard draft','link small','Trash2')}</div>`;
 if(d.failure||d.status)return top+`<section class="thinking">${d.preview?`<div class="scanning"><img alt="" src="${d.preview}"></div>`:ico(d.failure?'CircleAlert':'FileText',40)}
 <h2 role="status">${e(d.failure?'Couldn’t finish the scan':d.status)}</h2><p>${e(d.failure||'Analyzing on this device. Your file stays in this tab.')}</p>
 <div class="actions">${d.failure?btn('upload','Choose another file','solid','Upload')+btn('skipscan','Add products manually','outline','Plus'):btn('abortscan','Cancel','outline')}</div></section>`;
 if(d.stage===1)return top+matchPage();
 const v=current,n=chosenMaterials().length;
 return top+`<div class="take-grid"><div class="sheet-panel">
  <div class="line docbar"><b data-verbatim>${ico('FileText')} ${e(d.file.name)}</b>${v.preview?btn('zoomfile','Enlarge','link small','Search'):''}</div>
  <div class="photo-doc ${v.isPDF?'sheet-paper':''}">${v.preview?`<img src="${v.preview}" alt="Your source sheet"><canvas id="mask"></canvas>`:''}
   ${v.items.map((x,i)=>x.ids?`<button type="button" aria-label="${e(x.reason)}" data-a="pin4:${i}" style="left:${Math.min(95,Math.max(5,x.x))}%;top:${Math.min(92,Math.max(8,x.y))}%" class="spot ${i===d.pos?'picked':''}">${i+1}</button>`:'').join('')}</div>
  <div class="line docfoot"><strong>${e(v.via)}</strong>${d.total>1?`<label class="inline">Sheet<input id="pgno" type="number" min="1" max="${d.total}" value="${d.pg}"> / ${d.total} ${btn('scanpage','Open','outline small')}</label>`:''}</div>
  <details class="readmore"><summary>Change recognition mode</summary><p>Scan one sheet at a time. Photos suggest categories. Drawing mode reads labels, not scaled geometry. OCR reads English only. Check every line.</p><div class="actions">${btn('rerun:photo','Photo AI','outline small')+btn('rerun:plan','Read drawing','outline small')+btn('rerun:ocr','Force OCR','outline small')}</div></details>
  <div class="privacy4">${ico('LockKeyhole',16)} Original stays in this tab. Only confirmed lines enter the demo.</div>
 </div><div class="review4"><div class="line"><h1>Review materials</h1>${btn('extra','Add item','outline small','Plus')}</div>
 <p>${v.regions?'AI found room features. The products below are suggestions. Choose the actual finish, size and order quantity.':v.via==='English OCR'?'OCR may misread numbers. Check the original and enter order quantities yourself.':'Check the highlighted text, product, unit and quantities against your drawing.'}</p>
 ${!v.items.length?`<div class="nohit">${ico('SearchCheck',28)}<h3>No supported products identified</h3><p>Try a page with a finish schedule, change mode, or add materials by hand.</p>${btn('extra','Browse products','solid')}</div>`:''}
 <div class="readrows">${v.items.map((x,i)=>readingRow(x,i)).join('')}</div>
 <div class="dock4"><span id="nreview">${n} selected${d.total>1?' across sheets':''}</span>${btn('nextscan','Match factories','solid','Factory')}</div>
 </div></div>`
}
function readingRow(x,i){
 const p=product(x.sku),d=draftScan;
 const options=[...new Set([x.sku,...(x.alts||[]),...products.filter(t=>t.cat===p.cat).map(t=>t.sku)])];
 return `<article class="readitem ${x.use?'':'off'} ${d.pos===i?'focused':''}" data-ix="${i}">
  <div class="line"><button type="button" data-a="spot:${i}" class="material-link"><span>${i+1}</span>${photo(p,'tiny')}<span><small>${e(x.reason)}</small><b>${e(p.name)}</b></span></button>
  <label class="tick"><input type="checkbox" class="include4" aria-label="Include ${p.name}" ${x.use?'checked':''}></label></div>
  <div class="controls4">${x.cite?`<div class="citation"><span data-verbatim>“${e(x.cite)}”</span>${x.conflict?' · Multiple quantities, check total':''}</div>`:''}
  <div class="fields4"><label>Catalog option<select class="swap4">${options.map(s=>opt(s,product(s).name+' · '+s,x.sku)).join('')}<option value="other">All materials…</option></select></label>
  <label>Qty · ${p.unit}<input class="units4" type="number" inputmode="numeric" min="1" max="9999999" step="1" placeholder="Enter" value="${e(x.qty)}"></label></div>
  <div class="line"><small>${e(p.finish)} · ${e(p.spec)}</small>${btn('more4:'+i,'Full spec','link small')}</div>
  <div class="line aux4"><div class="mini4" aria-live="polite">${hint4(x)}</div>${coverageUnit(p)?btn('convert4:'+i,'From area','link small','Ruler'):''}</div>
  </div>
 </article>`
}
function hint4(x){
 const p=product(x.sku),n=FL.candidates({sku:x.sku},db.fs).length;
 return `${n} factory matches · ${x.qty&&+x.qty<p.moq?'<strong>Below typical MOQ '+qty(p.moq)+'</strong>':'Typical MOQ '+qty(p.moq)}`
}
function focusRead(i){
 const v=pageInfo(),x=v.items[i],el=$('#mask');draftScan.pos=i;
 document.querySelectorAll('[data-ix]').forEach(it=>it.classList.toggle('focused',+it.dataset.ix===i));
 document.querySelectorAll('.spot').forEach(it=>it.classList.toggle('picked',it.dataset.a==='spot:'+i));
 if(!el||!x)return;
 const g=el.getContext('2d');el.width=v.regions?.w||800;el.height=v.regions?.h||600;
 if(x.ids&&v.regions){
  const mask=g.createImageData(el.width,el.height);
  v.regions.labels.forEach((a,k)=>{if(x.ids.includes(a))mask.data.set([236,193,99,125],k*4)});g.putImageData(mask,0,0)
 }else if(x.y!=null){g.fillStyle='#f2b2405e';g.fillRect(0,el.height*x.y/100-19,el.width,25)}
}
function bindScan(){
 const d=draftScan;if(!d||d.status||d.failure)return;
 if(d.stage===1){bindMatches();return}
 const v=pageInfo();focusRead(d.pos);
 document.querySelectorAll('.readitem').forEach((el,i)=>{
  const x=v.items[i];
  el.addEventListener('focusin',()=>focusRead(i));
  el.querySelector('.include4').onchange=ev=>{x.use=ev.target.checked;el.classList.toggle('off',!x.use);$('#nreview').textContent=chosenMaterials().length+' selected'+(d.total>1?' across sheets':'')};
  el.querySelector('.units4').oninput=ev=>{x.qty=ev.target.value;el.querySelector('.mini4').innerHTML=hint4(x)};
  el.querySelector('.swap4').onchange=ev=>{
   if(ev.target.value==='other'){ev.target.value=x.sku;return pickMaterial(i)}
   changeProduct(i,ev.target.value)
  }
 })
}
function pickMaterial(i){
 modal(i==null?'Add a material':'Change product',`<form data-form="pick4" data-index="${i??''}"><label>Material<select name="sku">${types.map(t=>`<optgroup label="${e(t)}">${products.filter(p=>p.cat===t).map(p=>opt(p.sku,p.name+' · '+p.spec,i!=null?pageInfo().items[i].sku:null)).join('')}</optgroup>`).join('')}</select></label>${submit(i==null?'Add item':'Use product')}</form>`)
}
function changeProduct(i,sku){
 const v=pageInfo();dialog.close();
 if(i==null){i=v.items.length;v.items.push({sku,use:true,qty:'',target:'',reason:'Added manually',memo:''})}
 else{const x=v.items[i];if(x.sku!==sku)Object.assign(x,{sku,qty:'',target:'',memo:''})}
 draftScan.pos=i;scanRender();document.querySelector('[data-ix="'+i+'"]')?.scrollIntoView({block:'nearest'})
}
function more4(i){
 const x=pageInfo().items[i],p=product(x.sku);
 modal(p.name,`<div class="part">${photo(p,'tiny')}<div>${e(standard(p))}</div></div><p>${e(p.us)} · ${p.unit} · ${p.sku}</p><p class="note">This is a catalog specification. Check every dimension before requesting quotes.</p>${p.sku==='P128'?btn('fit','Request a custom hole spacing','outline','Ruler'):''}${quoteLive(p,x.qty)}${btn('close','Back to review','solid')}`)
}
function nextScan(){
 const picked=chosenMaterials();
 if(!picked.length)throw Error('Select at least one material.');
 const bad=picked.find(x=>!FL.integer(x.qty));
 if(bad){const pg=+bad.pg;if(pg!==draftScan.pg){draftScan.pg=pg;scanRender(true)}
  const i=pageInfo().items.findIndex(x=>x.use&&!FL.integer(x.qty));document.querySelector('[data-ix="'+i+'"] .units4')?.focus();throw Error('Enter a whole order quantity for '+product(bad.sku).name+'.')}
 draftScan.stage=1;scanRender(true)
}
function bindEntrance(){
 const el=$('#dropzone')||$('.market');if(!el)return;
 el.ondragover=ev=>{ev.preventDefault();el.classList.add('dropping')};
 el.ondragleave=()=>el.classList.remove('dropping');
 el.ondrop=ev=>{ev.preventDefault();el.classList.remove('dropping');if(ev.dataTransfer.files[0])newScan(ev.dataTransfer.files[0])}
}
function clearScan(){scanTask?.abort();scanTask=null;draftScan=null}
function openSheet(){
 const pg=Number($('#pgno').value);if(!Number.isInteger(pg)||pg<1||pg>draftScan.total)throw Error('Choose a valid sheet number.');
 return runScan(pg,draftScan.pages[pg]?'saved':'auto')
}

function selectedRefs(){return Object.values(draftScan.pages).flatMap(v=>v.items.filter(x=>x.use))}
function matchPage(){
 const d=draftScan,rows=chosenMaterials();
 return `<div class="line align4"><div><div class="eyebrow">China · Factory network</div><h1>Who should quote?</h1></div>${btn('backscan','Edit materials','outline small','Pencil')}</div>
 <form class="take-grid factory-matches" data-form="dispatch4"><div>
 ${rows.map((x,i)=>{
  const p=product(x.sku),matches=FL.candidates({sku:x.sku},db.fs);
  return `<article class="match4"><div class="line"><div class="material-link">${photo(p,'tiny')}<span><small>${e(p.sku)} · ${e(x.via)}${d.total>1?' · sheet '+x.pg:''}</small><b>${p.name}</b></span></div><strong>${qty(x.qty)} × ${p.unit}</strong></div>
  <p>${e(standard(p))}</p>${x.cite?`<div class="citation">${e(x.cite)}</div>`:''}
  ${rows.filter(t=>t.sku===x.sku).length>1?'<div class="minimum">Repeated SKU. Separate invitations will be created. Check for duplicate quantities.</div>':''}
  ${+x.qty<p.moq?`<div class="minimum">Below catalog MOQ (${qty(p.moq)}). Confirm a smaller run with the factory.</div>`:''}
  <label>Send this line to<select name="direct${i}">${optionsFor(p,x.target)}</select></label>
  <div class="matchlist">${matches.map(f=>`<div data-maker="${f.id}" class="match-maker"><span>${e(f.initial)}</span><div><b>${e(f.name)}</b><small>${e(f.city)} · ${e(f.process)}</small></div>${ico('CircleCheck',20)}</div>`).join('')||'No reviewed factory matches this SKU.'}</div>
  <details class="readmore" ${x.memo?'open':''}><summary>Questions for the factory</summary><textarea name="memo${i}" maxlength="215" placeholder="Ask about samples or drawings. For different dimensions, revise the product first.">${e(x.memo)}</textarea></details>
  </article>`
 }).join('')}</div>
 <section class="send-card"><div class="eyebrow">Request for quotation</div><h2>Invitation summary</h2>
 <div id="reach4"></div>
 ${field('title','Project name',d.title,'required maxlength="70" placeholder="e.g. Oak Street kitchens"')}
 <label>Shared note · optional<textarea name="notes" maxlength="210" placeholder="Request a sample or lead time">${e(d.notes)}</textarea></label>
 <label class="tick"><input type="checkbox" name="confirmed" required> I checked the catalog specs, order units and recipients. Run the demo buyer review.</label>
 ${submit('Send demo RFQ','Send')}
 <small>Local demo · Invitations open in the local factory inbox. No original image, file name or external message is sent.</small></section></form>`
}
function bindMatches(){
 const form=$('form.factory-matches');if(!form)return;
 const rows=selectedRefs();
 function memo(){
  const vals=new FormData(form),d=draftScan;d.title=vals.get('title');d.notes=vals.get('notes');
  const factories=new Set();let count=0;
  rows.forEach((x,i)=>{x.target=vals.get('direct'+i);x.memo=vals.get('memo'+i);
   const ids=FL.candidates(x,db.fs).map(f=>f.id);
   form.querySelectorAll('.match4')[i].querySelectorAll('[data-maker]').forEach(n=>{n.hidden=!ids.includes(n.dataset.maker)});
   for(const id of ids){factories.add(id);count++}
  });
  $('#reach4').innerHTML=row('Materials',rows.length)+row('Distinct factories',factories.size)+row('Line invitations',count)
 }
 form.oninput=ev=>{if(ev.target.name!=='confirmed')form.elements.confirmed.checked=false;memo()};memo()
}
function sendDemo(form){
 if(role!=='Buyer'||LAB||!draftScan||draftScan.stage!==1||!form.elements.confirmed.checked)throw Error('Review your invitation first.');
 const draft=draftScan,rows=chosenMaterials(),created=[];
 if(!rows.length||!draft.title.trim())throw Error('Check project details.');
 let next=db.next,project='PRJ-'+Date.now().toString(36).toUpperCase();
 for(const x of rows){
  if(!FL.integer(x.qty)||!product(x.sku)||!FL.candidates(x,db.fs).length)throw Error('No eligible factory or quantity for '+x.sku);
  while(db.requests.some(r=>r.id==='RFQ-'+next))next++;
  const r={id:'RFQ-'+next++,project,sku:x.sku,title:draft.title.trim().slice(0,70),qty:Number(x.qty),notes:[x.memo,draft.notes].filter(Boolean).join(' · '),target:x.target,
   stage:'review',buyerOK:false,bids:[],invites:[],messages:[],events:[],takeoff:{via:x.via,sheet:Number(x.pg)}};
  record(r,'Buyer','Confirmed material and invitees',x.sku);
  FL.step(r,db.fs,'Ops','Release RFQ','DEMO-'+project);created.push(r)
 }
 db.next=next;db.requests.unshift(...created);active=created[0].id;save();clearScan();go('work')
}
function buyerExchange(r){
 const lines=linesFor(r),makers=[...new Set(lines.flatMap(x=>x.invites))];
 const count=lines.reduce((s,x)=>s+x.invites.length,0),received=lines.reduce((s,x)=>s+x.bids.length,0),valid=lines.reduce((s,x)=>s+metricsFor(x).bids.length,0);
 const open=lines.filter(x=>x.stage==='open'&&x.invites.some(id=>!x.bids.some(b=>b.factory===id)));
 return `${scanNav(2)}<section class="exch4">
 <div class="eyebrow">${ico('Inbox',17)} Factory responses · Local demo</div>
 <div class="bidstats"><span><b>${makers.length}</b>Factories</span><span><b>${received} / ${count}</b>Bids received</span><span><b>${valid}</b>Comparable</span></div>
 <div class="actions">${open.length?btn('inbox4','Open factory inbox','pale','Factory')+btn('suggest4','Fill remaining demo bids','glass4','FileText'):(r.stage==='open'?btn('compare4','Compare this line','pale','PanelsTopLeft'):'')}${lines.some(x=>x.stage==='open')?btn('exchange','Quote files','glass4','Files'):''}</div>
 <small>${open.length?'Quote manually in Chinese or fill missing demo prices. Existing bids are kept.':'Select a material below to compare its quotes.'}</small></section>`
}
function buyerExamples(r){
 if(!r?.takeoff||LAB||role!=='Buyer')throw Error('Demo only');
 for(const x of linesFor(r).filter(y=>y.stage==='open')){
  for(const id of x.invites)if(!x.bids.some(t=>t.factory===id)&&eligible(factory(id),product(x.sku))){
   const bid=exampleQuote(x,id);bid.demo=true;bid.proof='SIM-'+x.id+'-'+id;
   FL.bid(x,db.fs,bid)
  }
 }
 commit('Added illustrative bids · No external outreach');$('.exch4')?.scrollIntoView({block:'start'})
}
function openFactory(r){
 const pairs=linesFor(r).flatMap(x=>x.stage==='open'?x.invites.filter(id=>!x.bids.some(b=>b.factory===id)).map(id=>({x,id})):[]);
 const pair=pairs.find(p=>p.x===r)||pairs[0];if(!pair)throw Error('No invitations pending');
 active=pair.x.id;factoryID=pair.id;role='Factory';go('work')
}
function scanAction(a,x){
 switch(a){
  case 'upload':return chooseScan();
  case 'source':return sourceSample(x);
  case 'resume':return go('reader');
  case 'abortscan':clearScan();return go('catalog');
  case 'clearfile':if(confirm('Discard the current file and unsent edits?')){clearScan();go('catalog')}return;
  case 'skipscan':return skipScan();
  case 'convert4':return areaPrompt(+x);
  case 'spot':case 'pin4':focusRead(+x);if(window.innerWidth<851){const fromPhoto=a==='pin4';(fromPhoto?document.querySelector('[data-ix="'+x+'"]'):$('.photo-doc'))?.scrollIntoView({block:'center',behavior:'smooth'})}return;
  case 'zoomfile':return modal('Source preview',`<div class="large4"><img src="${pageInfo().preview}" alt="Source page"></div>`,true,'Original · Device only');
  case 'extra':return pickMaterial();
  case 'more4':return more4(+x);
  case 'nextscan':return nextScan();
  case 'backscan':draftScan.stage=0;return scanRender(true);
  case 'scanpage':return openSheet();
  case 'rerun':return runScan(draftScan.pg,x);
  case 'suggest4':return buyerExamples(request());
  case 'inbox4':return openFactory(request());
  case 'compare4':return ($('.comparison')||$('#line-detail'))?.scrollIntoView({block:'start'});
  case 'exchange':return fileExchange(request());
  case 'ticket':return downloadTicket(request(),x);
  case 'returnfile':return $('#reply-file').click();
  case 'postreply':return applyReply();
  case 'queue4':return filterDesk(x);
  case 'bidnext':return nextPending();
 }
}

function coverageUnit(p){
 const m=p.us.match(/([\d.]+) sq ft/);return m?Number(m[1]):0
}
function areaPrompt(i){
 const x=pageInfo().items[i],p=product(x.sku),unit=coverageUnit(p);
 if(!unit)return;
 modal('Calculate order quantity',`<form data-form="area4" data-i="${i}">
 <p>${e(p.name)} · ${unit} sq ft per ${p.unit}. Use measured net area for all rooms combined.</p>
 ${field('area','Net area · sq ft','','required min="0.01" max="1000000" step=".01"','number')}
 ${field('loss','Waste allowance · %',10,'required min="0" max="50" step=".1"','number')}
 <div class="citation" id="area-sum" aria-live="polite"></div>
 ${submit('Apply quantity','Check')}</form>`,false,p.sku+' / Coverage');
 const form=dialog.querySelector('form');
 form.oninput=()=>{
  try{const v=Object.fromEntries(new FormData(form)),res=FL.coverage(+v.area,+v.loss,unit);$('#area-sum').textContent=qty(res.count)+' '+units(p)+' · '+qty(res.total)+' sq ft of coverage'}
  catch{$('#area-sum').textContent='Enter a measured area to calculate whole units.'}
 };form.oninput()
}
function setArea(form,v){
 const i=+form.dataset.i,x=pageInfo().items[i],p=product(x.sku);
 x.qty=FL.coverage(+v.area,+v.loss,coverageUnit(p)).count;
 dialog.close();scanRender();document.querySelector('[data-ix="'+i+'"]').scrollIntoView({block:'nearest'})
}
