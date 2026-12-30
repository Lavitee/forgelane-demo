'use strict';
(()=>{
 const $=id=>document.getElementById(id);
 const fields=['part','qty','ask','reply','why'];
 const items=[
  fields.map(k=>$(k).textContent),
  ['木饰面墙板','120 平方米','“前台这面墙想做成胡桃木色，能按图上的尺寸给我们报个价吗？”','“有每面墙的净尺寸和门洞位置吗？要天然木皮还是装饰膜？转角、收口条算在里面吗？”','只看总面积，算不准排版损耗。先把板材做法和收口方式定下来，报价才好对。'],
  ['柜门拉手','600 只','“柜子上已经打好孔，孔距 128 毫米，想换成哑光黑的，能配螺丝吗？”','“要铝合金还是锌合金？门板多厚？抽屉面板和柜门用的是同一长度的螺丝吗？”','孔距对上了，还得看螺丝长度。把门板厚度写进询价单，工厂才好配齐发货。']
 ];
 const buttons=[...document.querySelectorAll('.choices button')];
 buttons.forEach((button,i)=>button.addEventListener('click',()=>{
  buttons.forEach(b=>b.setAttribute('aria-pressed',b===button?'true':'false'));
  $('number').textContent='0'+(i+1);
  fields.forEach((k,j)=>$(k).textContent=items[i][j])
 }));
 $('copy').addEventListener('click',async()=>{
  const text=$('template').textContent;
  $('status').textContent='长按上面的回信可以手动复制。';
  let sent=false;
  try{await Promise.race([navigator.clipboard.writeText(text),new Promise((_,fail)=>setTimeout(fail,1500))]);sent=true}catch{
   const range=document.createRange(),s=window.getSelection();range.selectNodeContents($('template'));
   if(s){s.removeAllRanges();s.addRange(range)}
   try{sent=document.execCommand('copy')}catch{}
  }
  $('status').textContent=sent?'已复制。回微信粘贴，填上您厂里的情况再发。':'长按上面的回信可以手动复制。'
 })
})();
