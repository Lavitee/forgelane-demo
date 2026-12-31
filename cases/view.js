import {media} from './store.js'
import {$,show,clean,zoom,closeBtn,icon,btn,t,en,esc,actions,notice} from './common.js'
let frame=0,photos=[],spin=false,product,epoch=0
export function modelable(p){return !!p.modelUrl||(!p.id&&p.sku==='P128')}
export function gallery(p){
 product=p;photos=p.photos;frame=0;spin=photos.length>=8
 const three=modelable(p)
 return `<div class="gallery"><div class="stage"></div>
 <div class="rail">${three?`<button data-act="mode" class="model" data-key="model">${icon('Boxes',19)} 3D</button>`:''}
 ${spin?`<button data-act="mode" data-key="spin" class="model">360°</button>`:''}
 <div class="thumbs">${photos.slice(0,spin?1:photos.length).map((url,i)=>`<button data-act="mode" data-key="${i}" aria-label="${t('查看图','View image ')}${i+1}"><img src="${esc(url)}" alt=""></button>`).join('')}</div></div>
 <small class="caption"></small></div>`
}
export async function display(mode,options={}){
 const stage=$('.stage'),p=product,request=++epoch
 if(!stage)return
 clean()
 document.querySelectorAll('.rail button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.key===String(mode))))
 const caption=$('.caption')
 if(mode==='model'){
  stage.innerHTML='<div class="modelHost"></div>'
  caption.textContent=p.id?t('工厂提供的模型，尺寸以确认图为准','Supplier model. Confirm dimensions separately.'):t('示意模型 · 点击孔距标签核对 128 mm 安装尺寸','Illustration · Check the 128 mm hole spacing.')
  const host=$('.modelHost')
  const {mountModel}=await import('../v17/orbit/viewer.js')
  if(request!==epoch||!host.isConnected)return
  const dispose=await mountModel(host,{lang:en?'en':'zh',sku:p.sku,src:await media(p.modelUrl)||undefined,pins:p.pins||[],...options})
  if(!host.isConnected||request!==epoch)dispose();else {clean(dispose);return dispose}
  return
 }
 const orbit=mode==='spin'
 frame=orbit?0:Number(mode)
 const label=t('放大查看','Enlarge')
 stage.innerHTML=`<img class="heroShot" draggable="false" src="${esc(photos[frame])}" alt="${esc(p.name)}">
 ${btn('zoom','Search',label,'','magnify ico')}
 ${orbit?`<div class="scrub"><input aria-label="${t('旋转','Rotate')}" type="range" min="0" value="0" max="${photos.length-1}"><span>1 / ${photos.length}</span></div>`:spin||photos.length===1?'':btn('step','ChevronLeft',t('上一张','Previous'),-1,'prev ico')+btn('step','ChevronRight',t('下一张','Next'),1,'next ico')}`
 const img=$('.heroShot')
 if(!orbit){
  caption.textContent=p.id?t('工厂上传','Supplier photo'):t('示意渲染 · 点击放大，颜色以实物样板为准','Illustration · Zoom in. Check finish against a sample.')
  img.onclick=actions.zoom
  let sx
  img.ontouchstart=e=>{sx=e.touches[0].clientX}
  img.ontouchend=e=>{const d=e.changedTouches[0].clientX-sx;if(Math.abs(d)>50&&!spin&&photos.length>1)actions.step(d>0?-1:1)}
 }else{
  caption.textContent=t('左右拖动环看 · 按工厂上传顺序播放照片','Drag horizontally to spin through supplier photos')
  img.classList.add('spin');const slider=$('.scrub input')
  function go(i){
   frame=(i%photos.length+photos.length)%photos.length;img.src=photos[frame];slider.value=frame;$('.scrub span').textContent=(frame+1)+' / '+photos.length
   for(const d of [1,-1]){const a=new Image();a.src=photos[(frame+d+photos.length)%photos.length]}
  }
  slider.oninput=()=>go(+slider.value)
  let x,start
  img.onpointerdown=e=>{x=e.clientX;start=frame;img.setPointerCapture(e.pointerId)}
  img.onpointermove=e=>{if(img.hasPointerCapture(e.pointerId))go(start+Math.round((e.clientX-x)/img.clientWidth*photos.length))}
 }
}
actions.mode=display
actions.step=n=>display((frame+Number(n)+photos.length)%photos.length)
actions.zoom=()=>{
 zoom.innerHTML=`<div class="zoomHeader"><span>${esc(product.name)} · ${frame+1}/${photos.length}</span>${btn('size','Plus',t('切换放大','Toggle zoom'))}${closeBtn()}</div><div class="zoomPic"><img data-act="size" src="${esc(photos[frame])}" alt="${esc(product.name)}"></div>`
 zoom.showModal()
}
actions.size=()=>{const pic=$('.zoomPic');pic.classList.toggle('big');pic.scrollTo((pic.scrollWidth-pic.clientWidth)/2,(pic.scrollHeight-pic.clientHeight)/2)}

