'use strict';
// Only fetch static language resources. Text stays in the Web Worker or browser translator.
const LocalTranslator=(()=>{
 const dir='engine/language/',remote='https://firefox-settings-attachments.cdn.mozilla.net/main-workspace/translations-models/';
 const bank=new Map(),pending=new Map(),failed=new Set();
 const phrases=[
  ['Will 90 cartons cover 1,500 square feet including cutting waste?', '90 箱能铺 1,500 平方英尺吗？请把切割损耗也算进去。'],
  ['Please confirm the actual coverage per carton first. We will list waste and spare cartons separately.', '请先确认每箱的实际覆盖面积。我们会把损耗和备用箱数分开列。'],
  ['Please include the coverage per carton and the sample lead time in the quote.', '请在报价里注明每箱覆盖面积和寄样时间。'],
  ['Can you quote 200 pulls in one finish, packed together?', '200 个拉手做统一饰面、合并包装，能再报个价吗？'],
  ['Yes. One finish and bulk packing bring the price down by $0.30 per pull.', '可以。统一饰面和包装，每件可以再降 0.30 美元。'],
  ['Our minimum is 40 sets. The price includes hoses but excludes international shipping.', '起订量是 40 套。报价含软管，不含国际运费。'],
  ['Please send the installation drawing and certification details before we approve the sample.', '确认样品前，请先发安装图和认证资料。'],
  ['Can you keep one shade lot for the whole order?', '整批订单可以保证同一个色号批次吗？'],
  ['Yes. We will schedule a single production lot once the shade is confirmed.', '可以。确认色号后安排同批次生产。'],

  ['Could you confirm the sample size?','能确认一下样板的尺寸吗？'],
  ['Yes, the sample is 150 × 150 mm. We’ll ship it within five days of confirmation.','可以，样板为 150 × 150 mm。确认后五天内寄出。'],
  ['Can you send a finish sample before production?','量产前可以寄一块饰面样板吗？'],
  ['Please confirm the EXW price and minimum order quantity.','请确认出厂价和最小起订量。'],
  ['How many days will production take after sample approval?','确认样品后，生产需要多少天？'],
  ['Yes, we can send a sample within five days.','可以，我们能在五天内寄出样品。'],
  ['Please confirm the dimensions and the finish.','请确认尺寸和表面处理工艺。'],
  ['Production takes 20 days after sample approval.','确认样品后，生产周期为 20 天。'],
  ['We need 38 white oak cabinets for a project in Boston. Can you do a matte finish?','波士顿的项目需要 38 件白橡木橱柜。可以做哑光吗？'],
  ['Yes, we can use a matte clear coat. The EXW price is $82.25 per unit, with 20 days for production after sample approval.','可以做哑光清漆。出厂价每件 $82.25，确认样品后 20 天完成生产。'],
  ['Thank you!','谢谢！'],['Hello','你好'],['Thank you','谢谢'],['Yes','可以'],['No','不行'],['Hi','您好'],['Thanks','多谢']
 ];
 const key=(a,b,s)=>JSON.stringify([a,b,s]);
 for(const [en,zh] of phrases){
  bank.set(key('en','zh',en),zh);bank.set(key('zh','en',zh),en);
 }
 const normalize=tag=>{
  const l=(tag||'en').toLowerCase().split('-')[0];
  if(l==='zh')return /hant|tw|hk|mo/i.test(tag)?'zh-TW':'zh';
  return ({no:'nb',fil:'tl',iw:'he',in:'id'})[l]||l
 };
 const device=()=>normalize(navigator.language);
 async function detect(s){
  const t=s.replace(/(?:https?:\/\/|www\.)\S+|\S+@\S+/gi,'').trim();
  if(!/\p{L}/u.test(t))return '';
  if(/[\u3041-\u30fa]/.test(t))return 'ja';
  if(/[\uac00-\ud7af]/.test(t))return 'ko';
  if(/[\u3400-\u9fff]/.test(t))return 'zh';
  if(/\b(the|could|would|how|you|what|what's|which|when|price|can we|we|need|ship|quote|order|please|confirm|sample|cabinets?|oak|delivery|hi|hello|thanks|thank|yes|no problem|good|many|faucets?)\b/i.test(t)&&/^[\x00-\x7F\s’“”×–—°]+$/.test(t))return 'en';
  if(/^(ok|exw|moq|sku|usd|fob|ddp|cnc|rmb|m[m²]|cm|kg|ft)$/i.test(t))return '';
  if(/\b(hola|gracias|cuánto|buenos días|cuesta|cuántos)\b/i.test(t))return 'es';
  if(/\b(bonjour|merci|combien)\b/i.test(t))return 'fr';
  try{
   const best=(await import('../engine/language/detect.js')).detectAll(t)[0];
   if(best&&best.accuracy>=.035)return normalize(best.lang)
  }catch{}
  return /^[\x00-\x7F\s]+$/.test(t)?'en':'und'
 }
 let registry,worker,active,serial=Promise.resolve(),timeout,request=0;
 function pairs(){
  return registry??=(async()=>{
   const r=await fetch(dir+'pairs.json?v=10');
   if(!r.ok)throw Error('registry');
   return r.json()
  })().catch(e=>{registry=null;throw e})
 }
 const hex=hash=>Array.from(new Uint8Array(hash),c=>c.toString(16).padStart(2,'0')).join('');
 async function binary([file,hash,size]){
  const compressed=file.endsWith('.pack'),url=(compressed?dir:remote)+file;
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),120000);
  try{
   let cache;
   try{cache=await caches.open('fl-language-1')}catch{}
   const saved=await cache?.match(url).catch(()=>null);
   const response=saved||await fetch(url,{signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer'});
   if(!response.ok)throw Error('download');
   const buffer=await response.arrayBuffer();
   if(buffer.byteLength!==size||hex(await crypto.subtle.digest('SHA-256',buffer))!==hash){
    if(saved)await cache.delete(url);
    throw Error('language file')
   }
   if(cache&&!saved)cache.put(url,new Response(buffer)).catch(()=>{});
   if(!compressed)return buffer;
   return new Response(new Blob([buffer]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  }finally{clearTimeout(timer)}
 }
 function release(){worker?.terminate();worker=null;active=null;clearTimeout(timeout)}
 function rpc(name,args,transfer=[]){
  const id=++request;
  return new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>reject(Error('timeout')),40000);
   worker.onmessage=({data})=>{
    if(data.id!==id)return;
    clearTimeout(timer);if(data.error)reject(Error('engine'));else resolve(data.result)
   };
   worker.onerror=()=>{clearTimeout(timer);reject(Error('engine'))};
   worker.postMessage({name,args,id},transfer)
  })
 }
 async function run(from,to,text,progress,retry){
  const k=from+'-'+to,spec=(await pairs())[k];
  if(!spec||(!window.DecompressionStream&&spec[0][0].endsWith('.pack'))||!window.WebAssembly||!window.Worker){
   const config={sourceLanguage:from,targetLanguage:to};
   if(window.Translator&&await Translator.availability(config)==='available'){
    const tr=await Translator.create(config);
    try{return await tr.translate(text)}finally{tr.destroy()}
   }
   throw Error('unsupported')
  }
  if(failed.has(k)&&!retry)throw Error('retry');
  clearTimeout(timeout);
  try{
   if(active!==k){
    release();
    progress(Math.ceil(spec.reduce((n,row)=>n+row[2],0)/1e6));
    worker=new Worker(dir+'translator-worker.js');
    await rpc('initialize',[{cacheSize:128}]);
    const a=await Promise.all(spec.map(binary));
    await rpc('loadTranslationModel',[{from,to},{model:a[0],shortlist:a[1],vocabs:a.slice(2)}],a);
    active=k;failed.delete(k)
   }
   progress(0);
   const result=await rpc('translate',[{models:[{from,to}],texts:[{text,html:false,qualityScores:false}]}]);
   const out=result[0]?.target?.text?.trim();
   if(!out)throw Error('empty');
   timeout=setTimeout(release,120000);
   return out
  }catch(e){failed.add(k);release();throw e}
 }
 function translate(from,to,body,progress=()=>{},retry=false){
  const k=key(from,to,body);
  if(!from||!to||to==='off'||from===to)return Promise.resolve(body);
  if(bank.has(k))return Promise.resolve(bank.get(k));
  if(pending.has(k)){const job=pending.get(k);job.listeners.push(progress);progress(job.status);return job.promise}
  const job={listeners:[progress],status:0};
  const report=n=>{job.status=n;job.listeners.forEach(f=>f(n))};
  async function task(){
   if(from==='und')throw Error('unsupported');
   let result;
   if(from!=='en'&&to!=='en'){
    const mid=bank.get(key(from,'en',body))||await run(from,'en',body,report,retry);
    result=bank.get(key('en',to,mid))||await run('en',to,mid,report,retry)
   }else result=await run(from,to,body,report,retry);
   if(bank.size>500)bank.delete([...bank.keys()][phrases.length*2]);
   bank.set(k,result);return result
  }
  job.promise=serial.then(task).finally(()=>pending.delete(k));
  serial=job.promise.catch(()=>{});pending.set(k,job);
  return job.promise
 }
 return {detect,translate,device,pairs,phrases,peek:(from,to,s)=>bank.get(key(from,to,s))}
})();
