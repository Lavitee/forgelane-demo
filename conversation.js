'use strict';
const Conversation=(()=>{
 const T=LocalTranslator,zh=()=>Language.current==='zh',say=(en,cn)=>zh()?cn:en;
 const h=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const icon=(k,n=18)=>`<svg width="${n}" height="${n}" viewBox="0 0 24 24" aria-hidden="true">${glyphs[k]||''}</svg>`;
 const languageIcon=`<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M2 5h13M8 2v3m4 0c-1.4 6-4.6 9-9 11m2-8c1 2.8 3 5 5 6.4M12 21l5-12 5 12m-8-4h6"/></svg>`;
 const local=t=>Language.translate(t,Language.current);
 const locale=()=>zh()?'zh-CN':'en-US';
 const clock=(t,zone)=>new Date(t).toLocaleTimeString(locale(),{hour:'2-digit',minute:'2-digit',hour12:false,timeZone:zone});
 const money=n=>(n/100).toLocaleString('en-US',{style:'currency',currency:'USD'});
 const langName=code=>{
  if(code==='zh')return say('Chinese','简体中文');
  if(code==='zh-TW')return say('Traditional Chinese','繁體中文');
  if(code==='en')return say('English','英语');
  try{return new Intl.DisplayNames([locale()],{type:'language'}).of(code)}catch{return code}
 };
 const params=new URL(location.href).searchParams;
 const localUI=!document.getElementById('live')&&params.get('read')!=='device';
 const initLang=localUI&&params.get('view')==='chat'&&['en','zh'].includes(params.get('lang'));
 const choices=new Map(),sources=new Map();
 let switched=false,previous;
 for(const maker of [false,true])try{
  const saved=sessionStorage.getItem('fl.read.'+maker);
  if(saved&&!initLang&&params.get('read')!=='device')choices.set(maker,saved)
 }catch{}
 function mode(maker){
  return choices.get(maker)??(localUI&&(switched||initLang||params.has('lang'))?Language.current:switched?(maker?'zh':'en'):'device')
 }
 const target=maker=>mode(maker)==='device'?T.device():mode(maker);
 function role(maker){
  switched=true;
  const pref=choices.get(maker);
  const lang=pref==='zh'||pref==='en'?pref:maker?'zh':'en';
  const url=new URL(location.href);
  if(url.searchParams.get('view')==='chat'){
   if(maker)url.searchParams.set('as','factory');else url.searchParams.delete('as');
   history.replaceState(history.state,'',url)
  }
  Language.set(lang)
 }
 function who(s){return s.split(' · ')[0]}
 function avatar(name,size='',tone=0){
  const words=who(name).split(/\s+/);
  return `<span aria-hidden="true" class="talk-avatar ${size} tone-${tone%4}">${h(words.map(w=>w[0]).join('').slice(0,2).toUpperCase())}</span>`
 }
 const tone=d=>({maple:0,harbor:1,spruce:2,buyer:3})[d.peer]??0;
 const subject=d=>d.verbatim?d.title:local(d.title);
 const action=(key,text,k,cls='')=>`<button class="${cls}" type="button" data-x="${h(key)}">${icon(k,17)}${h(text)}</button>`;
 const control=(name,title,k,cls='')=>`<button type="button" class="talk-icon ${cls}" data-c="${name}" aria-label="${h(title)}" title="${h(title)}">${icon(k,19)}</button>`;
 const options=(maker,mini=false)=>{
  const dest=target(maker),label=dest==='off'?say('Original only','仅原文'):langName(dest);
  return `<button type="button" class="talk-language" data-c="prefs" aria-expanded="false">${languageIcon}<span>${dest==='off'?'':say('Auto-translate','自动翻译')+' · '}<b>${h(label)}</b></span>${icon('ChevronDown',14)}</button>
  <div class="talk-prefs" hidden>
   <div class="talk-line"><strong>${say('Translation settings','翻译设置')}</strong>${control('prefs',say('Close','关闭'),'X')}</div>
   <label>${say('Incoming language','对方使用的语言')}<select data-from>
   <option value="auto">${say('Detect automatically','自动识别')}</option>
   <option value="en" ${sources.get(maker)==='en'?'selected':''}>English</option>
   <option value="zh" ${sources.get(maker)==='zh'?'selected':''}>简体中文</option>
   </select></label>
   <label>${say('Read incoming messages in','收到消息时显示为')}<select data-target>
   ${['device','en','zh','off'].map(l=>`<option value="${l}" ${mode(maker)===l?'selected':''}>${l==='device'?say('Device language','跟随设备')+' · '+h(langName(T.device())):l==='off'?say('Original only','只看原文'):l==='en'?'English':'简体中文'}</option>`).join('')}</select></label>
   <p>${say('Messages are translated on this device. Language packs download as needed. Check prices, quantities and specifications against the original.','聊天在本机翻译，按需下载语言包。请对照原文核实价格、数量与规格。')}</p>
   ${mini?'':`<div class="talk-line">${say('Interface language','界面语言')}<button type="button" data-language>${say('简体中文','English')}</button></div>`}
  </div>`
 };
 function enrich(root,maker){
  const select=root.querySelector('[data-target]');
  T.pairs().then(pairs=>{
   if(!select?.isConnected)return;
   const list=Object.keys(pairs).filter(k=>k.startsWith('en-')&&k!=='en-zh').map(k=>k.slice(3));
   for(const code of list.sort((a,b)=>langName(a).localeCompare(langName(b),locale()))){
    select.add(new Option(langName(code),code,false,mode(maker)===code));
    root.querySelector('[data-from]').add(new Option(langName(code),code,false,sources.get(maker)===code))
   }
  }).catch(()=>{})
 }
 function list(d,deals,maker){
  return `<div class="talk-list">
   <div class="talk-line"><div class="talk-logo"><img src="assets/mark.svg?v=15" width="25" height="27" alt="">ForgeLane</div>${control('hide',say('Back','返回'),'X','talk-drawer-close')}</div>
   <div class="talk-list-title">${say('Messages','消息中心')}<small>${deals.length}</small></div>
   <div class="talk-search">${icon('Search',16)}<input type="search" placeholder="${say('Search projects or companies','搜索项目或公司')}" aria-label="${say('Search conversations','搜索对话')}"></div>
   <div class="talk-list-items">${[...deals].sort((a,b)=>(b.lastTime||b.created)-(a.lastTime||a.created)).map(t=>
   `<button type="button" data-x="chat:${h(t.id)}" class="talk-thread ${t.id===d.id?'active':''}" ${t.id===d.id?'aria-current="true"':''}>
    ${avatar(t.company,'',tone(t))}<span><strong>${h(who(t.company))}</strong><span>${h(subject(t))}</span></span>${t.unread&&t.id!==d.id?`<i>${Number(t.unread)}</i>`:''}</button>`).join('')}
    <p hidden class="talk-none">${say('No matching conversations','没有找到对话')}</p></div>
   <div class="talk-local">${icon('LockKeyhole',15)}${say('Demo · This tab only','本机演示 · 仅当前标签页')}</div>
  </div>`
 }
 function quote(d,b,maker){
  const example=/^room[0-2]$|^fresh$/.test(d.id),rfq=d.kind==='rfq';
  const spec=example?d.spec.split('\n')[+zh()]:d.spec;
  const ok=b?.match&&b.moq<=d.qty;
  const code=example?d.id==='fresh'?'LOFT035':'OAK2401':d.batch.slice(0,7).toUpperCase();
  const picture=example?`<img src="assets/${d.id==='fresh'?'roomsA3':'kitchen'}.webp" alt="">`:`<span class="talk-blank">${icon('Layers',28)}</span>`;
  return `<aside class="talk-project">
   <div class="talk-line"><b>${say('Project details','项目详情')}</b>${control('hide',say('Back','返回'),'X','talk-drawer-close')}</div>
   <div class="talk-photo">${picture}${example?`<button type="button" data-photo="${d.id==='fresh'?'roomsA3':'kitchen'}" aria-label="${say('Enlarge photo','放大图片')}">${icon('Search',17)}</button>`:''}<small>${rfq?'RFQ':say('Inquiry','咨询')} · ${h(code)}</small></div>
   <h3>${h(subject(d))}</h3><p class="talk-spec">${h(spec)}</p>
   <div class="talk-divider"></div>
   <div class="talk-line"><b>${say('Current quote','当前报价')}</b><small class="talk-tag ${ok?'':'wait'}">${b?ok?say('Matched','符合要求'):say('Review','需复核'):say('Pending','待报价')}</small></div>
   <div class="talk-price">${b?money(b.price):'—'}<small> USD / ${h(local(d.unit))}</small></div>
   <div class="talk-terms">
   ${[[say('Quantity','询价数量'),d.qty+' '+(d.unit==='unit'?say('units','件'):local(d.unit))],...(b?[[say('Minimum order','起订量'),b.moq],[say('Production','生产周期'),b.days+say(' days',' 天')]]:[])].map(([key,value])=>`<div class="talk-line"><span>${key}</span><b>${h(value)}</b></div>`).join('')}
   ${ok?`<div class="talk-line talk-sum"><span>${say('EXW total','出厂总价')}</span><strong>${money(b.price*d.qty)}</strong></div>`:''}</div>
   ${b&&!ok?`<p class="talk-review">${b.moq>d.qty?say('Minimum order exceeds your quantity.','起订量高于询价数量。'):say('Specifications differ.','报价规格有差异。')}</p>`:''}
   ${rfq?action('show:'+d.batch,maker?say('View quote','查看报价'):say('Compare quotes','回标比价'),'FileText','talk-cta'):!maker?action('convert:'+d.id,say('Request quote','发起询价'),'FileText','talk-cta'):''}
   ${maker&&rfq&&!d.closed?action('offer:'+d.id,b?say('Revise quote','修改报价'):say('Submit quote','提交报价'),'Pencil','talk-edit'):''}
   </aside>`
 }
 function compose(d,maker,draft,mini=false){
  const labels=maker?[say('Send sample','寄送样品'),say('Dimensions','核对尺寸'),say('Lead time','生产周期')]:[say('Sample','索取样品'),say('Price & MOQ','价格与起订量'),say('Lead time','生产周期')];
  return `<div class="talk-compose">
   <div class="talk-quick">${labels.map((title,i)=>`<button type="button" data-reply="${i+(maker?5:2)}">${icon(['Package','Ruler','Clock'][i],14)}${title}</button>`).join('')}</div>
   <form data-form="${mini?'chat':'send'}" data-id="${h(d.id)}">
   <div class="talk-write"><textarea rows="1" aria-label="${say('Message','消息')}" name="body" maxlength="${mini?700:1500}" required placeholder="${say('Write a message…','输入消息…')}">${h(draft)}</textarea><button type="submit" aria-label="${say('Send','发送')}">${icon('Send',17)}<span>${say('Send','发送')}</span></button></div>
   <p class="error" role="alert"></p></form>
   </div>`
 }
 function layout({d,deals,b,maker,draft}){
  const city=maker?say('Boston','波士顿'):local(d.city),zone=maker?'America/New_York':'Asia/Shanghai';
  return `<div data-conversation data-verbatim class="talk-main"><button type="button" data-c="hide" class="talk-shade" aria-label="${say('Back','返回')}"></button>
   ${list(d,deals,maker)}
   <div class="talk-center">
   <div class="talk-head">
   ${control('list',say('Conversations','对话列表'),'Menu','talk-menu')}${avatar(d.company,'large',tone(d))}
   <div class="talk-peer"><h2 id="title">${h(who(d.company))}</h2><div>${h(city)} · <time data-zone="${zone}">${clock(Date.now(),zone)}</time><span> ${say('local time','当地时间')}</span></div></div>
   <button type="button" class="talk-switch" data-x="answerAs:${h(d.id)}">${icon('Repeat2',16)}<span>${maker?say('Try buyer view','切换买家'):say('Try factory view','切换工厂')}</span></button>
   <button type="button" class="talk-icon" aria-label="${say('Close','关闭')}" data-x="exit">${icon('X',21)}</button>
   </div>
   <button type="button" class="talk-chip" data-c="detail">${/^room[0-2]$|^fresh$/.test(d.id)?`<img src="assets/${d.id==='fresh'?'roomsA3':'kitchen'}.webp" alt="">`:icon('FileText')}<span>${h(subject(d))}</span><strong>${b?money(b.price):say('Details','详情')}</strong>${icon('ChevronRight',15)}</button>
   <div class="talk-bar">${options(maker)}<span>${icon('UserRound',14)}${maker?say('Factory','工厂端'):say('Buyer','买家端')} · ${say('Demo','演示')}</span></div>
   <div id="connected" role="status"></div>
   <div id="posts" class="talk-posts" role="log" aria-live="polite"></div>
   ${d.peerState==='active'?compose(d,maker,draft):say('This member is paused.','对方账号已暂停。')}
   </div>${quote(d,b,maker)}</div>`
 }

 const numbers=s=>s.normalize('NFKC').match(/[-−]?\d+(?:[.,]\d+)*/g)?.join('|')||'';
 function preserve(node,fn){
  const box=node.closest('.talk-posts');
  if(!box||!node.isConnected)return;
  const stick=box.scrollHeight-box.scrollTop-box.clientHeight<48;
  fn();if(stick)box.scrollTop=box.scrollHeight
 }
 async function translate(node,m,maker,retry=false){
  const dest=target(maker),s=m.body;
  if(dest==='off'||(m.mine&&!m.sample))return;
  const from=sources.get(maker)||await T.detect(s);
  if(!node.isConnected||!from||from===dest)return;
  const status=node.querySelector('.talk-trans'),body=node.querySelector('.talk-body');
  const progress=n=>preserve(node,()=>{status.textContent=n?say('Loading language pack','加载语言包')+' · '+n+' MB':say('Translating on this device…','本机翻译中…');status.classList.add('working')});
  try{
   progress(0);
   const out=await T.translate(from,dest,s,progress,retry);
   preserve(node,()=>{
    status.classList.remove('working');
    body.textContent=out;body.lang=dest;
    const alert=numbers(out)!==numbers(s);
    status.innerHTML=`<span>${languageIcon}${h(say('From '+langName(from),'译自'+langName(from)))}</span><button type="button" data-c="source" aria-expanded="${alert}">${alert?say('Hide original','收起原文'):say('View original','查看原文')}</button>`;
    const source=node.querySelector('.talk-source');
    source.hidden=!alert;source.lang=from;source.textContent=s;
    if(alert)node.querySelector('.talk-warning').hidden=false
   })
  }catch(err){
   preserve(node,()=>{
    status.classList.remove('working');
    status.textContent=err.message==='unsupported'?say('Language unavailable · Original shown','暂不支持该语言 · 已显示原文'):say('Translation unavailable · Original shown','翻译暂时不可用 · 已显示原文');
    const button=document.createElement('button');button.type='button';button.textContent=say('Retry','重试');
    button.onclick=()=>translate(node,m,maker,true);status.append(button)
   })
  }
 }
 function paint(box,rows,maker,receipt=null,more=false){
  const prior=new Set([...box.querySelectorAll('[data-c=source][aria-expanded=true]')].map(el=>el.closest('article').dataset.mid));
  let day='';
  const last=rows.findLast(m=>m.mine);
  box.innerHTML=(more?action('older',say('Earlier messages','更早消息'),'History','talk-older'):'')+(rows.map(m=>{
   const dt=new Date(m.created);
   const label=dt.toLocaleDateString(locale(),{month:'short',day:'numeric'}),divider=day===label?'':`<div class="talk-day">${label}</div>`;day=label;
   return divider+`<article data-mid="${h(m.id)}" class="talk-row ${m.mine?'sent':''}">
   <div class="talk-bubble"><div class="talk-body" dir="auto">${h(m.body)}</div>
   <div class="talk-trans"></div><div class="talk-warning" hidden>${say('Numbers differ. Check the original.','数字有差异，请核对原文。')}</div><div class="talk-source" dir="auto" hidden></div></div>
   <div class="talk-time">${clock(m.created)}${m===last&&receipt!==null?icon(m.id<=receipt?'CheckCheck':'Check',14)+(m.id<=receipt?say('Read','已读'):say('Sent','已发送')):''}</div>
   </article>`
  }).join('')||`<div class="talk-empty">${icon('MessagesSquare',31)}<strong>${say('Start a conversation','发起对话')}</strong><p>${say('Ask about samples, pricing or lead time. This demo stays in this tab.','可先确认样品、价格或交期。对话仅在此标签页演示。')}</p></div>`);
  const nodes=[...box.querySelectorAll('article')];
  for(let i=nodes.length-1;i>=0;i--){
   const node=nodes[i];
   translate(node,rows[i],maker).then(()=>{
    if(prior.has(node.dataset.mid))node.querySelector('[data-c=source][aria-expanded=false]')?.click()
   })
  }
 }
 function fitScreen(){
  const view=window.visualViewport,dlg=document.querySelector('dialog.conversation-shell[open]');
  if(!view||!dlg)return;
  const posts=dlg.querySelector('.talk-posts'),follow=posts&&posts.scrollHeight-posts.scrollTop-posts.clientHeight<50;
  const keyboard=matchMedia('(max-width:824px)').matches&&view.scale===1&&view.height<innerHeight-70;
  dlg.style.setProperty('--talk-height',keyboard?view.height+'px':'100dvh');
  dlg.style.setProperty('--talk-top',keyboard?view.offsetTop+'px':'0px');
  if(follow)posts.scrollTop=posts.scrollHeight
 }
 window.visualViewport?.addEventListener('resize',fitScreen);
 window.visualViewport?.addEventListener('scroll',fitScreen);
 function bind(root,maker,refresh){
  fitScreen();
  enrich(root,maker);
  const area=root.querySelector('textarea'),search=root.querySelector('[type=search]'),prefs=root.querySelector('.talk-prefs');
  const close=()=>{prefs.hidden=true;root.querySelector('.talk-language').setAttribute('aria-expanded','false')};
  const hide=()=>{root.removeAttribute('data-open');close()};
  root.onkeydown=e=>{
   if(e.key==='Escape'&&(root.dataset.open||!prefs.hidden)){e.preventDefault();e.stopPropagation();hide()}
   if(e.key==='Enter'&&e.target===area&&!e.shiftKey&&!e.isComposing&&e.keyCode!==229&&matchMedia('(pointer:fine)').matches){
    e.preventDefault();if(area.value.trim())area.form.requestSubmit()
   }
  };
  if(area){
   const grow=()=>{area.style.height='auto';area.style.height=Math.min(110,area.scrollHeight)+'px'};
   area.addEventListener('input',grow);area.form.addEventListener('submit',()=>setTimeout(grow,0));grow()
  }
  root.querySelector('[data-target]').onchange=e=>{
   choices.set(maker,e.target.value);
   try{sessionStorage.setItem('fl.read.'+maker,e.target.value)}catch{}
   refresh()
  };
  root.querySelector('[data-from]').onchange=e=>{
   if(e.target.value==='auto')sources.delete(maker);else sources.set(maker,e.target.value);
   refresh()
  };
  if(search)search.oninput=()=>{
   const terms=search.value.trim().toLowerCase();let count=0;
   for(const b of root.querySelectorAll('.talk-thread')){b.hidden=!b.textContent.toLowerCase().includes(terms);if(!b.hidden)count++}
   root.querySelector('.talk-none').hidden=!!count
  };
  root.onclick=e=>{
   const el=e.target.closest('button'),c=el?.dataset.c;
   if(c==='prefs'){
    prefs.hidden=!prefs.hidden;root.querySelector('.talk-language').setAttribute('aria-expanded',!prefs.hidden);return
   }
   if(!prefs.contains(e.target))close();
   if(el?.dataset.photo){
    Lens.open([Lens.room(el.dataset.photo,root.querySelector('.talk-project h3').innerText,root.querySelector('.talk-spec').innerText)])
   }else if(c==='source'){
    const source=el.closest('.talk-bubble').querySelector('.talk-source');
    preserve(el,()=>{
     source.hidden=!source.hidden;el.setAttribute('aria-expanded',!source.hidden);
     el.textContent=source.hidden?say('View original','查看原文'):say('Hide original','收起原文')
    })
   }else if(c==='list'||c==='detail'){root.dataset.open=c;root.querySelector((c==='list'?'.talk-list':'.talk-project')+' .talk-drawer-close').focus()}
   else if(c==='hide')hide();
   else if(el?.hasAttribute('data-reply')){
    const phrase=T.phrases[+el.dataset.reply][+maker];
    area.value=(area.value.trim()?area.value.trim()+'\n':'')+phrase;
    area.value=area.value.slice(0,area.maxLength);area.dispatchEvent(new Event('input',{bubbles:true}));area.focus()
   }
  };
  previous={root,maker,refresh}
 }
 document.addEventListener('fl-language',()=>{
  previews(false);
  if(previous?.root.closest('dialog[open]')){
   previous.refresh()
  }
 });
 function mini(d,maker,draft=''){
  return `<div data-conversation data-verbatim class="talk-mini"><div class="talk-bar">${options(maker,true)}<span>${say('Local demo','本机演示')}</span></div><div role="log" class="talk-posts msgs"></div>${compose(d,maker,draft,true)}</div>`
 }
 setInterval(()=>{for(const t of document.querySelectorAll('.talk-peer [data-zone]'))t.textContent=clock(Date.now(),t.dataset.zone)},30000);
 function previews(load=true){
  for(const el of document.querySelectorAll('[data-incoming]')){
   const maker=el.dataset.incoming==='factory',dest=target(maker),s=el.dataset.message||el.textContent;
   el.dataset.message=s;
   if(!dest||dest==='off'){el.textContent=s;continue}
   T.detect(s).then(from=>{
    const src=sources.get(maker)||from;
    if(el.isConnected&&src&&dest!==src)return T.peek(src,dest,s)||(load?T.translate(src,dest,s):s);
    return s
   }).then(out=>{if(el.isConnected&&target(maker)===dest&&el.textContent!==out)el.textContent=out}).catch(()=>{})
  }
 }
 async function read(s,maker){
  const dest=target(maker);
  if(!s||dest==='off')return s;
  const from=sources.get(maker)||await T.detect(s);
  return from&&from!==dest?T.translate(from,dest,s):s
 }
 return {layout,paint,role,bind,mini,previews,options,compose,read,liveMode(){switched=true}}
})();
