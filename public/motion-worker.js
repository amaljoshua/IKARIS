/* Classic worker: this MediaPipe version loads its WASM runtime with importScripts. */
let vision,files,hand=null,pose=null,input=null;
const base='https://storage.googleapis.com/mediapipe-models/';
async function getHand(){return hand??=await vision.HandLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:`${base}hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`,delegate:'CPU'},runningMode:'VIDEO',numHands:2,minHandDetectionConfidence:.6,minHandPresenceConfidence:.55,minTrackingConfidence:.55});}
async function getPose(){return pose??=await vision.PoseLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:`${base}pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task`,delegate:'CPU'},runningMode:'VIDEO',numPoses:2,minPoseDetectionConfidence:.65,minPosePresenceConfidence:.6,minTrackingConfidence:.55});}
self.onmessage=async(event)=>{const message=event.data;try{
 if(message.type==='init'){importScripts(message.visionUrl);vision=self.Vision;files=await vision.FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0/wasm');self.postMessage({type:'ready'});return;}
 const started=performance.now();let hands=null,poses=null,transferred=false;
 try{const scale=Math.min(1,message.maxWidth/message.bitmap.width);const width=Math.max(1,Math.round(message.bitmap.width*scale)),height=Math.max(1,Math.round(message.bitmap.height*scale));input??=new OffscreenCanvas(width,height);if(input.width!==width||input.height!==height){input.width=width;input.height=height;}const ctx=input.getContext('2d');if(!ctx)throw new Error('Worker canvas unavailable.');ctx.drawImage(message.bitmap,0,0,width,height);
  if(message.hands)hands=(await getHand()).detectForVideo(input,message.timestamp);if(message.pose)poses=(await getPose()).detectForVideo(input,message.timestamp);
  const result={type:'result',timestamp:message.timestamp,latency:performance.now()-started,hands:hands?.landmarks??[],handedness:hands?.handedness??[],poses:poses?.landmarks??[],models:{hands:message.hands,pose:message.pose},width,height,bitmap:message.sync?message.bitmap:null};
  if(message.sync){self.postMessage(result,[message.bitmap]);transferred=true;}else self.postMessage(result);
 }finally{poses?.close();if(!transferred)message.bitmap.close();}
 }catch(error){if(message.type==='frame')message.bitmap.close();self.postMessage({type:'error',message:error instanceof Error?error.message:String(error)});}};
