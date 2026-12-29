'use strict';
// Render a 2× display buffer, with a small overlap so adjacent tiles share context.
// A separate worker keeps pinch and drag responsive and lets closing the viewer cancel work.
importScripts('../tf.min.js','../tf-backend-wasm.min.js');
let prepared;
async function setup(){
  const base=new URL('../',self.location.href).href;
  tf.wasm.setWasmPaths(base);
  if(!await tf.setBackend('wasm'))throw Error('WASM unavailable');
  await tf.ready();
  return tf.loadLayersModel(base+'detail/model.json')
}
self.onmessage=async({data:{rgba,w,h}})=>{
 try{
  const model=await (prepared??=setup());
  const output=new Uint8ClampedArray(w*h*16);
  const size=112,overlap=10;
  const pixels=tf.tidy(()=>tf.tensor3d(new Uint8Array(rgba),[h,w,4],'float32').slice([0,0,0],[h,w,3]));
  for(let y=0;y<h;y+=size)for(let x=0;x<w;x+=size){
   const tw=Math.min(size,w-x),th=Math.min(size,h-y);
   const left=Math.max(0,x-overlap),top=Math.max(0,y-overlap);
   const right=Math.min(w,x+tw+overlap),bottom=Math.min(h,y+th+overlap);
   const tile=tf.tidy(()=>{
    const input=pixels.slice([top,left,0],[bottom-top,right-left,3]).expandDims();
    return model.predict(input).slice([0,(y-top)*2,(x-left)*2,0],[1,th*2,tw*2,3]).dataSync()
   });
   let j=0;
   for(let v=0;v<th*2;v++){
    let i=((2*y+v)*w*2+2*x)*4;
    for(let u=0;u<tw*2;u++){
     output[i++]=tile[j++];output[i++]=tile[j++];output[i++]=tile[j++];output[i++]=255
    }
   }
  }
  pixels.dispose();
  self.postMessage({rgba:output.buffer,w:w*2,h:h*2},[output.buffer])
 }catch(err){self.postMessage({problem:err.message})}
};
