import type { Detection } from './detection';
export type TrackedDetection = Detection & { trackId: number; displayNumber: number };
type Track = { id:number; displayNumber:number; detection:Detection; missed:number; vx:number; vy:number };
export function intersectionOverUnion(a:Detection['bbox'],b:Detection['bbox']):number {
 const left=Math.max(a[0],b[0]),top=Math.max(a[1],b[1]);
 const intersection=Math.max(0,Math.min(a[0]+a[2],b[0]+b[2])-left)*Math.max(0,Math.min(a[1]+a[3],b[1]+b[3])-top);
 const union=a[2]*a[3]+b[2]*b[3]-intersection;return union>0?intersection/union:0;
}
/** Class-aware geometric association. IDs and display numbers are session-local, never identities. */
export class ObjectTracker {
 private tracks:Track[]=[]; private nextId=1;
 reset(){this.tracks=[];this.nextId=1;}
 update(detections:Detection[]):TrackedDetection[]{
  const candidates:{ti:number;di:number;cost:number}[]=[];
  this.tracks.forEach((t,ti)=>detections.forEach((d,di)=>{
   if(t.detection.class!==d.class)return;
   const a=t.detection.bbox,b=d.bbox,steps=t.missed+1;
   const predicted:[number,number,number,number]=[a[0]+t.vx*steps,a[1]+t.vy*steps,a[2],a[3]];
   const iou=intersectionOverUnion(predicted,b);
   const dx=(predicted[0]+predicted[2]/2)-(b[0]+b[2]/2),dy=(predicted[1]+predicted[3]/2)-(b[1]+b[3]/2);
   const distance=Math.hypot(dx,dy)/Math.max(1,Math.hypot(a[2],a[3]),Math.hypot(b[2],b[3]));
   if(iou>=.15||distance<.45)candidates.push({ti,di,cost:(1-iou)+Math.min(distance,1)*.35});
  }));
  candidates.sort((a,b)=>a.cost-b.cost);
  const usedTracks=new Set<number>(),assigned=new Map<number,number>();
  for(const c of candidates){if(!usedTracks.has(c.ti)&&!assigned.has(c.di)){usedTracks.add(c.ti);assigned.set(c.di,c.ti);}}
  const output=detections.map((d,di)=>{
   const ti=assigned.get(di);let t:Track;
   if(ti===undefined){const used=new Set(this.tracks.filter(track=>track.detection.class===d.class).map(track=>track.displayNumber));let number=1;while(used.has(number))number++;t={id:this.nextId++,displayNumber:number,detection:d,missed:0,vx:0,vy:0};this.tracks.push(t);}
   else {t=this.tracks[ti];const old=t.detection.bbox,raw=d.bbox,steps=t.missed+1;t.vx=(raw[0]-old[0])/steps;t.vy=(raw[1]-old[1])/steps;const smooth=raw.map((v,i)=>old[i]*.25+v*.75) as Detection['bbox'];t.detection={...d,bbox:smooth};t.missed=0;}
   return {...t.detection,trackId:t.id,displayNumber:t.displayNumber};
  });
  const initialLength=this.tracks.length-(detections.length-assigned.size);
  for(let i=0;i<initialLength;i++)if(!usedTracks.has(i))this.tracks[i].missed++;
  this.tracks=this.tracks.filter(t=>t.missed<=8);return output;
 }
}
