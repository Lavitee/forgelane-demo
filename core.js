/* ForgeLane. Same deterministic rules for offline sheets and the demo. */
(function(root, build){
  const api=build();
  if(typeof module==='object' && module.exports) module.exports=api;
  else root.FL=api;
})(globalThis, function(){
'use strict';
const products=[
 ['P128','Bar pull','Pulls','Satin brass','Solid brass','128 mm centers','5.04 in C/C','each',2.35,200,'A','M4 screws · 12 mm bar · 160 mm overall','拉手 · 孔距'],
 ['H105','Soft-close hinge','Hinges','Satin nickel','Steel','105° opening','35 mm cup · 1/2" overlay','each',1.18,500,'B','Face frame · 35 mm cup · 1/2" overlay · soft close','缓冲铰链 · 开启角度'],
 ['K032','Round knob','Knobs','Matte black','Zinc alloy','32 mm diameter','1.26 in dia.','each',0.86,300,'C','Single M4 thread · 26 mm projection','圆钮 · 直径'],
 ['S018','Ball-bearing slides','Drawer slides','Zinc plated','Cold-rolled steel','18 in length','457.2 mm nominal','pair',4.2,100,'B','Full extension · side mount · 1/2" clearance per side','滚珠滑轨 · 长度'],
 ['P160','Square pull','Pulls','Matte black','Aluminum','160 mm centers','6.30 in C/C','each',1.42,200,'C','M4 screws · 12 mm square · 172 mm overall','方形拉手 · 孔距'],
 ['K025','Knurled knob','Knobs','Satin brass','Solid brass','25 mm diameter','0.98 in dia.','each',1.6,200,'A','Single M4 thread · 28 mm projection','滚花圆钮 · 直径'],
 ['P096','Arch pull','Pulls','Polished chrome','Zinc alloy','96 mm centers','3.78 in C/C','each',0.91,300,'C','M4 screws · 112 mm overall','弧形拉手 · 孔距'],
 ['H110','Concealed hinge','Hinges','Matte black','Steel','110° opening','35 mm cup · full overlay','each',1.55,500,'B','Frameless · 35 mm cup · full overlay · soft close','暗铰链 · 开启角度'],
 ['P076','Cup pull','Pulls','Antique bronze','Zinc alloy','3 in centers','76.2 mm C/C','each',1.27,200,'A','M4 screws · 96 mm overall','贝壳拉手 · 孔距'],
 ["W018","Birch plywood","Panels","Natural birch","Birch veneer core","18 mm thick","4 × 8 ft","sheet",29.9,50,"W1","1220 × 2440 mm · two sanded faces · B/BB sample","桦木胶合板 · 厚度"],
 ["W012","MDF panel","Panels","Unfinished","Medium-density fiberboard","12 mm thick","4 × 8 ft","sheet",13.85,80,"W2","1220 × 2440 mm · standard core · sanded both sides","中密度纤维板 · 厚度"],
 ["W011","OSB sheathing","Panels","Natural","Oriented strand board","7/16 in thick","4 × 8 ft","sheet",10.85,100,"W1","Square edges · grade and project use require separate review","定向刨花板 · 板厚"],
 ["F075","Oak flooring","Flooring","White oak","Engineered oak","7.5 in wide","23.75 sq ft per carton","carton",48.65,60,"W3","5/8 in thick · 3 mm veneer · tongue and groove","橡木复合地板 · 每箱面积"],
 ["F007","Click-lock plank","Flooring","Ash gray","SPC vinyl","7 × 48 in","23.33 sq ft per carton","carton",25.8,80,"W4","10 planks · 5 mm total thickness · wear layer 0.5 mm","石塑锁扣地板 · 每箱面积"],
 ["F024","Herringbone parquet","Flooring","Walnut","Engineered wood","4 × 24 in","16 sq ft per carton","carton",38.4,70,"W3","24 planks · equal left and right · 14 mm total thickness","人字拼地板 · 左右片"],
 ["T096","Oak slat panel","Millwork","Oak & charcoal","Oak veneer on PET felt","24 × 96 in","16 sq ft per panel","panel",26.5,40,"W3","20 mm total thickness · 27 mm slats · black backing","木条墙板 · 总厚度"],
 ["T525","Primed baseboard","Millwork","Primed white","MDF","5 1/4 in high","8 ft length","piece",3.95,150,"W2","9/16 in thick · eased edge · factory primed","踢脚线 · 截面"],
 ["D096","Cedar deck board","Millwork","Cedar","Solid cedar","5/4 × 6 in nominal","8 ft length","piece",8.6,120,"W1","Actual 1 × 5.5 in · square edge · unfinished","雪松露台板 · 实际截面"],
 ["C024","Marble-look tile","Tile","Ivory veined","Porcelain","24 × 24 in","16 sq ft per carton","carton",18.9,80,"T1","4 tiles · matte · nominal coverage · 9 mm thick","仿大理石瓷砖 · 每箱片数"],
 ["C036","Subway tile","Tile","Gloss white","Ceramic","3 × 6 in","10 sq ft per carton","carton",9.4,100,"T2","80 tiles · nominal coverage · interior wall · 8 mm thick","地铁砖 · 墙砖"],
 ["C012","Hex mosaic","Tile","Charcoal","Porcelain","12 × 12 in sheet","1 sq ft nominal","sheet",2.4,300,"T1","2 in hexagons · mesh backing · matte","六角马赛克 · 网贴"],
 ["B015","Pull-down faucet","Faucets","Brushed brass","Brass body","15 in tall","Single hole · 1 3/8 in","set",36.8,40,"B1","Kitchen · single lever · confirm connections and documentation","抽拉厨房龙头 · 安装孔"],
 ["B006","Basin faucet","Faucets","Brushed nickel","Brass body","6 in tall","Single hole · 1 3/8 in","set",21.9,50,"B2","Bath · single lever · confirm connections and documentation","面盆龙头 · 安装孔"],
 ["B010","Rain shower head","Bath fittings","Matte black","Stainless steel","10 × 10 in","1/2 in NPT inlet","each",13.25,60,"B1","Square · swivel joint · arm excluded","顶喷花洒 · 接头"],
 ["B019","Undermount sink","Bath fittings","Gloss white","Vitreous china","19 × 14 in","7 in bowl depth","each",25.6,40,"B3","Rectangular · match cutout template · drain excluded","台下盆 · 开孔模板"],
 ["B024","Linear shower drain","Bath fittings","Brushed steel","304 stainless steel","24 in length","2 in outlet","set",15.45,65,"B2","Slotted cover · center outlet · removable basket","线性地漏 · 出口"],
 ["B018","Towel bar","Bath fittings","Matte black","304 stainless steel","18 in centers","3 in projection","each",5.75,100,"B2","Wall mount · concealed screws · two brackets","毛巾杆 · 孔距"],
 ["A101","Interior wall paint","Coatings","Warm white","Waterborne acrylic","1 US gal","3.785 L nominal","can",12.6,120,"A1","Eggshell · indoor · confirm color chip and product data","内墙漆 · 色板和光泽"],
 ["A102","Cabinet enamel","Coatings","Sage green","Waterborne enamel","1 US gal","3.785 L nominal","can",18.5,100,"A2","Satin · color chip SG-02 · technical sheet required","木器漆 · 色号和光泽"],
 ["A009","Paint roller kit","Painting tools","White nap","Microfiber & steel","9 in roller","3/8 in nap","set",2.15,120,"A3","One frame and sleeve · standard cage","滚筒套装 · 绒高"],
 ["A025","Angled sash brush","Painting tools","Natural handle","Synthetic filament","2 1/2 in wide","63.5 mm","each",1.15,240,"A3","Angled cut · stainless ferrule · wood handle","斜角油漆刷 · 宽度"],
 ["A048","Painter’s tape","Painting tools","Blue","Crepe paper","1.88 in × 60 yd","48 mm × 54.9 m nominal","roll",1.45,240,"A4","Medium adhesion · 3 in core · price per roll","美纹纸 · 每卷"],
 ["A106","Taping knife","Hand tools","Polished steel","Stainless blade","6 in blade","152.4 mm","each",2.6,120,"A4","Flexible blade · nonslip handle","批灰刀 · 刀宽"],
 ["A125","Tape measure","Hand tools","Black & gold","Steel tape","25 ft length","1 in blade","each",3.8,120,"A5","Imperial graduations · locking slide","卷尺 · 英制"],
 ["A212","Spirit level","Hand tools","Safety orange","Aluminum","12 in length","304.8 mm","each",3.4,100,"A5","Three vials · milled base","水平尺 · 长度"],
 ["A120","Sanding discs","Hand tools","Red oxide","Aluminum oxide","5 in diameter","120 grit · 50 per pack","pack",5.2,80,"A4","8 holes · hook and loop backing","砂纸片 · 每包数量"],
 ["M050","Square steel tube","Structural steel","Mill finish","Carbon steel","50 × 50 × 3 mm","6 m / 19.69 ft","length",23.8,70,"M1","Square hollow section · grade and drawing required","方钢管 · 壁厚"],
 ["M040","Equal angle steel","Structural steel","Mill finish","Carbon steel","40 × 40 × 4 mm","6 m / 19.69 ft","length",14.9,80,"M1","Equal legs · grade and drawing required","等边角钢 · 截面"],
 ["M150","Steel I-beam","Structural steel","Mill finish","Carbon steel","150 mm depth","6 m / 19.69 ft","length",85,20,"M2","75 mm flange · full section, grade and drawing required","工字钢 · 图纸与牌号"],
 ["M358","Galvanized stud","Framing","Galvanized","Cold-formed steel","3 5/8 in web","10 ft length","piece",4.2,160,"M3","0.5 mm base metal · non-load-bearing partition","隔墙轻钢龙骨 · 基材厚度"],
 ["M016","Deformed rebar","Structural steel","Mill finish","Carbon steel","16 mm diameter","12 m / 39.37 ft","length",11.45,120,"M2","Ribbed bar · grade and drawing required","带肋钢筋 · 直径"],
 ["M038","Hex bolts & nuts","Fasteners","Zinc plated","Steel","3/8-16 × 2 in","50 bolts + 50 nuts","pack",6.9,80,"M3","UNC · matching hex nuts · verify grade separately","六角螺栓 · 每包配套"],
 ["L060","Passage lever","Door hardware","Matte black","Zinc alloy","2 1/8 in bore","2 3/8 or 2 3/4 in backset","set",9.35,70,"L1","Non-locking · reversible · latch included","通道门把手 · 锁边距"],
 ["L040","Butt hinges","Door hardware","Satin steel","Stainless steel","4 × 4 in","Square corner","pair",3.5,120,"L2","Two hinges · removable pins · screws included","平开合页 · 每对"],
 ["L090","Surface door closer","Door hardware","Silver","Aluminum body","9 in body","Regular arm","set",16.8,50,"L1","Surface mount · verify door weight and mounting template","闭门器 · 安装图"]
].map(([sku,name,cat,finish,material,spec,us,unit,price,moq,factory,detail,zh],idx)=>({sku,name,cat,finish,material,spec,us,unit,price,moq,factory,detail,zh,idx}));
const product=sku=>products.find(p=>p.sku===sku);
const factories=[
 {id:'A',name:'Linden Metalworks',city:'Dalian',cats:['Pulls','Knobs'],approved:true,proof:'DEMO-A',process:'Brass turning & finishing',initial:'L'},
 {id:'B',name:'Horizon Motion',city:'Shenyang',cats:['Hinges','Drawer slides'],approved:true,proof:'DEMO-B',process:'Stamping & assembly',initial:'H'},
 {id:'C',name:'Pinecrest Hardware',city:'Changchun',cats:['Pulls','Knobs','Hinges','Drawer slides'],approved:true,proof:'DEMO-C',process:'Die-casting & machining',initial:'P'},
 {id:'D',name:'Northline Tools',city:'Anshan',cats:['Pulls','Hinges'],approved:false,proof:'',process:'Forming & polishing',initial:'N'},
 {"id":"W1","name":"Northridge Timber","city":"Harbin","cats":["Panels","Millwork"],"process":"Plywood, decking & wood profiles","initial":"N","approved":true,"proof":"DEMO-W1"},
 {"id":"W2","name":"Peakwood Panels","city":"Mudanjiang","cats":["Panels","Millwork"],"process":"Fiberboard, sheathing & molding","initial":"P","approved":true,"proof":"DEMO-W2"},
 {"id":"W3","name":"Spruce Valley Floors","city":"Dalian","cats":["Flooring","Millwork"],"process":"Veneer, parquet & slat assembly","initial":"S","approved":true,"proof":"DEMO-W3"},
 {"id":"W4","name":"Eastern Plank","city":"Changchun","cats":["Flooring"],"process":"Wood & SPC flooring","initial":"E","approved":true,"proof":"DEMO-W4"},
 {"id":"T1","name":"Pale Stone Ceramics","city":"Faku","cats":["Tile"],"process":"Porcelain tile & mesh mosaics","initial":"P","approved":true,"proof":"DEMO-T1"},
 {"id":"T2","name":"Kiln Works","city":"Shenyang","cats":["Tile"],"process":"Wall tile & porcelain","initial":"K","approved":true,"proof":"DEMO-T2"},
 {"id":"B1","name":"Harbor Brass","city":"Dalian","cats":["Faucets","Bath fittings"],"process":"Casting & plating","initial":"H","approved":true,"proof":"DEMO-B1","skus":["B015","B006","B010","B024","B018"]},
 {"id":"B2","name":"Vale Bathworks","city":"Yingkou","cats":["Faucets","Bath fittings"],"process":"Faucets, rails & drains","initial":"V","approved":true,"proof":"DEMO-B2","skus":["B015","B006","B010","B019","B024","B018"]},
 {"id":"B3","name":"Riverbend Ceramics","city":"Shenyang","cats":["Bath fittings"],"process":"Vitreous china & sinks","initial":"R","approved":true,"proof":"DEMO-B3","skus":["B019"]},
 {"id":"A1","name":"Reed Coatings","city":"Harbin","cats":["Coatings"],"process":"Waterborne architectural paints","initial":"R","approved":true,"proof":"DEMO-A1"},
 {"id":"A2","name":"Canopy Finishes","city":"Changchun","cats":["Coatings"],"process":"Enamels & wall paint","initial":"C","approved":true,"proof":"DEMO-A2"},
 {"id":"A3","name":"Prairie Brush Co.","city":"Dandong","cats":["Painting tools"],"process":"Brushes, rollers & accessories","initial":"P","approved":true,"proof":"DEMO-A3"},
 {"id":"A4","name":"Benchline Supply","city":"Dalian","cats":["Hand tools","Painting tools"],"process":"Finishing tools & abrasives","initial":"B","approved":true,"proof":"DEMO-A4"},
 {"id":"A5","name":"North Star Tools","city":"Anshan","cats":["Hand tools"],"process":"Measuring & finishing tools","initial":"N","approved":true,"proof":"DEMO-A5"},
 {"id":"M1","name":"Ridge Steel","city":"Anshan","cats":["Structural steel"],"process":"Profile & tube rolling","initial":"R","approved":true,"proof":"DEMO-M1"},
 {"id":"M2","name":"Broadmill Steel","city":"Benxi","cats":["Structural steel"],"process":"Bar, section & tube rolling","initial":"B","approved":true,"proof":"DEMO-M2"},
 {"id":"M3","name":"Summit Forming","city":"Shenyang","cats":["Framing","Fasteners"],"process":"Cold-formed sections & bolts","initial":"S","approved":true,"proof":"DEMO-M3"},
 {"id":"M4","name":"Granite Metal","city":"Anshan","cats":["Framing","Fasteners"],"process":"Steel framing & fixings","initial":"G","approved":true,"proof":"DEMO-M4"},
 {"id":"L1","name":"Birch Doorworks","city":"Shenyang","cats":["Door hardware"],"process":"Levers, hinges & door controls","initial":"B","approved":true,"proof":"DEMO-L1"},
 {"id":"L2","name":"Oakline Hardware","city":"Yingkou","cats":["Door hardware"],"process":"Door mechanisms & hinges","initial":"O","approved":true,"proof":"DEMO-L2"}
];
const groups={'Hardware':['Pulls','Knobs','Drawer slides','Hinges','Door hardware','Fasteners'],'Wood & floors':['Panels','Millwork','Flooring'],'Tile & bath':['Tile','Faucets','Bath fittings'],'Paint & tools':['Coatings','Painting tools','Hand tools'],'Steel':['Framing','Structural steel']};
(typeof module==='object'&&module.exports?require('./range.js'):globalThis.addForgeRange)(groups,products,factories);
for(const p of products)p.group=Object.keys(groups).find(g=>groups[g].includes(p.cat));
const standard=p=>[p.spec,p.finish,p.material,p.detail].join(' | ');
// Only an explicit, versioned measurement can override the reference model.
function fitSpec(raw){
 const {mm,limit,thread,ref}=raw;
 if(!Number.isFinite(mm)||mm<30||mm>146||Math.abs(mm*1000-Math.round(mm*1000))>1e-6||
   !Number.isFinite(limit)||limit<0||limit>2||!['M4','8-32'].includes(thread)||typeof ref!=='string'||!ref.trim()||ref.length>75)throw Error('Verify spacing, fastener and drawing reference');
 return [mm+' mm centers','Satin brass','Solid brass',thread+' screws · 12 mm bar · 160 mm overall'].join(' | ');
}
function lineSpec(r){
 if(!r.fit)return standard(product(r.sku));
 if(r.sku!=='P128')throw Error('Unsupported custom profile');
 return fitSpec(r.fit)
}
function inspected(r,value,confirmed){
 if(!r.fit)return;
 if(!confirmed||value==null||!String(value).trim()||!Number.isFinite(+value)||+value<=0)throw Error('Enter the measured spacing and confirm the hardware.');
 if(Math.abs(+value-r.fit.mm)>r.fit.limit+1e-9)throw Error('Outside your tolerance. Check the measurement or reject this sample.');
}
function fromPack(price,packSize,qty){
 if(!money(price)||!integer(packSize)||!integer(qty))throw Error('请核对包装价格、每包件数及需求数量');
 if(Number(qty)%Number(packSize))throw Error('整包数量不符。请先与买家确认数量，不能自动多算。');
 const total=Math.round(Number(price)*100);
 if(total%Number(packSize))throw Error('折算单价不足整美分。请改报每件美元价并确认。');
 return {price:(total/Number(packSize)/100).toFixed(2),packSize:+packSize,packPrice:Number(price)};
}
function coverage(area,loss,perCarton){
 if(![area,loss,perCarton].every(Number.isFinite)||area<=0||area>1e6||loss<0||loss>100||perCarton<=0)throw Error('Enter a valid area and waste allowance.');
 const needed=area*(1+loss/100),count=Math.ceil(needed/perCarton-1e-10);
 return {needed,count,total:count*perCarton}
}
const eligible=(f,p)=>!!(f?.approved===true && f.proof?.trim() && f.cats.includes(p.cat)&&(!f.skus||f.skus.includes(p.sku)));
const candidates=(r,fs)=>fs.filter(f=>eligible(f,product(r.sku))&&(!r.target||r.target===f.id));
const integer=x=>/^[1-9]\d{0,6}$/.test(String(x));
const money=x=>/^(?:0|[1-9]\d{0,4})(?:\.\d{1,2})?$/.test(String(x))&&Number(x)>0;
const norm=s=>String(s??'').trim().replace(/\s+/g,' ').toLowerCase();
function check(r,b,f){
 const p=product(r.sku), errors=[];
 if(!p||!integer(r.qty)||!r.id)return ['Invalid RFQ'];
 if(b.id!==r.id||b.sku!==r.sku||b.factory!==f?.id)errors.push('Wrong reference');
 if(!eligible(f,p)||(r.target&&r.target!==f.id))errors.push('Factory review needed');
 if(b.unit!==p.unit)errors.push('Unit differs');
 if(norm(b.spec)!==norm(lineSpec(r)))errors.push('Spec differs');
 if(b.basis!=='USD_EXW')errors.push('Price basis differs');
 if(!money(b.price))errors.push('Check price');
 if(!integer(b.moq)||Number(b.moq)>Number(r.qty))errors.push('MOQ too high or invalid');
 if(!integer(b.days)||Number(b.days)>730)errors.push('Check production days');
 if(!b.proof?.trim())errors.push('Missing spec reference');
 if(!r.buyerOK)errors.push('Buyer review needed');
 return errors;
}
const cents=(b,q)=>Math.round(Number(b.price)*100)*Number(q);
function compare(r,fs){
 return r.bids.map(b=>{const f=fs.find(f=>f.id===b.factory),issues=check(r,b,f);
 return {...b,issues,total:issues.length?null:cents(b,r.qty)};})
 .sort((a,b)=>(a.total??Infinity)-(b.total??Infinity)||Number(a.days)-Number(b.days));
}
function quote(r,f,price,days,moq,spec){
 const p=product(r.sku);
 return {id:r.id,sku:p.sku,factory:f,price,days,moq,spec:spec||lineSpec(r),proof:'DEMO-'+p.sku+'-'+f,unit:p.unit,basis:'USD_EXW'};
}
function seed(){
 const r={id:'RFQ-1042',title:'Oak Street kitchens',sku:'H105',qty:2000,notes:'Confirm the closing action and include mounting screws.',buyerOK:true,buyerRef:'DEMO-US-1',stage:'open',bids:[],messages:[],events:[],invites:['B','C']};
 r.bids=[quote(r,'B',1.13,24,500),quote(r,'C',0.89,20,1000,standard(product('H105')).replace('105°','95°'))];
 r.events.push({action:'Buyer and scope reviewed',by:'Ops',ref:'DEMO-US-1',at:'Demo'},{action:'Two demo quotes submitted',by:'Factory',ref:'B / C',at:'Demo'});
 return {requests:[r],fs:structuredClone(factories),saved:[],next:1043};
}
const steps=['review','open','sample','draft','confirmed','accepted','case','resolved'];
const labels=['In review','Quoting','Sample review','Draft order','Terms agreed','Accepted','Issue open','Issue closed'];
const label=r=>labels[steps.indexOf(r.stage)];
function record(r,by,action,ref=''){r.events.push({by,action,ref,at:new Date().toISOString()})}
function step(r,fs,by,action,ref='',fid='',qaInputs={}){
 const need=(cond,msg='Invalid transition')=>{if(!cond)throw Error(msg)};
 const p=product(r.sku), chosen=compare(r,fs).find(b=>b.factory===(fid||r.chosen));
 const expect=(role,stage)=>need(by===role&&r.stage===stage);
 ref=String(ref).trim();
 const evidence=()=>need(ref.length>=2,'Enter an evidence reference');
 switch(action){
 case 'Release RFQ':
  expect('Ops','review');evidence();
  r.invites=candidates(r,fs).map(f=>f.id);
  need(r.invites.length,'No eligible factories');
  r.buyerOK=true;r.buyerRef=ref;r.stage='open';break;
 case 'Request sample':
  expect('Buyer','open');need(chosen&&!chosen.issues.length&&r.invites.includes(fid),'Resolve flagged fields first');
  r.chosen=fid;r.stage='sample';r.sample='';ref=fid;break;
 case 'Submit sample':
  expect('Factory','sample');need(fid===r.chosen&&!r.sample);evidence();r.sample=ref;break;
 case 'Reopen quotes':
  expect('Buyer','sample');evidence();r.chosen='';r.sample='';r.stage='open';break;
 case 'Approve sample':
  expect('Buyer','sample');need(r.sample&&chosen&&chosen.factory===r.chosen&&!chosen.issues.length);evidence();inspected(r,qaInputs.measured,qaInputs.fitOK);
  if(r.fit)r.inspection={mm:Number(qaInputs.measured),reference:r.fit.ref,sample:r.sample,drawing:chosen.proof,nominal:r.fit.mm,limit:r.fit.limit,thread:r.fit.thread};
  r.qa=ref;
  r.order={...chosen,...(r.inspection?{inspection:{...r.inspection}}:{}),qty:r.qty,terms:'Product only · USD EXW',qa:ref,sample:r.sample,version:r.events.length+1};
  r.stage='draft';break;
 case 'Confirm terms':
  expect('Factory','draft');need(fid===r.chosen&&chosen&&!chosen.issues.length);evidence();r.terms=ref;r.stage='confirmed';break;
 case 'Simulate hold':
  expect('Buyer','confirmed');need(!r.funds);r.funds='held';ref='Demo only';break;
 case 'Simulate release':
  expect('Buyer','accepted');need(r.funds==='held');r.funds='released';ref='Demo only';break;
 case 'Record acceptance':
  expect('Buyer','confirmed');evidence();r.acceptance=ref;r.stage='accepted';break;
 case 'Open issue':
  need(by==='Buyer'&&['confirmed','accepted'].includes(r.stage));evidence();if(r.funds==='held')r.funds='frozen';r.issue=ref;r.stage='case';break;
 case 'Propose remedy':
  expect('Factory','case');need(fid===r.chosen);evidence();r.remedy=ref;break;
 case 'Close issue':
  expect('Buyer','case');need(r.remedy);evidence();if(r.funds==='frozen'){need(['refund','release'].includes(fid),'Select a demo outcome');r.funds=fid==='refund'?'refunded':'released';ref+=' · '+fid+' (simulation)'}r.resolution=ref;r.stage='resolved';break;
 default: throw Error('Unknown action');
 }
 record(r,by,action,ref);
}
function bid(r,fs,b){
 if((r.target&&r.target!==b.factory)||r.stage!=='open'||!r.buyerOK||!r.invites.includes(b.factory)||!eligible(fs.find(f=>f.id===b.factory),product(r.sku))||b.id!==r.id||b.sku!==r.sku)throw Error('Invitation required');
 const old=r.bids.find(t=>t.factory===b.factory);
 if(old)(r.history??=[]).push(old);
 r.bids=r.bids.filter(t=>t.factory!==b.factory).concat([b]);
 record(r,'Factory',old?'Revised quote':'Submitted quote',b.factory+' · '+b.proof);
}
return {fitSpec,lineSpec,fromPack,inspected,coverage,groups,candidates,products,product,factories,standard,eligible,integer,money,check,cents,compare,quote,seed,steps,labels,label,record,step,bid};
});
