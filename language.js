'use strict';
// Keep untranslated source nodes and the user's draft intact across in-place locale switches.
const Language=(()=>{
 const key='fl.demo.locale',initial=new URL(location.href).searchParams.get('lang'),saved=()=>{try{return localStorage.getItem(key)}catch{return null}};
 let lang=(initial||saved())==='en'?'en':'zh';
 const sources=new WeakMap(),values=new WeakMap(),attrs=['aria-label','title','placeholder','alt'];
 const protectedTags='script,style,noscript,textarea,code,pre,[data-verbatim],[data-language]';
 const quote=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 const keys=Object.keys(phrases).sort((a,b)=>b.length-a.length);
 const matchers=['en','zh'].map(l=>{
  const re=keys.filter(k=>(phrases[k][+(l==='zh')]!==k||k.includes(' '))&&!k.startsWith('·')).map(quote);
  return new RegExp(re.join('|'),'g')
 });
 function translate(raw,to=lang){
  if(!raw||!/[\u3400-\u9fffA-Za-z]/.test(raw))return raw;
  let s=raw.trim().replace(/\s+/g,' ');
  const ix=+(to==='zh');
  if(Object.hasOwn(phrases,s))return phrases[s][ix];
  if(!ix&&!/[\u3400-\u9fff]/.test(s))return raw;
  if(ix&&!/[A-Za-z]/.test(s))return raw;
  if(/^\w{1,6}-\d{2,}/.test(s)&&!s.includes(' '))return raw;
  if(s.startsWith('30 in · White oak · Soft close 30 英寸'))return ix?'30 英寸白橡木地柜，含缓冲铰链':'30 in · White oak · Soft close';
  if(s.startsWith('24 in · Shaker base cabinet · Mist blue 24 英寸'))return ix?'24 英寸雾蓝色厨房地柜，请确认打样时间。':'24 in · Mist blue Shaker base cabinet. Confirm sample lead time.';
  if(s.startsWith('本次按每 ')&&!ix)return 'Enter the EXW unit price in USD. Only the requesting buyer sees this bid. Previous versions are retained.';
  if(!ix&&s.includes('，在这里发布产品'))return translate(s.split('，')[0],'en')+'. Publish products, receive inquiries and submit quotes directly to buyers.';
  if(s.includes(' | '))return s.split(' | ').map(v=>translate(v,to)).join(' | ');
  if(ix){
   if(s.includes('Existing holes · 5 in center to center. No redrilling.'))s=s.replace('Existing holes · 5 in center to center. No redrilling.','原有孔距为 5 英寸，不重新打孔。');
   if(s.startsWith('The offer is $'))s=s.replace(/^The offer is (\$[\d,.]+) lower for ([\d,]+) pulls\./,'$2 只拉手合计可节省 $1。');
   if(/^[\d.]+\s+(?:in|mm|ft) (?:wide|high|tall|length|thick|diameter|centers|depth)$/.test(s)){
    const [n,unit,dim]=s.split(' ');return translate(dim,'zh')+' '+n+' '+({in:'英寸',ft:'英尺',mm:'mm'}[unit])
   }
   s=s.replace(/^All (\d+) categories$/,'全部 $1 个品类').replace(/^Results for “(.*)”$/,'“$1”的搜索结果')
    .replace(/(\d+) comparable$/,'$1 份可比报价').replace(/(\d+) quotes$/,'$1 份报价')
    .replace(/(\d+) (days|production days)\b/g,'$1 天').replace(/([0-9]) in\b/g,'$1 英寸').replace(/([0-9]) ft\b/g,'$1 英尺')
    .replace(/([0-9]) yd\b/g,'$1 码').replace(/([0-9]) lb\b/g,'$1 磅')
    .replace(/(\d+) × (unit|each|piece)\b/g,'$1 件').replace(/^RFQ · /,'询价 · ');
  }
  const result=s.replace(matchers[ix],(part,index,source)=>{
   if(/^[a-zA-Z]/.test(part)&&/[a-zA-Z0-9]/.test(source[index-1]||''))return part;
   if(/[a-zA-Z]$/.test(part)&&/[a-zA-Z]/.test(source[index+part.length]||''))return part;
   return phrases[part][ix]
  });
  return result
 }
 function remember(el,k,value){
  let data=sources.get(el);if(!data){data={};sources.set(el,data)}
  if(!data[k]||value!==data[k].last)data[k]={raw:value};
  const r=data[k],source=r.raw;
  const copy=source.trim()?source.replace(/\S[\s\S]*\S|\S/,s=>translate(s)):source;
  r.last=copy;return copy
 }
 function text(node){
  if(!node.parentElement||node.parentElement.closest(protectedTags)||!node.data.trim())return;
  const v=remember(node,'text',node.data);
  if(v!==node.data)node.data=v
 }
 function link(a){
  const raw=a.getAttribute('href');
  if(!/^(index|workspace|live|factory)\.html(\?|$)/.test(raw))return;
  const url=new URL(raw,location.href);
  url.searchParams.set('lang',lang);url.searchParams.set('v','15');
  const next=url.pathname.split('/').pop()+url.search+url.hash;
  if(next!==raw)a.setAttribute('href',next)
 }
 function element(el){
  if(el.closest('[data-conversation]'))return;
  if(el.matches('[data-language]')){
   const label=lang==='zh'?'English':'简体中文';
   el.title=label;el.setAttribute('aria-label',lang==='zh'?'EN · English':'中文 · 简体中文');
   const value=lang==='zh'?'EN':'中文';
   if(el.textContent!==value)el.textContent=value;
   el.lang=lang==='zh'?'en':'zh-Hans';return
  }
  if(el.tagName==='A')link(el);
  if(el.matches('textarea[name=rows]'))return;
  if(el.hasAttribute('data-preset')&&!el.closest('[data-verbatim]')){
   if(!values.has(el))values.set(el,{source:el.value,last:el.value});
   const v=values.get(el);
   if(el.value===v.last){v.last=translate(v.source);el.value=v.last}
  }
  for(const k of attrs){
   if(!el.hasAttribute(k))continue;
   const src=el.getAttribute(k),v=remember(el,k,src);
   if(v!==src)el.setAttribute(k,v)
  }
 }
 function switcher(){
  return '<button type="button" class="language-pill" data-language>EN</button>'
 }
 function update(root){
  if(!root.isConnected)return;
  if(root.nodeType===3){text(root);return}
  if(root.nodeType!==1||root.matches('script,style,noscript,code,pre,[data-verbatim]'))return;
  if(root.tagName==='TEXTAREA'){element(root);return}
  if(root.matches('.showbar>div,.dialog-head,.dtop,.loupe-opts')&&!root.querySelector('[data-language]')){
   if(root.matches('.showbar>div'))root.insertAdjacentHTML('beforeend',switcher());
   else root.lastElementChild.insertAdjacentHTML('beforebegin',switcher())
  }
  if(root.matches('.showbar')&&!root.querySelector('[data-language]'))root.firstElementChild.insertAdjacentHTML('beforeend',switcher());
  if(root.matches('.loupe')&&!root.querySelector('[data-language]'))root.querySelector('[data-lens=close]').insertAdjacentHTML('beforebegin',switcher());
  element(root);
  const nodes=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  while(nodes.nextNode())text(nodes.currentNode);
  root.querySelectorAll('[title],[aria-label],[alt],[placeholder],[data-preset],[data-language],a[href]').forEach(element)
 }
 function save(){
  document.documentElement.lang=lang==='zh'?'zh-Hans':'en';
  try{localStorage.setItem(key,lang)}catch{}
 }
 function apply(){
  save();update(document.body);update(document.querySelector('title'))
 }
 const observer=new MutationObserver(changes=>{
  for(const ch of changes){
   if(ch.type==='attributes'){if(!ch.target.hasAttribute('data-language'))element(ch.target)}
   else if(ch.type==='characterData')text(ch.target);
   else for(const node of ch.addedNodes)update(node)
  }
 });
 const top=document.querySelector('.showbar>div');if(top)top.insertAdjacentHTML('beforeend',switcher());
 apply();
 observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:attrs});
 document.addEventListener('click',ev=>{
  const b=ev.target.closest('[data-language]');if(!b)return;
  ev.preventDefault();ev.stopPropagation();
  set(lang==='zh'?'en':'zh');
 },true);
 function set(value){
  lang=value;
  try{const url=new URL(location.href);url.searchParams.set('lang',lang);history.replaceState(history.state,'',url)}catch{}
  apply();document.dispatchEvent(new Event('fl-language'))
 }
 function canonical(form,payload){
  for(const field of form.querySelectorAll('[data-preset]')){
   const v=values.get(field);
   if(v&&field.value===v.last)payload[field.name]=v.source
  }
 }
 function both(s){return s+' '+translate(s,'zh')+' '+translate(s,'en')}
 return {get current(){return lang},translate,both,canonical,switcher,set}
})();
