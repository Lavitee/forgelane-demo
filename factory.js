'use strict';
(()=>{
 const $=id=>document.getElementById(id);
 const fields=['part','qty','ask','reply','why'];
 const en=new URLSearchParams(location.search).get('lang')==='en';
 if(en){
  document.documentElement.lang='en';
  document.title='How would you quote this kitchen? · ForgeLane';
  const set=(s,t)=>document.querySelector(s).textContent=t;
  const all=(s,a)=>document.querySelectorAll(s).forEach((el,i)=>el.textContent=a[i]);
  $('lang').href='factory.html?lang=zh&v=13';
  $('lang').setAttribute('aria-label','中文');$('lang').textContent='中文';
  document.querySelectorAll('a[href*="lang=zh"]:not(#lang)').forEach(a=>a.href=a.href.replace('lang=zh','lang=en'));
  set('header a:last-child','Supplier demo ↗');
  set('figcaption','Kitchen concept · Tap a marker');
  document.querySelector('figure img').alt='White oak base cabinets and countertop';
  all('.pin b',['Cabinet','Pull']);
  document.querySelector('.cab').setAttribute('aria-label','Cabinet inquiry');
  document.querySelector('.pull').setAttribute('aria-label','Pull inquiry');
  set('h1','How would you quote this kitchen?');
  all('.label',['Supplier preview · US remodeling','Sample requests only','Before you start','Reply on WeChat']);
  document.querySelector('.intro p:nth-of-type(2)').innerHTML='A US remodeling firm needs <strong>38 white oak base cabinets</strong>. You have a rendering and rough dimensions. What else would you need to price the job?';
  set('.intro p:last-of-type','Try a sample inquiry. Suppliers in China can ask questions in Chinese, then send a quote directly to the US buyer.');
  set('.intro .button','View sample request ↓');
  all('h2',['What do you make?','Common questions','What does your factory make best?']);
  document.querySelector('.choices').setAttribute('aria-label','Choose a material');
  all('.choices button',['Cabinets','Panels','Hardware']);
  set('.drawing small','For illustration only');
  all('.actor',['Buyer request','Supplier reply · Translated']);
  set('.checks strong','Confirm before quoting');
  set('.tip','Once the specs are clear, enter the factory price, minimum order and production time. Both sides can review past quotes.');
  all('.answers h3',['Are there confirmed US orders?','Can I reply in Chinese?','What do I need to share or pay?','What about shipping, payments and returns?']);
  all('.answers p',[
   'This is a trial. Projects and quantities are examples. There are no guaranteed orders.',
   'Yes. Buyers see English and suppliers see Chinese. Either side can view the original. Always double-check dimensions, materials and prices together.',
   'The trial is free. Pick one typical product. No need for confidential prices, customer data, inventory or samples. Any future fees will be discussed separately.',
   'For now, quote only the factory price. Before a real order, agree on freight, duties, inspection, payment and replacements. This demo does not process payments or guarantee orders.'
  ]);
  set('.closing p:not(.label)','Tell the person who sent this link what you make, your usual minimum and your sample lead time. No export experience is required. We can use that product in a trial inquiry.');
  set('#template','We make ____. Our usual minimum is ____ and samples take about ____ days. We would like to try a request.');
  set('#copy','Copy reply for WeChat ↗');
  set('#status','Paste your reply in WeChat. This site will not send it.');
  all('footer a',['Material studio ↗','Try supplier chat ↗']);
 }
 const items=en?[
  ['White oak base cabinet','38 units','“We like the light matte finish in the photo. The cabinet is 30 inches wide. Can you send a sample first?”','“Should the doors be solid oak or oak veneer? Which panel should we use for the cabinet box? Should we include hinges?”','Quote doors, boxes and hardware separately so the buyer can compare what is included.'],
  ['Wood wall panels','120 m²','“We want a walnut finish behind reception. Can you quote from the drawing?”','“Can you share each wall’s net dimensions and doorway positions? Veneer or film? Include corner and edge trim?”','Area alone does not account for cutting waste. Confirm the finish and trim before comparing prices.'],
  ['Cabinet pulls','600 pcs','“Our holes are 128 mm apart. Could you supply matte black pulls with screws?”','“Aluminum or zinc alloy? How thick are the doors? Do drawers and doors need different screw lengths?”','Matching the holes is only the first step. Specify the door thickness so the screws fit.']
 ]:[
  fields.map(k=>$(k).textContent),
  ['木饰面墙板','120 平方米','“前台这面墙想做成胡桃木色，能按图上的尺寸给我们报个价吗？”','“有每面墙的净尺寸和门洞位置吗？要天然木皮还是装饰膜？转角、收口条算在里面吗？”','只看总面积，算不准排版损耗。先把板材做法和收口方式定下来，报价才好对。'],
  ['柜门拉手','600 只','“柜子上已经打好孔，孔距 128 毫米，想换成哑光黑的，能配螺丝吗？”','“要铝合金还是锌合金？门板多厚？抽屉面板和柜门用的是同一长度的螺丝吗？”','孔距对上了，还得看螺丝长度。把门板厚度写进询价单，工厂才好配齐发货。']
 ];
 const buttons=[...document.querySelectorAll('.choices button')];
 const specs=en?[
  ['Width 30 in ≈ 762 mm','Door construction','Box material','Hinges included'],
  ['120 m² · Verify dimensions','Door openings','Finish','Edge trim'],
  ['Hole spacing 128 mm','Metal','Panel thickness','Screw length']
 ]:[['柜宽 30 英寸 ≈ 762 mm','门板做法','柜体板材','铰链是否包含'],['面积 120 m² · 净尺寸待确认','门洞尺寸','饰面材质','收口方式'],['安装孔距 128 mm','拉手材质','板材厚度','螺丝长度']];
 const drawings=['cabinet','boards','knob'];
 document.querySelectorAll('.pin').forEach(pin=>pin.addEventListener('click',()=>buttons[+pin.dataset.id].click()));
 buttons.forEach((button,i)=>button.addEventListener('click',()=>{
  buttons.forEach(b=>b.setAttribute('aria-pressed',b===button?'true':'false'));
  drawings.forEach((d,k)=>$(d).toggleAttribute('hidden',k!==i));
  $('dimension').textContent=specs[i][0];
  Array.from($('details').children).forEach((el,k)=>el.textContent=specs[i][k+1]);
  $('number').textContent='0'+(i+1);
  fields.forEach((k,j)=>$(k).textContent=items[i][j])
 }));
 if(en)buttons[0].click();
 $('copy').addEventListener('click',async()=>{
  const text=$('template').textContent;
  $('status').textContent=en?'Press and hold the reply to copy.':'长按上面的回信可以手动复制。';
  let sent=false;
  try{await Promise.race([navigator.clipboard.writeText(text),new Promise((_,fail)=>setTimeout(fail,1500))]);sent=true}catch{
   const range=document.createRange(),s=window.getSelection();range.selectNodeContents($('template'));
   if(s){s.removeAllRanges();s.addRange(range)}
   try{sent=document.execCommand('copy')}catch{}
  }
  $('status').textContent=en?(sent?'Copied. Edit and send it in WeChat.':'Press and hold the reply to copy.'):sent?'已复制。回微信粘贴，填上您厂里的情况再发。':'长按上面的回信可以手动复制。'
 })
})();
