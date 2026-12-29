'use strict';
// One worker per scan. Model weights, runtime and pixels stay on this origin.
importScripts('tf.min.js','tf-backend-wasm.min.js');
self.onmessage=async({data:{rgb,width,height}})=>{
 try{
  const base=new URL('./',self.location.href).href;
  tf.wasm.setWasmPaths(base);
  let ok=false;
  try{ok=await tf.setBackend('wasm')}catch{}
  if(!ok)await tf.setBackend('cpu');
  await tf.ready();
  const net=await tf.loadGraphModel(base+'model.json');
  function predict(){return tf.tidy(()=>net.execute(tf.tensor3d(rgb,[height,width,3],'int32').expandDims()).squeeze())}
  let output;
  try{output=predict()}catch{await tf.setBackend('cpu');output=predict()}
  const labels=Uint8Array.from(await output.data());
  self.postMessage({labels,w:output.shape[1],h:output.shape[0]},[labels.buffer]);
  output.dispose();net.dispose()
 }catch(error){self.postMessage({problem:error.message})}
}
