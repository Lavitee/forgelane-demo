import {featured} from './cases.js'
import {catalog} from '../v17/catalog.js'
import {loadPhotos,media} from './store.js'
import {clean,api,preview,start,refresh,state,actions,forms,$,el,sheet,esc,t,icon,btn,brand,language,helper,foot,money,show,closeBtn,numberField,threadRows,latest,notice,categories,userError} from './common.js'
import {gallery,display} from './view.js'
const tabs={work:[t('工作台','Overview'),'LayoutGrid'],requests:[t('询价与回标','Inquiries'),'MessageCircle'],products:[t('我的商品','Products'),'Package'],studio:[t('拍摄与建模','Capture'),'Boxes']}
let tab='work',filter='',frames=[],editing,processing=false,version=0
const add=`<button data-act="edit" class="primary">${icon('Plus',19)}${t('模拟上架','Try listing')}</button>`
function frame(){
 el.innerHTML=`${helper()}<header class="deskTop"><div class="wrap">${brand}<span>${t('工厂中心','Supplier Center')}</span>${language}</div></header>
 <main class="desk wrap"><nav aria-label="${t('主导航','Navigation')}">${Object.entries(tabs).map(([k,[l,i]])=>`<button data-act="tab" data-key="${k}">${icon(i,20)}${l}</button>`).join('')}</nav><div class="office"><div class="line"><h1></h1>${add}</div><div id="deskBody"></div>${foot()}</div></main>`
}
function render(){
 if(!$('#deskBody'))frame()
 document.querySelectorAll('.desk nav button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.key===tab)))
 $('h1').textContent=tabs[tab][0]
 const waiting=state.threads.filter(x=>!latest(x)),quoted=state.threads.filter(latest)
 const list=filter==='pending'?waiting:filter==='quoted'?quoted:state.threads
 const stats=`<div class="stats">${[['pending',t('待报价','Awaiting quote'),waiting.length,'Clock'],['quoted',t('已回标','Quoted'),quoted.length,'FileCheck2'],['products',t('在售商品','Listed products'),state.products.length,'Package']].map(([k,l,n,i])=>`<button data-act="stat" data-key="${k}"><span>${icon(i,18)}${l}</span><b>${n}</b>${icon('ChevronRight',17)}</button>`).join('')}</div>`
 const requests=`<section class="panel"><div class="line"><h2>${t('采购询价','Buyer requests')}</h2>${tab==='work'?`<button data-act="tab" data-key="requests">${t('查看全部','View all')}${icon('ChevronRight',16)}</button>`:`<select id="filter" aria-label="${t('询价状态','Status')}">${Object.entries({'':t('全部','All'),pending:t('待报价','Pending'),quoted:t('已回标','Quoted')}).map(([k,v])=>`<option value="${k}" ${filter===k?'selected':''}>${v}</option>`).join('')}</select>`}</div>${threadRows(list.slice(0,tab==='work'?5:undefined))||`<div class="empty">${icon('Inbox',28)}${t('暂无对应询价。买家询价后，在这里沟通并提交报价。','No requests yet. Buyer inquiries and quotes appear here.')}</div>`}</section>`
 const samples=`<section class="panel sampleList"><h2>${t('上架示例','Sample listings')}</h2><p>${t('查看 12 款商品的图册和美规写法。示例不计入在售。','12 sample listings with US dimensions. Excluded from inventory.')}</p>
 <div class="sampleItems">${featured.map(id=>{const p=catalog.find(y=>y.sku===id);return `<button data-act="reference" data-key="${p.sku}"><img src="${p.card}" alt="" loading="lazy"><span><strong>${esc(t(p.cn,p.name))}</strong><small>${id} · ${money(p.price)}</small></span></button>`}).join('')}</div></section>`
 const inventory=`<section class="panel"><div class="line"><h2>${t('商品管理','Listings')}</h2><small>${state.products.length}</small></div>
 ${state.products.map(p=>`<div class="listing"><button data-act="view" data-key="${esc(p.id)}"><img src="${esc(p.photos[0])}" alt=""><span><strong>${esc(p.name)}</strong><small>${esc(p.sku)} · ${money(p.price)} ${p.modelUrl?'· 3D':''} ${p.photos.length>=8?'· 360°':''}</small></span></button><aside>${p.modelUrl?btn('annotate','MapPin',t('标注部位','Label parts'),p.id):''}${btn('edit','Pencil',t('编辑','Edit'),p.id)}</aside></div>`).join('')||`<div class="empty">${t('发布第一款商品，买家就能看到图片、规格和起订量。','Publish a product with photos, specifications and minimum quantity.')}${add}</div>`}</section>`
 const studio=`<section class="learn"><img src="assets/shop/hardware.webp" alt=""><div><small>FORGELANE STUDIO</small><h2>${t('让买家转动你的产品','Show every angle')}</h2><p>${t('上传一圈照片，生成可拖动的 360° 展示。','Turn one ring of photos into a 360° spin.')}</p><button class="outline" data-act="tab" data-key="studio">${t('查看拍摄指南','Capture guide')}${icon('ChevronRight',16)}</button></div></section>`
 const guide=`<section class="panel guide">${state.demo?`<button class="outline" data-act="practice">${icon('MapPin',18)} ${t('发布样品并练习 3D 标注','List demo item & label its 3D model')}</button>`:''}<h2>${t('01　环拍展示','01　Photo spin')}</h2><p>${t('固定相机、光线和背景，转动产品，每 15° 拍一张，共 24 张。按角度顺序命名并上传，首张作为封面。8–48 张会自动开启拖动环看。','Fix the camera and lighting. Rotate the product by 15° between shots. Name 24 photos in sequence. The first is the cover. Upload 8–48 for a spin.')}</p>
 <h2>${t('02　获取三维模型','02　3D reconstruction')}</h2><p>${t('给哑光且有纹理的产品拍高、中、低三圈原图，相邻重叠约 70% 或以上，补拍底面和凹槽。保留相机原片，在支持的 Mac 上用配套工具重建，或请工厂导出 CAD 模型。','For textured, matte objects, capture high, middle and low rings with ≥70% overlap. Include recesses and the base. Keep the originals for the Mac capture tool or export from CAD.')}</p>
 <h2>${t('03　校准并发布','03　Verify and publish')}</h2><p>${t('透明、镜面、抛光金属优先用工程模型。用卡尺核对孔距和外形尺寸，填入规格。发布商品时可附带 GLB 模型，不会自动推断精确尺寸。','Choose CAD for transparent or reflective parts. Verify dimensions with calipers. Enter them as specs and attach a GLB when publishing. Measurements are never inferred.')}</p>${add}</section>`
 $('#deskBody').innerHTML=tab==='work'?stats+requests+studio:tab==='requests'?requests:tab==='products'?inventory+samples:guide
 if($('#filter'))$('#filter').onchange=e=>{filter=e.target.value;render()}
}
actions.tab=k=>{tab=k;filter='';render();window.scrollTo(0,0)}
actions.stat=k=>{tab=k==='products'?k:'requests';filter=k==='products'?'':k;render()}
actions.home=()=>actions.tab('work')
actions.reference=id=>{
 const p=catalog.find(x=>x.sku===id);if(!p)return
 show(`<div class="pad"><div class="line"><h2>${esc(t(p.cn,p.name))} · ${id}</h2>${closeBtn()}</div>${gallery(p)}<h3>${t('规格示例','Sample specifications')}</h3><p>${esc([t(p.cm,p.material),t(p.cf,p.finish),t(p.cs,p.spec),p.us,t(p.cd,p.detail)].filter(Boolean).join(' · '))}</p><p>${t('示例出厂价','Sample EXW')} ${money(p.price)} / ${t(p.cu,p.unit)} · MOQ ${p.moq}</p></div>`,'small')
 display(0)
}
actions.view=async id=>{
 const p=state.products.find(x=>x.id===id);if(!p)return
 await loadPhotos(p)
 show(`<div class="pad"><div class="line"><h2>${esc(p.name)}</h2>${closeBtn()}</div>${gallery(p)}<p>${esc(p.spec)}</p>${p.modelUrl?`<button class="outline" data-act="annotate" data-key="${p.id}">${icon('MapPin')}${t('标注部位','Label parts')}</button>`:''}</div>`,'small')
 display(p.modelUrl?'model':p.photos.length>=8?'spin':0)
}
actions.edit=id=>{
 const p=editing=state.products.find(x=>x.id===id)||{}
 frames=[];processing=false;version++
 show(`<div class="pad"><div class="line"><h2>${id?t('编辑商品','Edit product'):t('模拟上架','Try listing')}</h2>${closeBtn()}</div><form class="stack" id="listing">
 <label>${t('商品名称','Title')}<input required maxlength="180" name="name" value="${esc(p.name)}" placeholder="${t('例如，缎面黄铜橱柜拉手','Satin brass cabinet pull')}"></label>
 <div class="two"><label>${t('工厂货号','SKU')}<input required maxlength="80" name="sku" value="${esc(p.sku)}"></label>
 <label>${t('分类','Category')}<select name="category">${Object.entries(categories).map(([k,l])=>`<option value="${k}" ${p.category===k?'selected':''}>${l}</option>`).join('')}</select></label></div>
 <div class="two">${numberField('price',t('单价 / 美元','Unit price USD'),p.price,true)}${numberField('moq',t('最小起订量','Minimum order'),p.moq||1)}</div>
 <label>${t('规格与尺寸','Dimensions & specifications')}<textarea required name="spec" maxlength="2000" placeholder="${t('写明英制 / 公制尺寸、材质和表面处理','US and metric dimensions, material, finish')}">${esc(p.spec)}</textarea></label>
 <label class="drop">${icon('Upload')} ${t('商品照片 · 1 至 48 张','Photos · 1 to 48')}<input id="files" multiple accept="image/jpeg,image/png,image/webp,image/heic,image/heif" type="file"></label>
 <small>${t('首张为封面，8 张起自动环看。请按角度编号。','First photo is the cover. Number files by angle. 8+ enable spin.')} ${id?t('不选保留原图。','Leave blank to keep photos.'):''}</small>
 <div id="frames"></div><span id="progress" role="status"></span>
 <label>${t('附加三维模型（可选）','3D model (optional)')}<input id="modelFile" type="file" accept=".glb,model/gltf-binary"></label>
 <small>${t('内嵌贴图的 GLB 文件，上限 30 MiB。模型需提前生成。','Self-contained GLB, up to 30 MiB. Prepare the model first.')}</small>
 <button class="primary" type="submit">${id?t('保存修改','Save changes'):t('确认发布','Publish product')}</button>
 </form></div>`,'edit')
 $('#files').onchange=async e=>{
  const localVersion=version
  const files=[...e.target.files].sort((a,b)=>a.name.localeCompare(b.name,'en',{numeric:true}))
  e.target.value=''
  if(files.length+frames.length>48)return notice(t('最多上传 48 张','Maximum 48 photos'))
  processing=true;$('#files').disabled=true
  const progress=$('#progress')
  try{
   for(const [i,f] of files.entries()){
    progress.textContent=t('正在处理 ','Preparing ')+(i+1)+' / '+files.length
    const photo=await compress(f)
    if(version!==localVersion||!progress.isConnected)return
    frames.push(photo)
   }
  }catch{notice(t('图片无法读取，请尝试 JPG 或 PNG','Try a JPEG or PNG photo.'))}
  finally{if(version===localVersion&&progress.isConnected){processing=false;$('#files').disabled=false;paintFrames()}}
 }
 paintFrames()
}
function paintFrames(){
 $('#progress').textContent=frames.length?frames.length+(frames.length>=8?' · 360°':''):'' 
 $('#frames').innerHTML=frames.map((a,i)=>`<div><img src="${a}" alt="${i+1}"><div>${i?btn('left','ChevronLeft',t('前移','Move earlier'),String(i)):''}${btn('remove','X',t('移除','Remove'),String(i))}</div></div>`).join('')
}
actions.left=k=>{if(!processing){const i=Number(k);[frames[i-1],frames[i]]=[frames[i],frames[i-1]];paintFrames()}}
actions.remove=k=>{if(!processing){frames.splice(+k,1);paintFrames()}}
async function compress(file){
 const src=URL.createObjectURL(file)
 try{
  const img=new Image();img.src=src;await img.decode()
  const canvas=document.createElement('canvas'),c=canvas.getContext('2d')
  for(const edge of [2000,1600,1200,900]){
   const factor=Math.min(1,edge/Math.max(img.naturalWidth,img.naturalHeight))
   canvas.width=Math.max(1,Math.round(img.naturalWidth*factor));canvas.height=Math.max(1,Math.round(img.naturalHeight*factor))
   c.fillStyle='white';c.fillRect(0,0,canvas.width,canvas.height);c.drawImage(img,0,0,canvas.width,canvas.height)
   for(const quality of [.92,.8,.66]){
    const encoded=canvas.toDataURL('image/jpeg',quality)
    if(encoded.startsWith('data:image/jpeg;')&&encoded.length<819200)return encoded
   }
  }
  throw Error('image')
 }finally{URL.revokeObjectURL(src)}
}
forms.listing=async(v,f)=>{
 if(processing)return notice(t('请等待图片处理完成','Wait for photos'))
 const model=$('#modelFile').files[0],id=editing.id
 const payload={...v,sku:v.sku.trim(),name:v.name.trim(),price:+v.price,moq:+v.moq}
 if(!payload.sku||!payload.name||!v.spec.trim())throw userError(t('请填写名称、货号和规格','Enter a name, SKU and specs'))
 if(!id&&!frames.length)throw userError(t('请至少选一张商品图','Add a photo'))
 if(frames.length)payload.photos=[...frames]
 if(model){
  const head=new DataView(await model.slice(0,12).arrayBuffer())
  if(model.size>30*1024**2||model.size<20||head.getUint32(0,true)!==0x46546c67||head.getUint32(4,true)!==2||head.getUint32(8,true)!==model.size)throw userError(t('请检查 GLB 格式和大小','Check GLB format and size'))
 }
 $('#progress').textContent=t('正在发布…','Publishing…')
 let rejected=false
 try{
  const r=await api('/products'+(id?'/'+id:''),payload,id?'PUT':'POST')
  if(model)try{await api('/products/'+r.id+'/model',model)}catch{rejected=true}
 }finally{if(f.isConnected)$('#progress').textContent=''}
 if(f.isConnected){sheet.close();frames=[];actions.tab('products')}
 await refresh()
 notice(rejected?t('商品已保存，模型上传失败，可重新编辑','Product saved. Retry model in Edit.'):t('仅本浏览器可见','Saved in this browser'))
}
start(render)

let marks=[],focusPoint=null,viewer=null,forModel=null
actions.annotate=async id=>{
 const p=state.products.find(x=>x.id===id)
 if(!p?.modelUrl)return
 forModel=p;marks=structuredClone(p.pins||[]);focusPoint=null;viewer=null
 const label=t('标注部位','Label parts')
 show(`<div class="pad"><div class="line"><h2>${label}</h2>${closeBtn()}</div>
 <div class="stage" id="annotator"><div class="modelHost"></div></div>
 <p class="hint" id="pinHint">${t('轻点模型上的部位，填入实测值或材质。最多 6 处。','Tap a part and enter a verified dimension or material. Up to 6 labels.')}</p>
 <form id="addPin"><input name="label" aria-label="${t('部位规格','Specification')}" required maxlength="60" placeholder="${t('如，安装孔径 4 mm','e.g. Mounting hole Ø 4 mm')}"><button type="submit" class="outline" disabled>${t('添加','Add')}</button></form>
 <div id="marks"></div><button class="primary" id="savePins" data-act="savePins">${t('保存标注','Save labels')}</button></div>`,'small annotate',label)
 renderMarks()
 const host=$('#annotator .modelHost')
 const {mountModel}=await import('../v17/orbit/viewer.js')
 if(!host.isConnected)return
 const result=await mountModel(host,{lang:t('zh','en'),src:await media(p.modelUrl),pins:marks,onPick:point=>{
  if(marks.length>=6)return notice(t('已有六处标注，请先移除一处','Remove a label before adding another.'))
  focusPoint=point;$('#addPin button').disabled=false
  $('#pinHint').textContent=t('已选中部位。输入文字，点添加，再保存。','Part selected. Enter the label, add it, then save.')
 }})
 if(!host.isConnected)return result()
 viewer=result;clean(result)
}
function renderMarks(){
 $('#marks').innerHTML=marks.map((pin,i)=>`<div class="line"><span>${i+1}. ${esc(pin.label)}</span>${btn('dropPin','X',t('移除','Remove'),String(i))}</div>`).join('')
 viewer?.setPins?.(marks);focusPoint=null;$('#addPin button').disabled=true
}
actions.dropPin=k=>{marks.splice(+k,1);renderMarks()}
forms.addPin=(v,f)=>{
 if(!focusPoint||marks.length>=6||!v.label.trim())return
 marks.push({point:focusPoint,label:v.label.trim()})
 f.reset();renderMarks()
 $('#pinHint').textContent=t('可继续选点。保存后买家可查看。','Select another point, or save to share labels with buyers.')
}
actions.savePins=async(k,b)=>{
 if(focusPoint&&$('#addPin input').value.trim())return notice(t('请先点击添加','Add this label before saving.'))
 b.disabled=true
 const {id,modelUrl}=forModel
 try{
  await api('/products/'+id+'/pins',{modelUrl,pins:marks})
  if(b.isConnected)sheet.close()
  await refresh();notice(t('标注已保存','Labels saved'))
 }catch(e){if(e.code===409)throw userError(t('模型已更新，请重新打开','Model changed. Reopen to continue.'));throw e}
 finally{b.disabled=false}
}
