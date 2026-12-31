import {role,preview,api,observe} from './store.js'
export {role,preview,api}
export const $=(s,node=document)=>node.querySelector(s)
export const el=$('#app'),sheet=$('#sheet'),zoom=$('#zoom')
const langkey='fl17-'+role+'-language'
export const en=(new URL(location.href).searchParams.get('lang')||localStorage.getItem(langkey)||'zh')==='en'
document.documentElement.lang=en?'en':'zh-CN'
export const t=(zh,eng)=>en?eng:zh
document.title='ForgeLane · '+(role==='buyer'?t('建材采购','Materials'):t('工厂工作台','Supplier'))
export const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
export const icon=(key,n=21)=>`<svg aria-hidden="true" focusable="false" width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${glyphs[key]||''}</svg>`
export const btn=(op,ico,label,val='',cls='ico')=>`<button type="button" class="${cls}" data-act="${op}" data-key="${esc(val)}" aria-label="${esc(label)}" title="${esc(label)}">${icon(ico)}</button>`
export const money=n=>'$'+Number(n).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:4})
export const categories={hardware:t('五金配件','Hardware'),wood:t('木材地板','Wood & floors'),bath:t('厨房卫浴','Kitchen & bath'),surfaces:t('瓷砖石材','Tile & stone'),lighting:t('照明电气','Lighting'),doors:t('门窗围护','Doors'),tools:t('涂料工具','Paint & tools'),steel:t('钢材结构','Steel'),other:t('户外及其他','Outdoor & more')}
export const state={me:null,products:[],threads:[]}
export const actions={}
export const forms={}
let updateUI,stamp=0,current='',noticeTimer,online=false,dispose=null
export const brand=`<button class="brand" data-act="home" aria-label="ForgeLane">${'<img src="assets/mark.svg" alt="">'}FORGELANE</button>`
export const language=`<button class="language" data-act="language">${icon('Globe',18)}${t('EN','中文')}</button>`
export const helper=()=>`<div class="infoLine">${preview?t('案例演示 · 操作只存在本浏览器，请勿填真实资料','Demo · Saved in this browser only. Use sample data.'):state.demo?t('本机联调 · 仅供测试','Local test · Sample data only'):t('专属试用 · 仅限双方','Private trial')}${preview?'':`<span id="status">${live()}</span>`}</div>`
const live=()=>online?t('实时连接','Live'):t('正在重连…','Reconnecting…')
export const foot=()=>`<footer><div>© ForgeLane &nbsp; · &nbsp; ${t('示例数据，仅本机演示','Demo only. No payment.')}</div><div>${preview?`<a target="_blank" rel="noopener" href="cases/${role==='buyer'?'maker':'shop'}/">${role==='buyer'?t('打开工厂演示 ↗','Supplier demo ↗'):t('打开买家演示 ↗','Buyer demo ↗')}</a>`:''}<button data-act="install">${t('添加到手机桌面','Add to Home Screen')}</button>${!preview&&!state.demo?`<button data-act="logout">${t('退出','Log out')}</button>`:''}</div></footer>`
export function notice(text){
 const n=$('#notice');n.textContent=text;
 if(n.showPopover&&!n.matches(':popover-open')){n.setAttribute('popover','manual');n.showPopover?.()}clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>{n.textContent='';n.hidePopover?.()},4000)
}
export function problem(err){
 if(err?.code===401)return login()
 notice(/sku/i.test(err.message)?t('货号已存在，请换一个','SKU already exists'):err.message==='Factory not found'?t('此样品尚未绑定工厂，请选已发布的商品','Choose a listed product with a supplier'):err.userMessage||t('操作未完成，请检查输入、网络和存储空间','Check your inputs, network and available storage.'))
}
export function userError(msg){return Object.assign(Error(msg),{userMessage:msg})}
export const closeBtn=()=>btn('close','X',t('关闭','Close'))
export function clean(fn){dispose?.();dispose=fn}
export function show(content,css='',label='ForgeLane'){
 clean();current='';sheet.className=css;sheet.setAttribute('aria-label',label)
 sheet.innerHTML=content
 if(!sheet.open)sheet.showModal()
 sheet.scrollTop=0
}
sheet.onclose=()=>{clean();current='';sheet.replaceChildren()}
for(const dialog of [sheet,zoom])dialog.addEventListener('click',e=>{
 if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}
})
actions.close=()=>zoom.open?zoom.close():sheet.close()
actions.language=()=>{const l=t('en','zh');localStorage.setItem(langkey,l);const u=new URL(location.href);u.searchParams.set('lang',l);location.assign(u)}
actions.logout=async()=>{await api('/logout',{});location.reload()}
actions.install=()=>show(`<div class="pad"><div class="line"><h2>${t('添加到手机桌面','Add to Home Screen')}</h2>${closeBtn()}</div><p>iPhone · Safari</p><p>${t('打开分享菜单，选择「添加到主屏幕」，开启「作为网页 App 打开」。','Tap Share, Add to Home Screen, then Open as Web App.')}</p><p>Android · Chrome</p><p>${t('菜单中选择「添加到主屏幕」或「安装应用」。','Select Add to Home Screen or Install app from the menu.')}</p><small>${t('需联网使用。公开演示在不同浏览器或独立安装间不共享数据。','Internet required. Separate demo installations do not share data.')}</small></div>`,'small')
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-act]');if(!b||b.disabled)return
 try{await actions[b.dataset.act]?.(b.dataset.key,b)}catch(err){problem(err)}
})
document.addEventListener('submit',async e=>{
 const f=e.target;e.preventDefault()
 if(!forms[f.id]||f.dataset.busy)return
 const b=e.submitter;f.dataset.busy='1';if(b)b.disabled=true
 try{await forms[f.id](Object.fromEntries(new FormData(f)),f)}catch(err){problem(err)}finally{delete f.dataset.busy;if(b)b.disabled=false}
})
function login(){
 if(sheet.open)sheet.close();if(zoom.open)zoom.close()
 Object.assign(state,{products:[],threads:[],me:null});stamp++
 el.innerHTML=`<main class="gate"><form id="login" class="stack"><div class="brand"><img src="assets/mark.svg" alt="">FORGELANE</div><h1>${role==='buyer'?t('买家登录','Buyer sign in'):t('工厂登录','Supplier sign in')}</h1><p>${t('请打开专属邀请链接，或粘贴对应的试用码。','Open your private invitation link or paste your invite code.')}</p><label>${t('专属邀请码','Private invitation code')}<input name="code" type="password" autocomplete="one-time-code" required></label><button class="primary">${t('进入','Sign in')}</button>${language}</form></main>`
}
forms.login=async v=>{try{await api('/login',{code:v.code.trim()});location.reload()}catch{notice(t('邀请码无效或已过期','Invalid or expired invitation'))}}
// A write and its next refresh may request the same snapshot concurrently.
// Await a fresh read for each action rather than returning stale product IDs.
let updates=Promise.resolve()
export function refresh(){return updates=updates.then(loadState,loadState)}
async function loadState(){
 const key=++stamp
 try{
  const data=await api('/state');if(data===null)return true
  if(key!==stamp)return
  Object.assign(state,data);updateUI()
  if(sheet.open&&current)renderLog();return true
 }catch(e){
  if(e.code===401)login()
  else if(!state.me)el.innerHTML=`<main class="gate"><div>${t('连接失败，请检查浏览器存储和网络','Check browser storage and connection.')}<br><button class="primary" data-act="retry">${t('重试','Retry')}</button></div></main>`
  else if(e.code)problem(e)
 }
}
actions.retry=()=>location.reload()
export async function start(render){
 updateUI=render;await refresh()
 if(state.me)observe(refresh,v=>{online=v;if($('#status'))$('#status').textContent=live()})
}
export const date=iso=>new Date(iso).toLocaleString(t('zh-CN','en-US'),{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})
const party=x=>(role==='factory'?x.buyerName:x.factoryName)||t(role==='buyer'?'工厂':'买家',role==='buyer'?'Supplier':'Buyer')
export const labelThread=x=>x.name.includes(' · ')&&/[\u4e00-\u9fa5]/.test(x.name.split(' · ')[1])?x.name.split(' · ')[en?0:1]:x.name
export const latest=x=>x.quotes.at(-1)
export const threadRows=arr=>arr.map(x=>`<button class="threadRow" data-act="thread" data-key="${esc(x.id)}"><span><strong>${esc(labelThread(x))}</strong><small>${esc(party(x))} · ${esc(x.sku)} · ${x.qty.toLocaleString()} · ${date(x.createdAt)}</small></span><span>${latest(x)?money(latest(x).price):t('待报价','Pending')}${icon('ChevronRight',17)}</span></button>`).join('')
actions.inbox=()=>show(`<div class="pad"><div class="line"><h2>${t('询价与消息','Inquiries')}</h2>${closeBtn()}</div><div id="rows">${threadRows(state.threads)||t('暂无询价，先从商品详情发起。','Start an inquiry on a product.')}</div></div>`,'small')
actions.thread=id=>{
 const x=state.threads.find(i=>i.id===id);if(!x)return
 const factory=role==='factory'
 show(`<div class="chatTop"><div class="line"><h2>${esc(labelThread(x))}</h2>${closeBtn()}</div>
 <div class="ref">${esc(party(x))} · ${esc(x.sku)} · ${t('数量','Qty')} ${x.qty.toLocaleString()} · ${esc(x.spec)}</div></div>
 <div id="log" role="log" aria-label="${t('消息记录','Messages')}"></div>
 <div class="compose"><button data-act="target" id="chatTarget">${chatTarget()}</button>
 ${factory?`<details class="quoteForm"><summary>${icon('FileText',18)} ${t('填写或更新报价','Send or revise a quote')}</summary><form id="offer" class="stack">
 <div class="three">${numberField('price',t('单价 USD','Price USD'),latest(x)?.price||'',true)}${numberField('moq',t('起订量','MOQ'),latest(x)?.moq||x.qty)}${numberField('days',t('交期 / 天','Days'),latest(x)?.days||15)}</div>
 <input name="note" aria-label="${t('报价备注','Terms')}" placeholder="${t('含税、运费、样品等条款','Tax, shipping, samples…')}" maxlength="2000"><button class="primary">${t('提交报价','Send quote')}</button></form></details>`:''}
 <form id="send"><input autocomplete="off" name="text" aria-label="${t('输入消息','Message')}" placeholder="${t('输入消息，对方可查看翻译','Message with translation')}" required maxlength="5000"><button class="primary" aria-label="${t('发送','Send')}">${icon('Send',19)}</button></form>
 <small>${t('自动翻译仅供参考，请核对原文与报价。','Check original messages and quote terms.')}</small></div>`,'chat',labelThread(x))
 current=id;renderLog()
}
export const numberField=(name,label,value='',decimal=false)=>`<label>${label}<input type="number" name="${name}" inputmode="${decimal?'decimal':'numeric'}" min="${decimal?'0.0001':1}" max="1000000000" step="${decimal?'0.0001':1}" value="${esc(value)}" required></label>`
function renderLog(){
 const x=state.threads.find(i=>i.id===current),log=$('#log')
 if(!x||!log)return
 const events=[...x.messages,...x.quotes].sort((a,b)=>a.createdAt.localeCompare(b.createdAt))
 if(log.dataset.count===String(events.length))return
 log.dataset.count=events.length
 log.innerHTML=`<p class="center">${date(x.createdAt)} · ${t('已发起询价','Inquiry sent')}</p>`+events.map((m,i)=>{
 const quote=m.price!==undefined,self=(quote?'factory':m.role)===role
 return `<div class="message ${self?'self':''} ${quote?'bid':''}"><div>${quote?`<small>${t('工厂报价','Quotation')} · USD</small><b>${money(m.price)} × ${x.qty} = ${money(m.price*x.qty)}</b><small>${t('起订量','MOQ')} ${m.moq} · ${m.days} ${t('天交期','days')}${x.qty<m.moq?t(' · 未达起订量',' · Below MOQ'):''}</small>`:''}<span data-line="${i}">${esc(quote?m.note:m.text)}</span></div><time>${date(m.createdAt)}</time></div>`
 }).join('')
 log.scrollTop=log.scrollHeight
 for(const n of log.querySelectorAll('.message:not(.self) [data-line]'))translate(n,log)
}
// Keep terminology visible alongside free-text translation. Never change amounts or specs.
const terms=[['cabinet pull','橱柜拉手'],['pull handle','拉手'],['hole spacing','孔距'],['soft-close hinge','缓冲铰链'],['minimum order quantity','起订量'],['lead time','交期'],['finish sample','饰面样板'],['solid brass','实心黄铜'],['birch plywood','桦木胶合板'],['oak','橡木'],['wood flooring','木地板'],['glazed tile','釉面砖'],['ex-factory price','出厂价'],['powder coating','粉末喷涂'],['thickness','厚度'],['diameter','直径']]
export function glossary(body,to){
 return terms.filter(([a,b])=>to==='en'?body.includes(b):body.toLowerCase().includes(a)).map(([a,b])=>to==='en'?b+' = '+a:a+' = '+b).slice(0,3)
}
let chatLanguage=localStorage.getItem(langkey+'-chat')||(role==='buyer'?'en':'zh')
function chatTarget(){return t('翻译为','Translate to ')+(chatLanguage==='zh'?'中文':'English')}
actions.target=()=>{chatLanguage=chatLanguage==='zh'?'en':'zh';localStorage.setItem(langkey+'-chat',chatLanguage);$('#chatTarget').textContent=chatTarget();$('#log').dataset.count='';renderLog()}
actions.retryTranslation=async(_,button)=>{const node=button.parentNode;node.textContent=node.dataset.original;await translate(node,$('#log'),true)}
async function translate(node,log,retry=false){
 const body=node.textContent;if(!body)return
 const to=chatLanguage
 try{
  const from=await LocalTranslator.detect(body)
  if(!from||from===to)return
  node.dataset.original=body
  let result=await LocalTranslator.translate(from,to,body,mb=>{if(node.isConnected&&mb)node.innerHTML=esc(body)+'<small class="terms">'+t('正在加载翻译包 ','Loading language pack ')+mb+' MB…</small>'},retry)
  node.textContent=body
  if(to==='en'&&body.includes('拉手'))result=result.replace(/\bhand[- ]hand(s?)\b/gi,'pull handle$1').replace(/\b(oak|brass|wood|cabinet|drawer|steel|door) hand(s?)\b/gi,'$1 pull handle$2')
  const labels=glossary(body,to)
  if(node.isConnected&&result!==body){
   const bottom=log.scrollHeight-log.scrollTop-log.clientHeight<70
   node.innerHTML=esc(result)+(labels.length?'<small class="terms">'+esc(labels.join(' · '))+'</small>':'')+'<details><summary>'+t('查看原文','Show original')+'</summary>'+esc(body)+'</details>'
   if(bottom)log.scrollTop=log.scrollHeight
  }
 }catch{if(node.isConnected){node.dataset.original=body;node.innerHTML=esc(body)+'<button data-act="retryTranslation" class="retryText">'+t('重试翻译','Retry translation')+'</button>'}}
}
forms.send=async(v,f)=>{
 if(!current||!v.text.trim())return
 await api('/threads/'+current+'/messages',{text:v.text.trim()})
 if(f.elements.text.value===v.text)f.reset()
 await refresh()
}
forms.offer=async(v,f)=>{
 if(!current)return
 await api('/threads/'+current+'/quotes',{price:+v.price,moq:+v.moq,days:+v.days,note:v.note})
 f.parentElement.open=false;await refresh();notice(t('已回标','Quote sent'))
}
