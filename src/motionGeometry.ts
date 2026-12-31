import type {NormalizedLandmark} from '@mediapipe/tasks-vision';

export type Point = {x:number; y:number};

/** Fit the complete source image inside the viewport without cropping. */
export function containSize(sourceWidth:number,sourceHeight:number,width:number,height:number) {
 if(sourceWidth<=0||sourceHeight<=0||width<=0||height<=0)return {width:0,height:0};
 const scale=Math.min(width/sourceWidth,height/sourceHeight);
 return {width:sourceWidth*scale,height:sourceHeight*scale};
}

/** MediaPipe landmarks describe the unmirrored input image, not the CSS viewport. */
export function landmarkPoint(p:Point,width:number,height:number,mirrored=false):Point {
 return {x:(mirrored?1-p.x:p.x)*width,y:p.y*height};
}

export function palmGeometry(hand:NormalizedLandmark[],width:number,height:number) {
 const anchors=[0,5,9,17].map(i=>hand[i]).filter(Boolean);
 if(anchors.length<2)return null;
 const points=anchors.map(p=>landmarkPoint(p,width,height));
 const center={x:points.reduce((sum,p)=>sum+p.x,0)/points.length,y:points.reduce((sum,p)=>sum+p.y,0)/points.length};
 const wrist=hand[0]&&landmarkPoint(hand[0],width,height),middle=hand[9]&&landmarkPoint(hand[9],width,height);
 const index=hand[5]&&landmarkPoint(hand[5],width,height),pinky=hand[17]&&landmarkPoint(hand[17],width,height);
 // MediaPipe's normalized z uses the image width as its approximate scale.
 // Include depth to avoid collapsing the effect when a palm is foreshortened.
 const length=wrist&&middle?Math.hypot(wrist.x-middle.x,wrist.y-middle.y,(hand[0].z-hand[9].z)*width):0;
 const breadth=index&&pinky?Math.hypot(index.x-pinky.x,index.y-pinky.y,(hand[5].z-hand[17].z)*width):0;
 return {...center,radius:Math.max(Math.min(width,height)*.012,length*.7,breadth*.7)};
}

type Track={points:NormalizedLandmark[];seen:number;hits:number};
/** Match hands by proximity, smooth individual landmarks, and expire lost tracks promptly. */
export class LandmarkSmoother {
 private tracks:Track[]=[];
 constructor(private readonly holdMs=250,private readonly alpha=.9,private readonly requiredHits=1) {}
 update(groups:NormalizedLandmark[][],time:number) {
  const available=this.tracks.filter(track=>time-track.seen<=this.holdMs);
  const next:Track[]=[];
  for(const points of groups){
   if(!points.length)continue;
   const origin=points[0];
   let best=-1,distance=Infinity;
   available.forEach((track,i)=>{const p=track.points[0];const d=Math.hypot(origin.x-p.x,origin.y-p.y);if(d<distance){distance=d;best=i;}});
   const match=distance<.25?available.splice(best,1)[0]:undefined;
   const smooth=points.map((p,i)=>{const previous=match?.points[i];return previous?{...p,x:previous.x+(p.x-previous.x)*this.alpha,y:previous.y+(p.y-previous.y)*this.alpha,z:previous.z+(p.z-previous.z)*this.alpha}:p;});
   next.push({points:smooth,seen:time,hits:(match?.hits??0)+1});
  }
  this.tracks=[...next,...available];
  return this.get(time);
 }
 get(time:number){
  this.tracks=this.tracks.filter(track=>time-track.seen<=this.holdMs);
  return this.tracks.filter(track=>track.hits>=this.requiredHits).map(track=>({points:track.points,opacity:Math.min(1,Math.max(0,(this.holdMs-(time-track.seen))/100))}));
 }
}
