'use strict';
// One test conversation. Never publish a capability, a plaintext message or the room key.
const LiveChannel=(()=>{
 const ec={name:'ECDSA',namedCurve:'P-256'},alg={name:'ECDSA',hash:'SHA-256'};
 const urls=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'];
 const utf=new TextEncoder(),decode=new TextDecoder('utf-8',{fatal:true});
 const to64=buf=>btoa(String.fromCharCode(...new Uint8Array(buf))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
 const bytes=s=>Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
 const rand=n=>crypto.getRandomValues(new Uint8Array(n));
 const digest=async b=>to64(await crypto.subtle.digest('SHA-256',utf.encode(b)));
 const access=/^L1([bf])\.([a-zA-Z0-9_-]{43})\.([a-zA-Z0-9_-]{87})\.([a-zA-Z0-9_-]{87})\.([a-zA-Z0-9_-]{43})$/;
 const saved=key=>{try{return localStorage.getItem(key)}catch{return null}};
 const save=(key,value)=>{try{localStorage.setItem(key,value);return true}catch{return false}};
 async function pair(){
  const keys=await crypto.subtle.generateKey(ec,true,['sign','verify']);
  return [to64(await crypto.subtle.exportKey('raw',keys.publicKey)),(await crypto.subtle.exportKey('jwk',keys.privateKey)).d]
 }
 async function create(){
  const [[b,x],[f,y]]=await Promise.all([pair(),pair()]);
  const common=[to64(rand(32)),b,f].join('.');
  return {buyer:'L1b.'+common+'.'+x,factory:'L1f.'+common+'.'+y}
 }
 const small=(s,n)=>typeof s==='string'&&s.length<=n;
 const qty=n=>Number.isSafeInteger(n)&&n>0&&n<=999999;
 const idOK=id=>typeof id==='string'&&/^[A-Za-z0-9_-]{22}$/.test(id);
 function valid(e){
  if(!e||!idOK(e.id)||!['b','f'].includes(e.by)||!Number.isSafeInteger(e.seq)||e.seq<1||e.seq>1000000||!Number.isSafeInteger(e.at)||e.at<1||e.at>9e12)return false;
  if(e.type==='chat')return small(e.body,1500)&&!!e.body.trim();
  if(e.type==='ask')return e.by==='b'&&small(e.title,100)&&!!e.title.trim()&&small(e.spec,750)&&qty(e.qty)&&['pc','set','sqft','sqm','m','box'].includes(e.unit);
  return e.type==='bid'&&e.by==='f'&&idOK(e.ref)&&Number.isSafeInteger(e.cents)&&e.cents>0&&e.cents<=99999999&&qty(e.moq)&&qty(e.days)&&e.days<=3650&&small(e.note,600)&&typeof e.match==='boolean'
 }
 async function open(token,invite){
  const parsed=access.exec(token);
  if(!parsed)throw Error('invite');
  const [,me,secret,b,f,d]=parsed,other=me==='b'?'f':'b';
  const room=await digest(['fl11',secret,b,f].join('.')),topic='fl11/'+room;
  const aes=await crypto.subtle.importKey('raw',bytes(secret),'AES-GCM',false,['encrypt','decrypt']);
  const pub=async key=>crypto.subtle.importKey('raw',bytes(key),ec,false,['verify']);
  const verify={b:await pub(b),f:await pub(f)},mine=bytes(me==='b'?b:f);
  const signer=await crypto.subtle.importKey('jwk',{kty:'EC',crv:'P-256',x:to64(mine.slice(1,33)),y:to64(mine.slice(33)),d},ec,false,['sign']);
  const prefix='fl11.'+room+'.',additionalData=utf.encode(topic);
  async function seal(data){
   const body=utf.encode(JSON.stringify({...data,by:me}));
   const sig=await crypto.subtle.sign(alg,signer,body);
   const iv=rand(12),cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData},aes,new Uint8Array([...new Uint8Array(sig),...body]));
   return to64(iv)+'.'+to64(cipher)
  }
  async function unpack(text){
   if(typeof text!=='string'||text.length>15000||text.indexOf('.')!==16)throw Error('frame');
   const buf=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(text.slice(0,16)),additionalData},aes,bytes(text.slice(17))));
   const data=buf.subarray(64),ev=JSON.parse(decode.decode(data));
   if(!['b','f'].includes(ev?.by)||!await crypto.subtle.verify(alg,verify[ev.by],buf.subarray(0,64),data))throw Error('signature');
   return ev
  }
  if((await unpack(await seal({type:'check'}))).by!==me)throw Error('key');
  let invitation=null;
  if(me==='b'){
   if(invite&&access.test(invite)&&invite.startsWith('L1f.'+[secret,b,f].join('.')+'.')){
    invitation=invite;save(prefix+'inv',await seal({type:'inv',invite}))
   }else if(saved(prefix+'inv'))try{
    const obj=await unpack(saved(prefix+'inv'));
    if(obj.by==='b'&&obj.type==='inv'&&access.test(obj.invite)&&obj.invite.startsWith('L1f.'))invitation=obj.invite
   }catch{}
  }
  const log=new Map(),out=new Map(),limit=120;
  let lastBeat=0,client,connected=false,lastPeer=0,peerIds=new Set(),durable=true,beat,ack,timer,stopped=false,syncing=false;
  let route=saved(prefix+'via')==='1'?1:0;
  let update=()=>{};
  const localId=to64(rand(12));
  const rows=()=>[...log.values()].sort((l,r)=>l.seq-r.seq||l.id.localeCompare(r.id));
  function persist(){
   durable=save(prefix+'frames',JSON.stringify([...out.values()]));
   update('data')
  }
  function accept(e,text){
   if(!valid(e)||log.has(e.id)||log.size>=limit)return false;
   log.set(e.id,e);out.set(e.id,text);return true
  }
  try{
   const frames=JSON.parse(saved(prefix+'frames')||'[]');
   for(const t of frames.slice(0,limit))try{accept(await unpack(t),t)}catch{}
  }catch{}
  function publish(text){
   if(!connected||!client?.connected||stopped)return;
   client.publish(topic,text,{qos:1,retain:false},err=>{if(err)update('link')})
  }
  async function announce(hello=false){
   if(!connected||stopped)return;
   const text=await seal({type:'sync',hello,at:Date.now(),client:localId,ids:[...log.keys()]});
   publish(text)
  }
  function confirm(){
   clearTimeout(ack);ack=setTimeout(()=>announce(),330)
  }
  async function receive(text){
   const e=await unpack(text);
   if(stopped)return;
   if(e.type==='sync'){
    if(e.by!==other||Math.abs(Date.now()-e.at)>180000||!Array.isArray(e.ids)||e.ids.length>limit||!e.ids.every(idOK))return;
    lastPeer=Date.now();peerIds=new Set(e.ids);
    if(e.hello)confirm();
    update('link');
    if(!syncing){
     syncing=true;
     try{
      let n=0;
      for(const [id,packet] of out){
       if(peerIds.has(id))continue;
       if(n++>=10)break;
       publish(packet);
       await new Promise(r=>setTimeout(r,65))
      }
     }finally{syncing=false}
    }
   }else if(accept(e,text)){persist();confirm()}
  }
  function disconnect(){
   clearInterval(beat);clearTimeout(timer);clearTimeout(ack);
   const old=client;client=null;
   connected=false;lastPeer=0;
   if(old)old.end(true)
  }
  function connect(){
   if(stopped)return;
   disconnect();update('link');
   const conn=client=mqtt.connect(urls[route],{protocolVersion:4,clean:true,clientId:'fl'+to64(rand(12)),keepalive:24,connectTimeout:12000,reconnectPeriod:0,resubscribe:false,queueQoSZero:false});
   conn.on('connect',()=>{
    conn.subscribe(topic,{qos:1},(err,granted)=>{
     if(client!==conn)return;
     if(err||granted?.[0]?.qos===128){conn.end(true);return}
     lastBeat=Date.now();connected=true;announce(true);update('link')
    })
   });
   conn.on('message',(name,payload,packet)=>{
    if(client!==conn||name!==topic||packet.retain||payload.length>15000)return;
    receive(payload.toString()).catch(()=>{})
   });
   conn.on('error',()=>{if(client===conn)update('link')});
   conn.on('close',()=>{
    if(client!==conn||stopped)return;
    connected=false;lastPeer=0;update('link');clearTimeout(timer);
    timer=setTimeout(connect,6500+Math.random()*2300)
   });
   beat=setInterval(()=>{if(connected){if(Date.now()-lastBeat>57000)return connect();lastBeat=Date.now();announce();update('link')}},18000)
  }
  function resume(){if(!stopped&&!document.hidden){if(client?.connected&&connected&&Date.now()-lastBeat<46000)announce(true);else connect()}}
  const leave=()=>{disconnect();update('link')};
  window.addEventListener('offline',leave);window.addEventListener('online',resume);
  window.addEventListener('pagehide',leave);window.addEventListener('pageshow',e=>{if(e.persisted)resume()});
  document.addEventListener('visibilitychange',resume);
  return {
   me,room:room.slice(0,7),invitation,rows,limit,
   get route(){return route},get durable(){return durable},
   get connected(){return connected},get peer(){return connected&&Date.now()-lastPeer<46000},
   received:id=>peerIds.has(id),
   start(fn){update=fn;connect()},
   retry(choose=route){route=choose===1?1:0;save(prefix+'via',String(route));connect()},
   stop(){stopped=true;disconnect()},
   async send(item){
    if(log.size>=limit)throw Error('full');
    const ev={...item,id:to64(rand(16)),by:me,at:Date.now(),seq:Math.max(0,...rows().map(e=>e.seq))+1};
    if(!valid(ev)||ev.type==='bid'&&log.get(ev.ref)?.type!=='ask')throw Error('input');
    const text=await seal(ev);
    if(!accept(ev,text))throw Error('full');
    persist();publish(text);return ev
   }
  }
 }
 return {create,open,access}
})();
