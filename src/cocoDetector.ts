import type {Detection} from './detection';
import {suppressByClass} from './postprocess';
import labels from './coco-classes.json';
import type {GraphModel} from '@tensorflow/tfjs-converter';
import type {Tensor} from '@tensorflow/tfjs-core';
type ModelMode='fast'|'accurate';
/** Graph and label mapping are from TensorFlow.js COCO-SSD (Apache-2.0). */
export async function loadDetector(mode:ModelMode){
 const tf=await import('@tensorflow/tfjs-core');const conv=await import('@tensorflow/tfjs-converter');await import('@tensorflow/tfjs-backend-cpu');await import('@tensorflow/tfjs-backend-webgl');
 try{if(!await tf.setBackend('webgl'))await tf.setBackend('cpu');}catch{await tf.setBackend('cpu');}await tf.ready();
 const path=mode==='fast'?'ssdlite_mobilenet_v2':'ssd_mobilenet_v2';const model:GraphModel=await conv.loadGraphModel(`https://storage.googleapis.com/tfjs-models/savedmodel/${path}/model.json`);
 return {backend:tf.getBackend(),dispose:()=>model.dispose(),async detect(img:HTMLImageElement|HTMLVideoElement,limit=30,minScore=.1):Promise<Detection[]>{
  const input=tf.tidy(()=>tf.expandDims(tf.browser.fromPixels(img)));let outputs:Tensor[]=[];
  try{const result=await model.executeAsync(input);outputs=Array.isArray(result)?result:[result];const [scores,boxes]=await Promise.all(outputs.map(t=>t.data()));const count=outputs[0].shape[1]??0,classCount=outputs[0].shape[2]??0;const width=img instanceof HTMLVideoElement?img.videoWidth:img.naturalWidth,height=img instanceof HTMLVideoElement?img.videoHeight:img.naturalHeight;const candidates:Detection[]=[];
   for(let i=0;i<count;i++){let best=0,index=0;for(let j=0;j<classCount;j++){const score=scores[i*classCount+j];if(score>best){best=score;index=j;}}const entry=labels[String(index+1) as keyof typeof labels];if(best<minScore||!entry)continue;const off=i*4;const y1=boxes[off]*height,x1=boxes[off+1]*width,y2=boxes[off+2]*height,x2=boxes[off+3]*width;if(x2>x1&&y2>y1)candidates.push({class:entry.displayName,score:best,bbox:[x1,y1,x2-x1,y2-y1]});}
   return suppressByClass(candidates,.5,limit);
  }finally{input.dispose();outputs.forEach(t=>t.dispose());}
 }};
}
