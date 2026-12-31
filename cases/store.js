import {examples} from './cases.js'
// Each site has a fixed role. The server checks it again for every operation.
export const role=document.documentElement.dataset.role
export const preview=document.documentElement.hasAttribute('data-preview')
const uid=()=>crypto.randomUUID()
let dbPromise, channel, watch, changed
function localDB(){
 return dbPromise??=new Promise((resolve,reject)=>{
   const req=indexedDB.open('forge-material-cases-1',1)
   req.onupgradeneeded=()=>{
     req.result.createObjectStore('products',{keyPath:'id'})
     const t=req.result.createObjectStore('threads',{keyPath:'id'}); for(const x of examples())t.add(x)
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
 return local(path,body)
}
export function observe(refresh,status){
 changed=refresh
 if(preview){
  if('BroadcastChannel' in window){channel=new BroadcastChannel('forge-material-cases-channel');channel.onmessage=refresh}
 }
 window.addEventListener('pageshow',e=>{if(e.persisted)refresh()})
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)changed()})
}

export const loadPhotos=async()=>{},media=async p=>p
