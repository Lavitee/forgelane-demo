'use strict';
// Pixels and parsed document text exist only in the current page. No image upload endpoint.
const Reader=(()=>{
 const engine=new URL('engine/',document.baseURI).href;
 const aliases={
 P128:/\b(?:bar pulls?|cabinet (?:pulls?|handles?)|drawer pulls?)\b|拉手/i,
 P160:/square pulls?|方形拉手/i,P096:/arch pulls?/i,P076:/cup pulls?/i,
 K032:/round knobs?|cabinet knobs?|圆钮/i,K025:/knurled knobs?/i,
 H110:/concealed hinges?|110°.*hinge|暗铰链/i,H105:/soft.close hinges?|cabinet hinges?|缓冲铰链/i,
 S018:/drawer slides?|ball.bearing slides?|抽屉滑轨/i,
 W018:/plywood|胶合板/i,W012:/\bMDF\b|密度板/i,W011:/\bOSB\b|定向刨花板/i,
 F075:/oak floor|wood floor|engineered (?:oak|wood)|hardwood|橡木地板|实木复合地板/i,F007:/\bSPC\b|\bLVP\b|vinyl (?:plank|floor)|click.lock|石塑/i,
 F024:/parquet|herringbone|人字拼/i,T096:/slat(?:ted)? (?:wall|panel)|木条墙板/i,T525:/base ?boards?|踢脚线/i,D096:/deck boards?|decking/i,
 C036:/subway tile|backsplash tile|地铁砖/i,C012:/mosaic|马赛克/i,C024:/porcelain tile|marble.look|floor tiles?|地砖/i,
 B006:/basin (?:faucet|tap)|lavatory faucet|面盆龙头/i,B015:/pull.down faucet|kitchen (?:faucet|tap)|厨房龙头/i,
 B010:/shower ?heads?|花洒/i,B024:/shower drain|linear drain|地漏/i,B018:/towel (?:bar|rack)|毛巾杆/i,B019:/\bsinks?\b|洗手盆|台下盆/i,
 A101:/interior (?:wall )?paint|wall paint|latex paint|内墙漆/i,A102:/cabinet (?:enamel|paint)|木器漆/i,A009:/paint roller/i,A025:/sash brush/i,A048:/painter.?s tape/i,
 A106:/taping knife/i,A125:/tape measure/i,A212:/spirit level/i,A120:/sanding disc/i,
 M050:/steel tub|square hollow|方钢管/i,M040:/angle steel|角钢/i,M150:/\bi.beam|工字钢/i,M358:/steel studs?|metal studs?|轻钢龙骨/i,M016:/rebar|螺纹钢/i,M038:/hex bolts?|六角螺栓/i,
 L060:/passage lever|door handles?|门把手/i,L040:/butt hinges?|door hinges?|平开合页/i,L090:/door closers?|闭门器/i
 };
 const families=[[/\bflooring\b|地板/i,['F075','F007','F024']], [/\btiles?\b|瓷砖/i,['C024','C036','C012']], [/\bfaucets?\b|水龙头/i,['B015','B006']], [/\bhinges?\b|铰链/i,['H105','H110','L040']], [/\bpaint\b|涂料/i,['A101','A102']], [/\b(?:kitchen|base|wall) cabinets?\b|橱柜/i,['W018','W012','P128','H105']]];
 const unitNames={each:['each','ea','pcs','pieces','pc','个','件'],piece:['pc','pcs','piece','pieces','件'],carton:['ctn','ctns','boxes','box','carton','cartons','箱'],sheet:['sheet','sheets','张'],pair:['pairs','pair','对'],set:['sets','set','套'],can:['can','cans','桶'],panel:['panel','panels','块'],roll:['rolls','roll','卷'],length:['length','lengths','根'],pack:['pack','packs','包']};
 function amount(line,sku){
  const u=product(sku).unit,terms=unitNames[u]||[u,u==='box'?'boxes':u+'s'];
  const ms=[...line.matchAll(new RegExp('(?:^|[\\s:=])([1-9]\\d{0,6})\\s*('+terms.join('|')+')(?![a-z])','ig'))];
  if(ms.length!==1||/\/|per (?:pack|room|box|set|carton)|\b(?:exclude|remove|existing|no supply)\b/i.test(line))return '';
  return +ms[0][1]
 }
 function schedule(lines){
  const found=new Map();
  for(let row of lines.slice(0,3500)){
   const line=row.text.trim().slice(0,480);if(!line)continue;
   let ids=line.toUpperCase().match(/\b[A-Z]\d{3}\b/g)?.filter(product)||[];
   if(!ids.length){const text=line.toLowerCase();ids=FL.products.filter(p=>p.variant===0&&(text.includes(p.name.toLowerCase())||line.includes(p.zh))).map(p=>p.sku)}
   if(!ids.length)ids=Object.keys(aliases).filter(k=>aliases[k].test(line));
   let alternatives;
   if(!ids.length){alternatives=families.find(([x])=>x.test(line))?.[1];if(alternatives)ids=[alternatives[0]]}
   if(ids.includes('T525'))ids=ids.filter(k=>k!=='W012');
   if(ids.includes('F024'))ids=ids.filter(k=>k!=='F075');
   for(const sku of new Set(ids)){
    const n=ids.length===1?amount(line,sku):'';
    const prev=found.get(sku);
    if(prev){if(n&&prev.qty&&+prev.qty!==n){prev.qty='';prev.conflict=true}if(n&&!prev.conflict&&!prev.qty){prev.qty=n;prev.cite=line;prev.y=row.y}
     if(prev.cite!==line&&prev.cite.length<160)prev.cite+=' · '+line;continue}
    found.set(sku,{sku,qty:n,cite:line,y:row.y,alts:alternatives,reason:'Drawing text',hazard:/\b(?:exclude|remove|existing|by owner|salvage)\b/i.test(line)})
   }
  }
  return [...found.values()]
 }
 function groupText(items,view){
  const lines=[];
  for(const el of items.slice(0,16000)){
   if(!el.str?.trim())continue;
   const [x,y]=view.convertToViewportPoint(el.transform[4],el.transform[5]);
   const baseline=Math.round(y*1000/view.height);
   let row=lines.find(t=>Math.abs(t.baseline-baseline)<5);
   if(!row)lines.push(row={baseline,cells:[]});
   row.cells.push({x,text:el.str})
  }
  return lines.sort((a,b)=>a.baseline-b.baseline).map(t=>({text:t.cells.sort((a,b)=>a.x-b.x).map(c=>c.text).join(' '),y:t.baseline/10}))
 }
 const cvs=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
 function resized(img,w,h,max){
  const k=max/Math.max(w,h),c=cvs(w*k,h*k),g=c.getContext('2d',{willReadFrequently:true});g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(img,0,0,c.width,c.height);return c
 }
 async function source(file,pg){
  if(!file.size||file.size>25*1024*1024)throw Error('Choose a non-empty file under 25 MB.');
  const signature=new Uint8Array(await file.slice(0,12).arrayBuffer());
  const isPDF=String.fromCharCode(...signature.slice(0,5))==='%PDF-';
  if(isPDF){
   const pdfjs=await import('./engine/pdf.min.mjs');
   pdfjs.GlobalWorkerOptions.workerSrc=engine+'pdf.worker.min.mjs';
   const task=pdfjs.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false,standardFontDataUrl:engine+'standard_fonts/',useSystemFonts:true,disableFontFace:false,stopAtErrors:false,maxImageSize:33000000});
   try{
    const doc=await task.promise;
    const sheet=await doc.getPage(pg),view=sheet.getViewport({scale:1}),v=sheet.getViewport({scale:1900/Math.max(view.width,view.height)});
    const canvas=cvs(v.width,v.height);
    const raw=await sheet.getTextContent();
    await sheet.render({canvas,viewport:v,annotationMode:0}).promise;
    return {canvas,pages:doc.numPages,isPDF,lines:groupText(raw.items,v)}
   }catch(err){throw Error(err.name==='PasswordException'?'Use an unlocked PDF.':'Could not read that PDF sheet. Try a PNG export.')}
   finally{await task.destroy()}
  }
  const magic=String.fromCharCode(...signature);
  if(![137,255].includes(signature[0])&&!magic.startsWith('RIFF')&&!magic.includes('ftyp'))throw Error('Use a JPEG, PNG, WebP image or an unlocked PDF.');
  const img=new Image();const url=URL.createObjectURL(file);
  try{img.src=url;await img.decode();if(Math.min(img.width,img.height)<50)throw Error();
   return {canvas:resized(img,img.width,img.height,Math.min(1900,Math.max(img.width,img.height))),pages:1,isPDF:false,lines:[]}
  }catch{throw Error('Cannot open image. Export as JPEG or PNG and retry.')}finally{URL.revokeObjectURL(url)}
 }
 let loaded;
 function script(){
  if(!loaded)loaded=new Promise((resolve,reject)=>{const s=document.createElement('script');s.onload=resolve;s.onerror=()=>{loaded=null;reject(Error('OCR engine unavailable. Retry the drawing.'))};s.src=engine+'tesseract.min.js';document.head.appendChild(s)});
  return loaded
 }
 async function words(canvas,signal){
  await script();signal.throwIfAborted();
  const w=await Tesseract.createWorker('eng',1,{workerPath:engine+'worker.min.js',workerBlobURL:false,corePath:engine+'tesseract-core-lstm.js',langPath:engine.slice(0,-1),gzip:false,cacheMethod:'none',errorHandler:()=>{}});
  const stop=()=>w.terminate();signal.addEventListener('abort',stop,{once:true});
  try{
   signal.throwIfAborted();await w.setParameters({tessedit_pageseg_mode:'11'});
   let result=await w.recognize(canvas,{}, {text:true,blocks:true});
   const lines=result.data.blocks?.flatMap(b=>b.paragraphs.flatMap(t=>t.lines.map(l=>({text:l.text,y:100*l.bbox.y1/canvas.height}))))||[];
   // Rejoin neighboring sparse table cells when they share a baseline.
   if(lines.length){
    const rows=[];for(const l of lines.sort((a,b)=>a.y-b.y)){const row=rows.find(r=>Math.abs(r.y-l.y)<.61);if(row)row.text+=' '+l.text.trim();else rows.push({text:l.text.trim(),y:l.y})}return rows
   }
   return result.data.text.split('\n').map(text=>({text}))
  }finally{signal.removeEventListener('abort',stop);stop()}
 }
 function photo(canvas,signal){
  const c=resized(canvas,canvas.width,canvas.height,513),width=c.width,height=c.height;
  const bytes=c.getContext('2d').getImageData(0,0,width,height).data,rgb=new Uint8Array(width*height*3);
  for(let i=0,j=0;i<bytes.length;i+=4){rgb[j++]=bytes[i];rgb[j++]=bytes[i+1];rgb[j++]=bytes[i+2]}
  return new Promise((resolve,reject)=>{
   const w=new Worker(engine+'segment.js');
   const die=()=>{clearTimeout(timer);signal.removeEventListener('abort',stop);w.terminate()};
   const stop=()=>{die();reject(Error('Image model could not finish. Try again or add materials manually.'))};
   const timer=setTimeout(stop,65000);signal.addEventListener('abort',stop,{once:true});w.onerror=stop;
   w.onmessage=({data})=>{if(data.problem)return stop();die();resolve(data)};
   w.postMessage({rgb,width,height},[rgb.buffer])
  })
 }
 function areas({labels,w,h}){
  const f=Array(151).fill(0);for(const a of labels)f[a]++;
  const has=(k,t=.003)=>f[k]/labels.length>t,bath=[38,66,146,28].some(k=>has(k));
  const plans=[
   [[11,45,36],'Cabinetry',['P128','W018','K032','H105','W012','P160','R032','R031'],.012],
   [[4],'Floor',bath?['C024','C012','F007']:['F075','F007','F024','C024'],.012],
   [[48],'Sink',bath?['B019','B006']:['B015','B019'],.003],
   [[38,146],'Bath or shower',['B010','B024','C024'],.004],
   [[82],'Towels',['B018'],bath?.007:.032],
   [[46,71,78],'Counter area',['C036','C024','B015'],.012],
   [[25,63],'Shelving',['W018','W012'],.01],
   [[15],'Door',['R027','R026','L060','L040','L090'],.022],
   [[1],'Wall',bath?['C024','C036','A101']:['A101','C036','T096'],.055],
   [[9],'Window',['R029','R030'],.023],
   [[37,83],'Lighting',['R051','R053','R052','R054'],.004],
   [[6],'Ceiling',['A101'],.06]
  ];
  const out=[],seen=new Set();
  for(const [classes,reason,alts,min] of plans){
   const ids=classes.filter(k=>has(k,.001)),count=ids.reduce((a,i)=>a+f[i],0);
   if(count<labels.length*min||count>labels.length*.974)continue;
   const sku=alts.find(k=>!seen.has(k));if(!sku)continue;seen.add(sku);
   let x=0,y=0;
   labels.forEach((v,i)=>{if(ids.includes(v)){x+=i%w;y+=Math.floor(i/w)}});
   x/=count;y/=count;
   let minD=Infinity,pt=0;
   labels.forEach((v,i)=>{if(ids.includes(v)){const dist=(i%w-x)**2+(Math.floor(i/w)-y)**2;if(dist<minD){pt=i;minD=dist}}});
   out.push({sku,reason,alts,qty:'',ids,x:100*(pt%w)/w,y:100*Math.floor(pt/w)/h})
  }
  return out
 }
 function imageMode(canvas){
  const c=resized(canvas,canvas.width,canvas.height,110),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
  let white=0,color=0,dark=0,l=0,v=0;
  for(let i=0;i<d.length;i+=4){const [r,g,b]=[d[i],d[i+1],d[i+2]];if(Math.min(r,g,b)>225)white++;if(Math.max(r,g,b)-Math.min(r,g,b)>24)color++;if(g<160)dark++;v+=g*g;l+=g}
  const n=d.length/4;
  return v/n-(l/n)**2<14?'blank':(white/n>.52&&color/n<.19&&dark/n<.43)?'plan':'photo'
 }
 async function scan(file,pg,forced,notify,signal){
  notify('Opening the file…');const s=await source(file,pg);signal.throwIfAborted();
  const type=imageMode(s.canvas);let mode=forced==='ocr'?'plan':forced==='auto'?(s.isPDF&&s.lines.length>=3?'plan':type):forced;
  const data={...s,mode,items:[],via:'',preview:s.canvas.toDataURL('image/jpeg',.92)};
  if(type==='blank'&&!s.lines.length){data.via='No image detail';return data}
  if(mode==='plan'){
   data.via='PDF text';let items=schedule(s.lines);
   if(!items.length||forced==='ocr'){
    notify('Reading English callouts…',data.preview);data.via='English OCR';
    data.lines=await words(s.canvas,signal);items=schedule(data.lines).map(item=>({...item,qty:''}))
   }
   data.items=items
  }else{
   notify('Finding surfaces and fixtures…',data.preview);
   data.regions=await photo(s.canvas,signal);data.items=areas(data.regions);data.via='AI room scan'
  }
  return data
 }
 return {scan,areas,schedule,amount}
})();
