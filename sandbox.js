'use strict';
// Public, local-only partner walkthrough. Fictional data. No accounts or external API.
const tour=(()=>{
 const key='fl.public.walk.v1',now=Date.now(),id=()=>crypto.randomUUID();
 const args=new URLSearchParams(location.search);
 const people=[
 {id:'buyer',name:'Cedar Row Studio',city:'Boston',trade:'Residential renovation',kind:'buyer'},
 {id:'maple',name:'Maple Works · 沈阳',city:'Shenyang',trade:'Cabinetry & trim · 橱柜与木作',kind:'maker'},
 {id:'harbor',name:'Harbor Mill · 大连',city:'Dalian',trade:'Custom millwork · 全屋定制',kind:'maker'},
 {id:'spruce',name:'Spruce Form · 长春',city:'Changchun',trade:'Interiors & doors · 室内装饰',kind:'maker'}];
 const factories=people.slice(1);
 // Retain the original sample participants for the preset bid comparison.
 const directory=FL.seed().fs.filter(f=>f.approved).map(f=>({...f,kind:'maker',trade:f.process}));
 const person=k=>people.find(p=>p.id===k)||directory.find(f=>f.id===k);
 const matches=p=>directory.filter(f=>FL.eligible(f,p))
  .sort((a,b)=>Number(b.id===p.factory)-Number(a.id===p.factory));
 function participating(){
  return directory.filter(f=>s.deals.some(d=>d.maker===f.id)||s.goods.some(g=>g.maker===f.id))
 }
 function init(){
  const goods=[['maple','Oak base cabinet','Cabinetry','30 in · White oak · Soft close','unit',9500,10,25,'kitchen'],['harbor','Slatted wall panel','Panels','16 × 96 in · Walnut','panel',3950,25,16,'roomsA1'],['spruce','Walnut vanity','Bath','36 in · Stone top','set',16500,12,26,'bath'],['maple','Laundry base unit','Cabinetry','24 in · Mist blue','unit',8900,20,24,'roomsA3'],['harbor','Closet system','Cabinetry','72 in · Oak veneer','set',36900,10,27,'roomsB3'],['spruce','Oak stair tread','Stair parts','36 in · White oak','piece',2100,20,18,'roomsB2']].map(([maker,name,cat,spec,unit,price,moq,days,scene],i)=>({id:'g'+i,maker,name,cat,spec,unit,price,moq,days,scene,published:1}));
  const deals=factories.map((f,i)=>({id:'room'+i,batch:'Oak2401',kind:'rfq',maker:f.id,title:'Lake House · Oak cabinets',qty:38,unit:'unit',spec:'30 in · White oak · Soft close\n30 英寸白橡木地柜，含缓冲铰链',created:now-7200000,posts:[]}));
  deals.push({id:'fresh',batch:'Loft035',kind:'rfq',maker:'maple',title:'Harbor Loft · Kitchen',qty:62,unit:'unit',spec:'24 in · Shaker base cabinet · Mist blue\n24 英寸雾蓝色厨房地柜，请确认打样时间。',created:now-360000,posts:[]});
  const offers=[[8225,10,20,1,'Sample available in 5 days. · 5 天可出样。'],[9218,15,16,1,'Faster production · 可加急排产。'],[7600,50,27,0,'Oak veneer only · 仅提供橡木贴皮，起订 50 件。']].map(([price,moq,days,match,notes],i)=>({sample:true,id:i+1,deal:'room'+i,price,moq,days,match,notes,rev:1,created:now-600000+i*1000}));
  deals[0].posts=[{id:1,sample:true,author:'buyer',body:'We need 38 white oak cabinets for a project in Boston. Can you do a matte finish?',created:now-900000},{id:2,sample:true,author:'maple',body:'可以做哑光清漆。出厂价每件 $82.25，确认样品后 20 天完成生产。',created:now-600000},{id:3,sample:true,author:'buyer',body:'Could you confirm the sample size?',created:now-240000},{id:4,sample:true,author:'maple',body:'可以，样板为 150 × 150 mm。确认后五天内寄出。',created:now-180000}];deals[0].maple=3;deals[0].buyer=2;
  return {goods,deals,offers,last:'maple'}
 }
 let s;try{s=JSON.parse(sessionStorage.getItem(key))}catch{}
 if(!s||!s.deals?.length)s=init();
 let who='buyer';
 const commit=()=>{try{sessionStorage.setItem(key,JSON.stringify(s))}catch{document.documentElement.classList.add('memory-only')}};
 commit();
 function role(k){who=person(k)?k:'buyer';if(who!=='buyer')s.last=who;commit()}
 if(args.get('view')==='factory')role(s.last);
 if(args.get('view')==='chat'&&args.get('as')==='factory')role('maple');
 const box=k=>s.deals.find(d=>d.id===k&&(who==='buyer'||who===d.maker));
 function state(){
  const buyer=who==='buyer';
  const goods=s.goods.filter(g=>buyer?g.published:g.maker===who).map(g=>({...g,company:person(g.maker).name,city:person(g.maker).city}));
  const deals=s.deals.filter(d=>buyer||d.maker===who).map(({posts,...d})=>{
   const peer=person(buyer?d.maker:'buyer');
   return {...d,batch:buyer?d.batch:d.id,company:peer.name,peer:peer.id,city:peer.city,peerState:'active',unread:posts.filter(p=>p.author!==who&&p.id>(d[who]||0)).length,lastIncoming:posts.at(-1)?.author!==who,sampleText:posts.at(-1)?.sample,lastText:posts.at(-1)?.body,lastTime:posts.at(-1)?.created}
  }).sort((x,y)=>y.created-x.created);
  return {me:person(who),goods,deals,offers:s.offers.filter(o=>box(o.deal)),factories:buyer?factories.concat(participating()):[],members:[]}
 }
 async function run(v,tail){
  if(tail){
   const p=new URLSearchParams(tail),d=box(p.get('room'));
   if(!d)throw Error('Unknown conversation');
   const a=Number(p.get('after')||0),b=Number(p.get('before')||Infinity);
   const rows=d.posts.filter(m=>m.id>a&&m.id<b).map(m=>({...m,mine:who===m.author}));
   return {posts:a?rows.slice(0,60):rows.slice(-60),more:rows.length>60,receipt:d[who==='buyer'?d.maker:'buyer']||0}
  }
  if(!v)return state();
  const d=box(v.id),buyer=who==='buyer',g=s.goods.find(x=>x.id===v.id&&x.maker===who);
  const created=Date.now(),out={};
  if(v.action==='product'&&!buyer){
   const item=g||{id:id(),maker:who,published:1};
   Object.assign(item,{verbatim:true,name:v.name,cat:v.cat,spec:v.spec,unit:v.unit,price:Math.round(v.price*100),moq:+v.moq,days:+v.days,updated:created});
   if(v.photo)item.picture=v.photo;
   if(!g)s.goods.unshift(item);out.id=item.id
  }else if(v.action==='toggle'&&g)g.published=+v.publish;
  else if(buyer&&['request','contact'].includes(v.action)){
   const batch=id(),question=v.action==='contact';
   if(v.sku){
    const r=FL.product(v.sku),eligible=r&&matches(r);
    if(!r||!v.to.length||v.to.some(k=>!eligible.some(f=>f.id===k)))throw Error('Select at least one factory')
   }
   for(const maker of v.to){
    const room=id();s.deals.push({id:room,batch,maker,verbatim:v.verbatim,title:v.title,kind:question?'contact':'rfq',qty:+v.qty,unit:v.unit,spec:v.spec,created,posts:question?[{id:1,author:who,body:v.body,created}]:[]});
    if(!out.room){out.room=room;out.batch=batch;s.last=maker}
   }
  }else if(v.action==='close'&&buyer){s.deals.filter(t=>t.batch===v.batch).forEach(t=>t.closed=true)}
  else if(d&&v.action==='offer'&&!buyer&&!d.closed){
   s.offers.unshift({id:s.offers.length+1,deal:d.id,price:Math.round(v.price*100),moq:+v.moq,days:+v.days,match:v.match,notes:v.notes,rev:v.rev,created})
  }else if(d&&v.action==='seen')d[who]=v.last;
  else if(d&&v.action==='send'){d.posts.push({id:d.posts.length+1,body:v.body,author:who,created});s.last=d.maker}
  else throw Error('That action is unavailable in this preview.');
  commit();return out
 }
 return {run,role,matches,get people(){return people.concat(participating())},folder:k=>s.deals.find(d=>d.id===k),reset(){try{sessionStorage.removeItem(key)}catch{}location.href='workspace.html'},get last(){return s.last}}
})();
