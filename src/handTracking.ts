import type {NormalizedLandmark} from '@mediapipe/tasks-vision';

export type HandObservation={points:NormalizedLandmark[];label?:string};
type Track={id:number;label?:string;from:NormalizedLandmark[];to:NormalizedLandmark[];changed:number;seen:number;hits:number;interval:number};
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
const anchor=(p:NormalizedLandmark[])=>{const a=p[0],b=p[9]??a;return {x:(a.x+b.x)/2,y:(a.y+b.y)/2};};
function interpolate(track:Track,time:number){const amount=Math.max(0,Math.min(1,(time-track.changed)/track.interval));return track.to.map((p,i)=>{const q=track.from[i]??p;return {...p,x:mix(q.x,p.x,amount),y:mix(q.y,p.y,amount),z:mix(q.z,p.z,amount)};});}
/** Stable per-session IDs, continuous interpolation, confidence hysteresis and a bounded loss fade. */
export class StableHandTracker {
 private tracks:Track[]=[];private nextId=1;
 constructor(private readonly holdMs=450,private readonly fadeMs=350){}
 update(observations:HandObservation[],time:number){
  const available=this.tracks.filter(track=>time-track.seen<this.holdMs+this.fadeMs);
  const next:Track[]=[];
  for(const observation of observations){const points=observation.points;if(!points[0]||!points[9])continue;const p=anchor(points);let best=-1,score=.28;
   available.forEach((candidate,index)=>{const q=anchor(interpolate(candidate,time));const distance=Math.hypot(p.x-q.x,p.y-q.y)+(observation.label&&candidate.label&&observation.label!==candidate.label ? .06 : 0);if(distance<score){score=distance;best=index;}});
   const old=best<0?undefined:available.splice(best,1)[0];const previous=old?interpolate(old,time):points;
   next.push({id:old?.id??this.nextId++,label:observation.label??old?.label,from:previous,to:points,changed:time,seen:time,hits:(old?.hits??0)+1,interval:old?Math.max(32,Math.min(100,time-old.seen)):32});
  }
  this.tracks=[...next,...available];return this.get(time);
 }
 get(time:number){this.tracks=this.tracks.filter(track=>time-track.seen<this.holdMs+this.fadeMs);return this.tracks.filter(track=>track.hits>=2).map(track=>({id:track.id,label:track.label,points:interpolate(track,time),opacity:Math.max(0,Math.min(1,1-(time-track.seen-this.holdMs)/this.fadeMs))}));}
}
