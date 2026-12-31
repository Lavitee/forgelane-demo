// Each site has a fixed role. The server checks it again for every operation.
export const role=document.documentElement.dataset.role
export const preview=document.documentElement.hasAttribute('data-preview')
const uid=()=>crypto.randomUUID()
const sample=()=>({id:'sample',buyerName:'Field House',factoryName:'Forge Studio',sku:'P128',name:'Bar pull · 拉手',qty:300,spec:'128 mm · Satin brass',factoryId:'factory',buyerId:'buyer',createdAt:'2026-03-01T08:00:00Z',messages:[{id:'welcome',role:'buyer',text:'Can you send a finish sample before production?',createdAt:'2026-03-01T08:01:00Z'}],quotes:[]})
let dbPromise, channel, watch, changed
function localDB(){
 return dbPromise??=new Promise((resolve,reject)=>{
   const req=indexedDB.open('fl17-public-example',1)
   req.onupgradeneeded=()=>{
     req.result.createObjectStore('products',{keyPath:'id'})
     req.result.createObjectStore('threads',{keyPath:'id'}).add(sample())
   }
   req.onerror=()=>reject(req.error)
   req.onsuccess=()=>resolve(req.result)
 })
}
const objects=new Map()
function objectURL(key,file){
 if(!objects.has(key))objects.set(key,URL.createObjectURL(file))
 return objects.get(key)
}
async function local(path,body){
 const db=await localDB()
 const [,table,id,sub]=path.split('/')
 const now=new Date().toISOString()
 return new Promise((resolve,reject)=>{
  const tx=db.transaction(['threads','products'],body?'readwrite':'readonly')
  const products=tx.objectStore('products'),threads=tx.objectStore('threads')
  let result
  tx.onabort=()=>reject(tx.error||Error('Storage'))
  tx.oncomplete=()=>{if(body){channel?.postMessage(1)}resolve(result)}
  if(!body){
    result={me:{role,id:role,name:role==='buyer'?'Buyer':'Factory'},products:[],threads:[]}
    products.getAll().onsuccess=e=>{
     result.products=e.target.result.sort((a,b)=>b.createdAt.localeCompare(a.createdAt)).map(p=>{
      if(p.model){p.modelUrl=objectURL(p.id+p.modified,p.model);delete p.model}
      return p
     })
    }
    threads.getAll().onsuccess=e=>result.threads=e.target.result.sort((a,b)=>b.createdAt.localeCompare(a.createdAt))
    return
  }
  const key=id||uid()
  result={id:key}
  if(table==='products'&&role==='factory'){
   products.getAll().onsuccess=e=>{
    const rows=e.target.result,old=rows.find(x=>x.id===id)
    if(sub==='pins'){
      if(!old||body.modelUrl!==objectURL(old.id+old.modified,old.model))return tx.abort()
      products.put({...old,pins:body.pins})
    }else if(sub==='model'){
      if(!old)return tx.abort()
      products.put({...old,modified:now,model:body,pins:[]})
    }else{
     if(rows.some(x=>x.sku===body.sku&&x.id!==id)){reject(Error('SKU already exists'));return tx.abort()}
     products.put({...old,...body,id:key,factoryId:'factory',factoryName:'Forge Studio',createdAt:old?.createdAt||now})
    }
   }
  }else if(table==='threads'&&id){
   threads.get(id).onsuccess=e=>{
    const item=e.target.result
    if(!item||!['messages','quotes'].includes(sub)||(sub==='quotes'&&role!=='factory'))return tx.abort()
    item[sub].push({...body,role,id:uid(),createdAt:now})
    threads.put(item)
   }
  }else if(table==='threads'&&role==='buyer'){
   threads.add({...body,id:key,buyerName:'Field House',factoryName:'Forge Studio',buyerId:'buyer',factoryId:'factory',createdAt:now,messages:[],quotes:[]})
  }else tx.abort()
 })
}
export async function api(path,body,method=body?'POST':'GET'){
 if(preview)return local(path,body)
 const file=body instanceof Blob
 const res=await fetch('/api'+path,{method,cache:'no-store',headers:body?{'Content-Type':file?'model/gltf-binary':'application/json'}:{},body:file?body:JSON.stringify(body)})
 const data=await res.json().catch(()=>({}))
 if(!res.ok)throw Object.assign(Error(data.error||'Network'),{code:res.status})
 return data
}
export function observe(refresh,status){
 changed=refresh
 if(preview){
  if('BroadcastChannel' in window){channel=new BroadcastChannel('fl17-demo-updates');channel.onmessage=refresh}
 }else{
  watch=new EventSource('/api/events')
  watch.onmessage=refresh;watch.onopen=()=>{status(true);refresh()};watch.onerror=()=>status(false)
 }
 window.addEventListener('pageshow',e=>{if(e.persisted)refresh()})
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)changed()})
}
