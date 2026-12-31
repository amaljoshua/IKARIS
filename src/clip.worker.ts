import { pipeline, RawImage, env } from '@huggingface/transformers';
type Request = { id:number; image:Blob; labels:string[] };
env.allowLocalModels=false;
self.onmessage=async(event:MessageEvent<Request>)=>{
 const {id,image,labels}=event.data;
 try{
  const classifier=await pipeline('zero-shot-image-classification','Xenova/clip-vit-base-patch32',{dtype:'q8',device:'wasm',progress_callback:(item)=>{if(item.status==='progress'&&typeof item.progress==='number')self.postMessage({id,type:'progress',file:item.file,progress:item.progress});}});
  try{const raw=await RawImage.fromBlob(image);const output=await classifier(raw,labels);self.postMessage({id,type:'result',output});}finally{await classifier.dispose();}
 }catch(error){self.postMessage({id,type:'error',message:error instanceof Error?error.message:String(error)});}
};
