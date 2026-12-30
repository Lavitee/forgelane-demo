'use strict';
(()=>{
 const $=s=>document.querySelector(s),shell=$('#shell'),sheet=$('#sheet');
 const say=(a,b)=>Language.current==='zh'?b:a;
 const h=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const svg=(k,n=18)=>`<svg width="${n}" height="${n}" viewBox="0 0 24 24" aria-hidden="true">${glyphs[k]||''}</svg>`;
 const button=(action,text,k='',cls='')=>`<button type="button" class="lv-btn ${cls}" data-do="${action}">${k?svg(k,17):''}${h(text)}</button>`;
 const ico=(action,k,label)=>`<button type="button" class="lv-ico" data-do="${action}" title="${h(label)}" aria-label="${h(label)}">${svg(k,20)}</button>`;
 const language=()=>`<button class="lv-lang" type="button" data-language>${say('中文','EN')}</button>`;
 const logo=()=>`<span class="lv-logo"><img src="assets/mark.svg?v=13" width="24" height="26" alt="">ForgeLane</span>`;
 const units={pc:['pc','件'],set:['set','套'],sqft:['ft²','平方英尺'],sqm:['m²','平方米'],m:['m','米'],box:['box','箱']};
 const unit=code=>say(...units[code]),money=n=>(n/100).toLocaleString('en-US',{style:'currency',currency:'USD'});
 const label=ev=>'RFQ · '+ev.id.slice(0,5).toUpperCase();
 const url=(role,token)=>new URL('live.html?join='+role+'&lang='+(role==='b'?'en':'zh')+'&v=13#'+token,location.href).href;
 const inviteText=()=>say('Anyone holding a link can use its role and view the conversation. Share the factory link privately. Use sample data only.','持有链接的人可以用该身份查看对话。请单独发送工厂邀请，只用测试数据。');
 let room=null,maker=false,selected='',busy=false,notice,mode='',badLink=false,linkToken='';
 const all=()=>room.rows(),asks=()=>all().filter(e=>e.type==='ask').reverse();
 const active=()=>asks().find(e=>e.id===selected)||asks()[0];
 const bids=q=>all().filter(e=>e.type==='bid'&&e.ref===q.id).reverse();
 function flash(s){
  clearTimeout(notice);const el=$('#flash');el.textContent=s;el.hidden=false;
  notice=setTimeout(()=>el.hidden=true,3700)
 }
 function original(s,by){
  return by===room.me?h(s):`<span data-display dir="auto">${h(s)}</span>`
 }
 function localize(root){
  for(const span of root.querySelectorAll('[data-display]')){
   const text=span.textContent;
   if(!text)continue;
   Conversation.read(text,maker).then(result=>{
    if(!span.isConnected||result===text)return;
    span.textContent=result;
    if(!span.closest('.lv-ticket,#focus-card,.lv-tag')){
     const details=document.createElement('details');
     details.className='lv-original';
     details.innerHTML=`<summary>${say('View original','查看原文')}</summary><span dir="auto">${h(text)}</span>`;
     span.after(details)
    }
   }).catch(()=>{})
  }
 }
 function modal(name,title,html){
  mode=name;
  sheet.innerHTML=`<div class="lv-sheet-top"><h2 id="sheet-title">${h(title)}</h2>${ico('close','X',say('Close','关闭'))}</div><div class="lv-sheet-body">${html}</div>`;
  localize(sheet);if(!sheet.open)sheet.showModal();
  sheet.scrollTop=0;sheet.querySelector('[data-do=close]').focus({preventScroll:true,focusVisible:false})
 }
 function close(){sheet.close();sheet.textContent='';mode=''}
 sheet.addEventListener('cancel',e=>{e.preventDefault();close()});
 sheet.addEventListener('click',e=>{if(e.target===sheet)close()});
 const note=()=>say('Free test room · No account. Both devices must be online together to exchange data. The public relay receives encrypted packets and connection metadata. Use fictional information only.','免费测试，无需注册。双方同时在线时同步消息。公共中继接收加密数据及连接信息。请使用虚构资料。');
 function landing(){
  shell.innerHTML=`<div class="lv-launch">
  <div class="lv-intro"><div>${logo()}${language()}</div><div class="lv-art"><small>FORGELANE &nbsp; / &nbsp; LIVE</small><p>${say('From sample to quote.','从选样到报价')}</p></div></div>
  <div class="lv-start"><div class="lv-tag">${svg('MessagesSquare',16)} ${say('Two-device trial','双人实时测试')}</div>
  <h1>${badLink?say('Reopen your invitation','重新打开邀请'):say('Invite your factory','邀请工厂一起聊')}</h1>
  ${badLink?`<p>${say('The invitation is incomplete or invalid. Paste the full original link, including everything after #.','邀请不完整或无效。请粘贴原始完整链接，保留 # 后面的内容。')}</p>`:`<p>${say('Open a buyer room, then send the factory’s private link in WeChat. Chat, translate and compare quote revisions together.','你进入买家端，把专属工厂链接发到微信。对方点开就能用中文聊天、接收询价和回标。')}</p>
  ${button('new',say('Create buyer room','创建房间并邀请工厂'),'Plus','strong whole')}`}
  <details ${badLink?'open':''}><summary>${say('Already have an invite?','已有邀请链接？')}</summary>
  <form data-live="open"><textarea name="invite" spellcheck="false" aria-label="${say('Invitation URL','邀请链接')}" required maxlength="1800" placeholder="${say('Paste the full invitation','粘贴完整邀请链接')}"></textarea><button class="lv-btn strong">${say('Join room','进入房间')}</button></form></details>
  <div class="lv-foot">${svg('LockKeyhole',16)}<span>${note()}</span></div>
  <div class="lv-line"><a href="index.html?lang=${Language.current}&amp;v=13">← ${say('Material studio','返回场景选材')}</a><a href="workspace.html?view=chat&amp;lang=${Language.current}&amp;v=13">${say('Solo demo','单机体验')} →</a></div></div></div>`
 }
 async function start(token,invite){
  const next=await LiveChannel.open(token,invite);
  room=next;maker=room.me==='f';linkToken=token;selected=active()?.id||'';
  Conversation.liveMode();
  const u=new URL(url(room.me,token));u.searchParams.set('lang',Language.current);
  history.replaceState(null,'',u);
  workspace();room.start(update);
  if(invite)share(true)
 }
 function share(factory){
  const key=factory?room.invitation:linkToken;
  if(!key)return flash(say('Open the invitation on the browser that created this room.','请在创建房间的浏览器里查看工厂邀请。'));
  const link=url(factory?'f':room.me,key),qr=qrcode(0,'M');qr.addData(link);qr.make();
  modal(factory?'invite':'mine',factory?say('Invite the factory','邀请工厂'):say('Your own access','保存本人入口'),`
  <div class="lv-share"><img src="${qr.createDataURL(5,20)}" alt="QR"><b>${factory?say('Factory · Chinese','工厂端 · 中文'):maker?say('Factory · Personal link','工厂端 · 本人链接'):say('Buyer · Personal link','买家端 · 本人链接')}</b>
  <p>${factory?say('Copy this link and send it to one partner in WeChat. Keep this page open. Do not forward the buyer page.','复制下方工厂链接，单独发给微信里的合作伙伴。请保持本页打开，勿转发买家页面。'):say('Keep this link for yourself. Do not forward it.','这个链接仅供自己重新进入，请勿转发。')}</p></div>
  <textarea readonly id="accessLink" aria-label="${say('Access link','入口链接')}" spellcheck="false">${h(link)}</textarea>
  ${button('copy',factory?say('Copy factory invitation','复制工厂邀请链接'):say('Copy my link','复制本人链接'),'ClipboardCopy','strong whole')}
  ${factory?button('mine',say('Save my buyer link','另存我的买家入口'),'Bookmark','whole'):''}
  <small>${inviteText()}</small>`)
 }
 async function copy(){
  const input=$('#accessLink');let done=false;
  try{await navigator.clipboard.writeText(input.value);done=true}catch{
   input.focus();input.select();input.setSelectionRange(0,input.value.length);
   try{done=document.execCommand('copy')}catch{}
  }
  const msg=done?say('Copied','已复制'):say('Press and hold the link to copy','长按上方链接可手动复制');
  sheet.querySelector('[data-do=copy]').textContent=msg
 }
 function network(){
  modal('network',say('Room & connection','房间与连接'),`<div class="lv-tag">${svg('Lock',15)} ${maker?say('Factory','工厂端'):say('Buyer','买家端')} · ${h(room.room)}</div>
  <p id="network-status"></p>
  ${!maker&&room.invitation?button('invite',say('Invite factory','邀请工厂'),'Users','strong whole'):''}
  ${button('mine',say('Save my access link','保存本人入口'),'Bookmark','whole')}
  <div class="lv-rule"></div>
  <b>${say('Test relay','测试中继')}</b>
  <p>${say('Both phones need the same relay. If the first one fails, switch both devices to the backup.','两部手机须选同一个中继。主线路连接失败时，请双方一起切换备用线路。')}</p>
  <div class="lv-routes">${['EMQX','HiveMQ'].map((r,i)=>button('route'+i,r,i===room.route?'Check':'',i===room.route?'tint':'')).join('')}</div>
  ${button('retry',say('Reconnect & sync','重新连接并同步'),'RefreshCcw','whole')}
  <p>${note()} ${say('Keep your original link and browser data. This test supports up to 120 events with no permanent server history.','请保留原始入口和浏览器数据。每个房间最多 120 条记录，无永久云端历史。')}</p>
  <small>${inviteText()}</small>
  ${button('leave',say('Leave room','退出房间'),'ChevronLeft','whole')}`);
  status()
 }
 function workspace(){
  const draft=$('#chat textarea')?.value||'';
  shell.innerHTML=`<div class="lv-app">
  <div class="lv-top"><div>${logo()}<span class="lv-role">${maker?say('Factory','工厂端'):say('Buyer','买家端')}</span></div>
   <div>${!maker&&room.invitation?button('invite',say('Invite','邀请工厂'),'Users','light'):''}${language()}${ico('network','Settings2',say('Room settings','房间设置'))}</div></div>
  <div class="lv-work">
   <aside class="lv-rail"><div class="lv-line"><strong>${say('Inquiries','询价单')}</strong>${!maker?ico('ask','Plus',say('New RFQ','新询价')):''}</div>
   <div id="tickets"></div><div class="lv-policy">${svg('LockKeyhole',15)}<span>${say('Encrypted test · Sample data only','加密测试 · 仅限虚构资料')}</span></div></aside>
   <section id="chat" class="talk-center">
   <div class="lv-head">
    <div class="talk-avatar ${maker?'tone-3':''}">${svg(maker?'Building2':'Factory',20)}</div>
    <div class="lv-person"><b>${maker?say('US buyer','美国买家'):say('Factory partner','合作工厂')}</b>
    <button type="button" id="presence" data-do="network"></button></div>
    ${button('requests',say('RFQs','询价单'),'FileText','lv-open-list')}
    ${!maker?button('ask',say('New RFQ','发询价'),'Plus','strong'):''}
   </div>
   <div id="focus-card"></div>
   <div class="talk-bar">${Conversation.options(maker,false)}<span>${svg('Lock',13)} ${say('Trial','测试')} · ${h(room.room)}</span></div>
   <div id="feed" class="talk-posts" role="log" aria-live="polite"></div>
   <div id="warning" hidden></div>${Conversation.compose({id:'live'},maker,draft)}
   </section>
   <aside class="lv-info" id="side"></aside>
  </div></div>`;
  const root=$('#chat');Conversation.bind(root,maker,workspace);
  const form=root.querySelector('form');form.dataset.live='chat';
  update('data',true);fit()
 }
 function status(){
  if(!room||!$('#presence'))return;
  const presence=$('#presence'),state=room.peer?'peer':room.connected?'alone':'down';
  const msg=room.peer?say('Both online','双方在线'):room.connected?say('Waiting for partner','等待对方上线'):say('Connecting · Settings','连接中 · 设置');
  presence.className=state;presence.textContent=msg;
  if($('#network-status'))$('#network-status').textContent=msg+' · '+(room.route?'HiveMQ':'EMQX');
  const pending=all().filter(e=>e.by===room.me&&!room.received(e.id)).length;
  const warn=$('#warning');
  const str=!room.durable?say('Storage unavailable. Keep this tab open.','本地存储不可用，请勿关闭页面。'):all().length>=room.limit?say('Room full. Start a new room.','房间已满，请新建房间。'):pending&&!room.peer?say('Waiting to deliver · Keep both pages open','等待送达 · 请双方保持页面打开'):'';
  warn.textContent=str;warn.hidden=!str;
  for(const el of document.querySelectorAll('[data-receipt]')){
   const ok=room.received(el.dataset.receipt);
   el.textContent=ok?say('Delivered','已送达'):say('Pending','待送达');el.classList.toggle('ok',ok)
  }
 }
 const total=(q,b)=>b.match&&q.qty>=b.moq?money(q.qty*b.cents):say('Check terms','需复核');
 function chips(){
  return asks().map(q=>{
   const b=bids(q)[0];
   return `<button class="lv-ticket ${q.id===selected?'chosen':''}" data-do="pick:${q.id}"><small>${label(q)}</small><strong>${original(q.title,q.by)}</strong><span>${q.qty} ${unit(q.unit)} · ${b?money(b.cents):say('Awaiting bid','待回标')}</span></button>`
  }).join('')||`<p class="lv-dim">${say('Your RFQs will appear here.','询价单会显示在这里。')}</p>`
 }
 function details(q){
  if(!q)return `<div class="lv-room-image"></div><h3>${say('Room guide','联调步骤')}</h3>
  <ol>${(maker?[say('Wait for the buyer to send an RFQ.','等待买家发来询价。'),say('Confirm the specs in chat.','在聊天里核实规格。'),say('Enter a unit price, MOQ and lead time.','填写单价、起订量和交期。')]:[say('Send your partner the factory link.','把工厂邀请发给合作伙伴。'),say('Send a message or create an RFQ.','发送消息或发起询价。'),say('Review the factory’s quotes here.','在这里核对工厂的回标。')]).map(s=>' <li>'+s+'</li>').join('')}</ol><p class="lv-dim">${note()}</p>`;
  const quotes=bids(q),b=quotes[0];
  return `<div class="lv-line"><small>${label(q)}</small><span class="lv-tag">${b?say('Quoted','已回标'):say('Open','待报价')}</span></div>
  <h3 dir="auto">${original(q.title,q.by)}</h3><p class="lv-spec" dir="auto">${original(q.spec,q.by)}</p>
  <div class="lv-line"><span>${say('Order quantity','采购数量')}</span><b>${q.qty} ${unit(q.unit)}</b></div>
  ${maker?button('bid:'+q.id,b?say('Revise quote','修改报价'):say('Submit quote','填写回标'),'Pencil','strong whole'):''}
  ${quotes.map((t,i)=>`<div class="lv-bid ${i?'past':''}">
   <div class="lv-line"><small>${i?say('Previous','历史报价'):say('Current','当前报价')} · V${quotes.length-i}</small><span>EXW · USD</span></div>
   <strong>${money(t.cents)} <small>/ ${unit(q.unit)}</small></strong>
   <p>MOQ ${t.moq} · ${t.days} ${say('days','天')}</p>
   ${!t.match?`<p>${say('Different specifications','规格有差异')}</p>`:''}
   ${t.moq>q.qty?`<p>${say('MOQ not met','未达到起订量')}</p>`:''}
   <p class="lv-spec" dir="auto">${original(t.note,t.by)}</p>
   <div class="lv-line"><span>${say('Goods total','货值合计')}</span><b>${total(q,t)}</b></div></div>`).join('')}
  <p class="lv-dim">${say('Check the original specifications and quote before proceeding. Shipping, duties and taxes excluded. Test only.','请对照聊天原文确认规格与报价。不含物流和税费，仅供联调。')}</p>`
 }

 function summary(){
  const q=active(),b=q&&bids(q)[0];
  $('#tickets').innerHTML=chips();$('#side').innerHTML=details(q);
  $('#focus-card').innerHTML=!q?'':`<button type="button" data-do="detail"><span>${svg('FileText',16)} ${original(q.title,q.by)}</span><b>${maker?(b?say('Revise','修改报价'):say('Quote now','去回标')):b?money(b.cents):say('Details','详情')} ${svg('ChevronRight',15)}</b></button>`;
  localize($('#side'));localize($('#tickets'));localize($('#focus-card'));
  if(mode==='detail')modal('detail',say('Inquiry details','询价详情'),details(q))
 }
 function update(reason,stick=false){
  if(reason==='data'){
   const list=all(),box=$('#feed'),fromBottom=box.scrollHeight-box.scrollTop-box.clientHeight,top=box.scrollTop;
   const recent=list.at(-1);
   if(recent?.type==='ask')selected=recent.id;
   if(recent?.type==='bid')selected=recent.ref;
   summary();
   const rows=list.map(e=>({...e,mine:e.by===room.me,created:e.at,body:e.type==='chat'?e.body:e.type==='ask'?[e.title,e.spec].filter(Boolean).join('\n'):e.note}));
   if(!rows.length){
    box.innerHTML=`<div class="lv-empty">${svg('MessagesSquare',30)}<h3>${maker?say('Ready for the buyer','等待买家发来询价'):say('Start a conversation','开始双人对话')}</h3>
    <p>${maker?say('Send a greeting or wait for an RFQ. Replies translate on your device.','可以先发消息打招呼。收到询价后，点卡片就能回标。'):say('Share the factory invitation, then keep both pages open to chat and quote.','把工厂邀请发给对方。两人同时打开页面，就能聊天和报价。')}</p>
    ${!maker&&room.invitation?button('invite',say('Copy invitation','查看工厂邀请'),'Users','tint'):''}<small>${say('Test only · Use fictional information','仅限测试 · 请勿发送真实商业资料')}</small></div>`
   }else{
    Conversation.paint(box,rows,maker);
    box.querySelectorAll('article').forEach((el,i)=>{
     const m=rows[i];
     if(m.mine)el.querySelector('.talk-time').insertAdjacentHTML('beforeend',`<span data-receipt="${m.id}"></span>`);
     if(m.type==='chat')return;
     const ask=m.type==='ask',q=ask?m:asks().find(a=>a.id===m.ref);
     if(!q)return;
     const bubble=el.querySelector('.talk-bubble');
     bubble.classList.add('lv-deal');
     bubble.insertAdjacentHTML('afterbegin',`<div class="lv-kind">${svg(ask?'FileText':'FileCheck2',16)} ${ask?say('Inquiry','询价单'):say('Factory quote','工厂回标')} · ${label(q)}</div>
     <div class="lv-value">${ask?q.qty+' '+unit(q.unit):money(m.cents)+' / '+unit(q.unit)+' · EXW'}</div>
     ${ask?'':`<div class="lv-meta">MOQ ${m.moq} · ${m.days} ${say('days','天')} · ${total(q,m)}</div>`}`);
     const quote=maker&&ask&&!bids(q).length;
     bubble.insertAdjacentHTML('beforeend',button((quote?'bid:':'pick:')+q.id,quote?say('Submit quote','填写回标'):say('Review details','查看详情'),'ChevronRight','lv-card-btn'))
    })
   }
   if(stick||fromBottom<65||recent?.by===room.me)box.scrollTop=box.scrollHeight;else box.scrollTop=top
  }
  status()
 }
 function num(k,l,max,v='',marker=''){
  return `<label>${l}<input type="number" name="${k}" value="${v}" required min="${marker?'.01':'1'}" max="${max}" step="${marker?'.01':'1'}" inputmode="${marker?'decimal':'numeric'}"></label>`
 }
 const submit=t=>`<p class="error" role="alert"></p><button class="lv-btn strong whole" type="submit">${svg('Send',16)} ${t}</button>`;
 function ask(){
  if(maker)return;
  modal('ask',say('New inquiry','发起询价'),`<form data-live="ask">
  <label>${say('Product','商品名称')}<input name="title" required maxlength="100" placeholder="${say('e.g. White oak cabinet','例如，白橡木地柜')}"></label>
  <div class="lv-cols">${num('qty',say('Quantity','采购数量'),999999)}
   <label>${say('Unit','单位')}<select name="unit">${Object.keys(units).map(c=>`<option value="${c}">${unit(c)}</option>`).join('')}</select></label></div>
  <label>${say('Specifications','规格要求')}<textarea name="spec" maxlength="750" placeholder="${say('Size, finish, sample and lead time','尺寸、工艺、打样和交期要求')}"></textarea></label>
  ${button('sampleAsk',say('Use example','填入测试样例'),'Sparkles','tint')}<small>${say('USD · EXW · Trial only, no order is placed.','美元出厂价 · 只用于测试，不产生订单。')}</small>${submit(say('Send inquiry','发送询价'))}</form>`)
 }
 function bid(id){
  const q=asks().find(e=>e.id===id);if(!maker||!q)return;
  selected=id;const b=bids(q)[0];
  modal('bid',b?say('Revise quote','修改报价'):say('Submit quote','提交回标'),`<form data-live="bid" data-id="${id}">
   <div class="lv-line"><strong>${original(q.title,q.by)}</strong><b style="white-space:nowrap">${q.qty} ${unit(q.unit)}</b></div>
   <p class="lv-spec" dir="auto">${original(q.spec,q.by)}</p>
   ${num('price',say('Unit price','美元单价')+' · USD / '+unit(q.unit)+' · EXW',999999.99,b?(b.cents/100).toFixed(2):'','$')}
   <div class="lv-cols">${num('moq',say('MOQ','起订量'),999999,b?.moq??1)}${num('days',say('Lead time (days)','生产周期（天）'),3650,b?.days)}</div>
   <label>${say('Specification match','规格核对')}<select name="match" required><option value="">${say('Choose','请选择')}</option><option value="yes" ${b?.match?'selected':''}>${say('Matches','符合要求')}</option><option value="no" ${b&&!b.match?'selected':''}>${say('Alternative','有差异，提供替代方案')}</option></select></label>
   <label>${say('Terms and deviations','报价说明与差异')}<textarea name="note" maxlength="600">${h(b?.note)}</textarea></label>
   <div id="bidtotal"></div>${submit(say('Send quote','发送回标'))}</form>`);
  const form=sheet.querySelector('form');
  form.oninput=()=>{
   const el=form.elements;el.note.required=el.match.value==='no';
   $('#bidtotal').textContent=el.price.value?say('EXW total','出厂货值合计')+' · '+total(q,{match:el.match.value==='yes',moq:Number(el.moq.value),cents:Math.round(+el.price.value*100)}):''
  };form.oninput()
 }
 async function action(key){
  const [a,arg]=key.split(':');
  if(a==='new'){
   if(!window.crypto?.subtle)throw Error('unsupported');
   const tokens=await LiveChannel.create();return start(tokens.buyer,tokens.factory)
  }
  if(a==='close')return close();
  if(!room)return;
  switch(a){
   case 'mine':return share(false);
   case 'invite':return share(true);
   case 'copy':return copy();
   case 'network':return network();
   case 'retry':room.retry();return close();
   case 'route0':case 'route1':room.retry(Number(a.at(-1)));return network();
   case 'leave':room.stop();location.replace('live.html?lang='+Language.current+'&v=13');return;
   case 'ask':return ask();
   case 'sampleAsk':{
    const f=sheet.querySelector('form').elements;
    f.title.value='White oak base cabinets';f.qty.value='38';f.unit.value='pc';f.spec.value='30 inches wide, matte finish. Please confirm sample availability.';return
   }
   case 'requests':return modal('requests',say('Inquiries','询价单'),chips()+(!maker?button('ask',say('New RFQ','发起询价'),'Plus','strong whole'):''));
   case 'bid':return bid(arg);
   case 'pick':selected=arg;summary();return modal('detail',say('Inquiry details','询价详情'),details(active()));
   case 'detail':return maker?bid(active().id):modal('detail',say('Inquiry details','询价详情'),details(active()))
  }
 }
 function report(err){
  const text=err.message==='full'?say('Start a new room. This one is full.','本房间已满，请新建房间。'):err.message==='input'?say('Please check the fields.','请检查输入内容。'):say('Unable to open. Check the complete link or try another browser.','无法打开，请确认链接完整或换系统浏览器重试。');
  const error=sheet.open&&sheet.querySelector('form .error');
  if(error)error.textContent=text;else flash(text)
 }
 document.addEventListener('click',e=>{
  const btn=e.target.closest('[data-do]');if(!btn||busy)return;
  btn.disabled=true;action(btn.dataset.do).catch(report).finally(()=>btn.disabled=false)
 });
 document.addEventListener('submit',async e=>{
  e.preventDefault();if(busy)return;
  const form=e.target,v=Object.fromEntries(new FormData(form)),type=form.dataset.live;
  busy=true;
  try{
   if(type==='open'){
    const key=v.invite.trim().split('#').at(-1).split(/[?&\s]/)[0];
    if(!LiveChannel.access.test(key))throw Error('invite');
    Language.set(key.startsWith('L1f.')?'zh':'en');return await start(key)
   }
   let payload;
   if(type==='ask')payload={type,title:v.title.trim(),qty:+v.qty,unit:v.unit,spec:v.spec.trim()};
   if(type==='bid')payload={type,ref:form.dataset.id,cents:Math.round(+v.price*100),moq:+v.moq,days:+v.days,match:v.match==='yes',note:v.note.trim()};
   if(type==='chat')payload={type,body:v.body.trim()};
   if(!payload||type==='bid'&&!payload.match&&!payload.note)throw Error('input');
   await room.send(payload);
   if(type==='chat'){form.elements.body.value='';form.elements.body.dispatchEvent(new Event('input'))}
   if(sheet.open)close();
   $('#feed').scrollTop=$('#feed').scrollHeight
  }catch(err){report(err)}finally{busy=false}
 });
 function fit(){
  const view=window.visualViewport;
  if(!view)return;
  const keyboard=view.scale===1&&view.height<innerHeight-65;
  shell.style.setProperty('--vh',keyboard?view.height+'px':'100dvh');shell.style.setProperty('--vtop',keyboard?view.offsetTop+'px':'0px')
 }
 window.addEventListener('hashchange',()=>{if(location.hash.slice(1)!==linkToken)location.reload()});
 window.visualViewport?.addEventListener('resize',fit);window.visualViewport?.addEventListener('scroll',fit);
 document.addEventListener('fl-language',()=>{if(!room)landing();else workspace()});
 async function init(){
  const hash=location.hash.slice(1).split(/[?&]/)[0],joining=new URL(location.href).searchParams.has('join');
  if(!hash&&!joining)return landing();
  try{await start(hash)}catch{badLink=true;landing()}
 }
 init()
})();
