import {catalog} from '../v17/catalog.js'
export const featured=['P128','B015','F024','R051','C024','W018','T096','A101','L060','M050','R036','H105']
const entries=[
 ['F024',90,'客厅 · 4 × 24 in · 90 箱 | Living room · 90 cartons',
 ['Will 90 cartons cover 1,500 square feet including cutting waste?','请先确认每箱的实际覆盖面积。我们会把损耗和备用箱数分开列。','Please include the coverage per carton and the sample lead time in the quote.'],[]],
 ['P128',200,'厨房 · 孔距 128 mm · 缎面黄铜 | Kitchen · 128 mm centers · Satin brass',
 ['Can you send a finish sample before production?','可以，我们能在五天内寄出样品。','Can you quote 200 pulls in one finish, packed together?','可以。统一饰面和包装，每件可以再降 0.30 美元。'],
 [[2.65,18,'单件包装 · EXW · Individual packs'],[2.35,18,'统一包装 · EXW · Bulk pack']]],
 ['B015',60,'公寓 · 抽拉厨房龙头 60 套 | Apartments · 60 sets · 15 in',
 ['Please confirm the EXW price and minimum order quantity.','起订量是 40 套。报价含软管，不含国际运费。','Please send the installation drawing and certification details before we approve the sample.'],
 [[36.8,25,'含软管，认证文件待核 · Hoses included, documents pending']]],
 ['C024',100,'浴室 · 24 × 24 in · 100 箱 | Bath · 100 cartons',
 ['Could you confirm the sample size?','可以，样板为 150 × 150 mm。确认后五天内寄出。','Can you keep one shade lot for the whole order?','可以。确认色号后安排同批次生产。'],
 [[19.4,22,'首轮 · EXW'],[18.9,24,'同批次 · EXW · One shade lot']]]
]
const uuid=n=>'be6c14ed-63d3-4c5f-86e1-'+String(n).padStart(12,'0')
export function examples(){
 return entries.map(([sku,qty,spec,lines,bids],i)=>{
  const p=catalog.find(x=>x.sku===sku), id=uuid(100+i)
  const time=n=>new Date(Date.UTC(2026,2,8-i,8,n)).toISOString()
  const make=(n,role)=>({id:uuid(1000+i*100+n),parent:id,createdAt:time(n),role})
  return {id,sku,example:true,productId:'sample-'+sku,name:'Sample / '+p.name+' · 示例 / '+p.cn,qty,spec,buyerName:'Field House (示例)',factoryName:'Forge Studio (示例)',buyerId:'buyer',factoryId:'factory',createdAt:time(0),
   messages:lines.map((text,j)=>({...make([1,3,7,9][j],j%2?'factory':'buyer'),text})),quotes:bids.map(([price,days,note],j)=>({...make(5+j*6,'factory'),moq:p.moq,price,days,note}))}
 })
}
