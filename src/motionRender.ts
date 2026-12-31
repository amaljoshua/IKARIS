import type {NormalizedLandmark} from '@mediapipe/tasks-vision';
import {landmarkPoint,palmGeometry} from './motionGeometry';

export type EffectSettings={size:number;intensity:number;speed:number;color:string;activation:'manual'|'pinch'};
export type Effect='none'|'rasengan'|'purple'|'chidori'|'kamehameha'|'aura'|'hud';
const handEdges=[[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],[9,13],[13,14],[14,15],[15,16],[13,17],[17,18],[18,19],[19,20],[0,17]];
const poseEdges=[[11,12],[11,13],[13,15],[12,14],[14,16],[11,23],[12,24],[23,24],[23,25],[25,27],[24,26],[26,28]];
const TAU=Math.PI*2;
function rgba(hex:string,alpha:number){const color=/^#[\da-f]{6}$/i.test(hex)?hex:'#54dfff';return `rgba(${parseInt(color.slice(1,3),16)},${parseInt(color.slice(3,5),16)},${parseInt(color.slice(5,7),16)},${alpha})`;}

/** Draw in source-pixel coordinates. The video and canvas are mirrored together by CSS. */
export function render(ctx:CanvasRenderingContext2D,hands:NormalizedLandmark[][],pose:NormalizedLandmark[],effect:Effect,t:number,landmarks:boolean,settings:EffectSettings,level:number,handOpacity:number[]=[],poseOpacity=1){
 const w=ctx.canvas.width,h=ctx.canvas.height;ctx.clearRect(0,0,w,h);
 const point=(p:NormalizedLandmark)=>landmarkPoint(p,w,h);
 const skeleton=(ps:NormalizedLandmark[],edges:number[][],color:string,opacity:number)=>{ctx.save();ctx.globalAlpha=opacity;ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=Math.max(2,w/450);for(const [a,b] of edges){if(!ps[a]||!ps[b])continue;const u=point(ps[a]),v=point(ps[b]);ctx.beginPath();ctx.moveTo(u.x,u.y);ctx.lineTo(v.x,v.y);ctx.stroke();}for(const p of ps){const q=point(p);ctx.beginPath();ctx.arc(q.x,q.y,Math.max(2,w/300),0,TAU);ctx.fill();}ctx.restore();};
 if(landmarks){hands.forEach((hand,i)=>skeleton(hand,handEdges,'#55e5f8',handOpacity[i]??1));if(pose.length)skeleton(pose,poseEdges,'#e8bb63',poseOpacity);}
 if(level<=.01||effect==='none')return;
 const color=settings.color,phase=t*.001,amount=Math.max(0,Math.min(1,settings.intensity*level));
 const palms=hands.map((hand,i)=>{const p=palmGeometry(hand,w,h);return p?{...p,opacity:handOpacity[i]??1}:null;}).filter((p):p is NonNullable<typeof p>=>p!==null);
 const glow=(x:number,y:number,r:number,alpha=1)=>{const g=ctx.createRadialGradient(x,y,0,x,y,r*2.4);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.13,rgba(color,.96));g.addColorStop(.5,rgba(color,.4));g.addColorStop(1,rgba(color,0));ctx.globalAlpha=amount*alpha;ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r*2.4,0,TAU);ctx.fill();};
 const sparks=(x:number,y:number,r:number,count:number,seed:number,opacity=1)=>{ctx.fillStyle=color;for(let i=0;i<count;i++){const a=i*2.399+phase*(.7+(i%3)*.3)+seed;const d=r*(.6+((i*37%100)/100)*1.7);const x1=x+Math.cos(a)*d,y1=y+Math.sin(a)*d;ctx.globalAlpha=amount*opacity*(.25+.55*(.5+.5*Math.sin(phase*3+i)));ctx.beginPath();ctx.arc(x1,y1,Math.max(1,r*(.018+(i%3)*.008)),0,TAU);ctx.fill();}};
 const bolts=(x:number,y:number,r:number,count:number,alpha:number)=>{ctx.strokeStyle=color;ctx.shadowColor=color;ctx.shadowBlur=r*.2;ctx.lineWidth=Math.max(1,r*.045);ctx.globalAlpha=amount*alpha;for(let i=0;i<count;i++){const a=TAU*i/count+phase*.7;ctx.beginPath();ctx.moveTo(x,y);for(let j=1;j<=5;j++){const d=r*j*.4,zig=Math.sin(i*34+j*19+Math.floor(phase*12))*r*.25;ctx.lineTo(x+Math.cos(a)*d-Math.sin(a)*zig,y+Math.sin(a)*d+Math.cos(a)*zig);}ctx.stroke();}ctx.shadowBlur=0;};
 ctx.save();ctx.globalCompositeOperation='lighter';
 if(effect==='aura'&&pose[11]&&pose[12]&&pose[23]&&pose[24]){
  const a=point(pose[11]),b=point(pose[12]),c=point(pose[23]),d=point(pose[24]);const x=(a.x+b.x+c.x+d.x)/4,y=(a.y+b.y+c.y+d.y)/4;const shoulder=Math.hypot(a.x-b.x,a.y-b.y),torso=Math.hypot((a.x+b.x-c.x-d.x)/2,(a.y+b.y-c.y-d.y)/2);const rx=Math.max(shoulder*.9,12)*settings.size,ry=Math.max(torso*1.7,20)*settings.size;
  ctx.save();ctx.translate(x,y);ctx.scale(1,ry/rx);glow(0,0,rx*.7,poseOpacity*.55);ctx.restore();
  ctx.globalAlpha=amount*poseOpacity*.65;ctx.fillStyle=rgba(color,.42);for(let i=0;i<20;i++){const x1=x+Math.sin(i*9.3+phase*.6)*rx;const length=ry*(.3+((i*17)%70)/100);const y1=y+ry*.8;ctx.beginPath();ctx.moveTo(x1-rx*.12,y1);ctx.quadraticCurveTo(x1-rx*.2,y1-length*.65,x1+Math.sin(phase+i)*rx*.1,y1-length);ctx.quadraticCurveTo(x1+rx*.18,y1-length*.5,x1+rx*.12,y1);ctx.fill();}sparks(x,y,rx,18,0,poseOpacity);
 }
 for(const p of palms){const r=p.radius*settings.size,alpha=p.opacity;
  if(effect==='rasengan'){glow(p.x,p.y,r*1.2,alpha);ctx.globalAlpha=amount*alpha*.8;ctx.strokeStyle=rgba(color,.8);ctx.lineWidth=Math.max(1,r*.07);for(let i=0;i<5;i++){ctx.beginPath();ctx.ellipse(p.x,p.y,r*(.8+i*.12),r*(.25+i*.06),phase*(i%2?1:-1)+i,0,TAU*.83);ctx.stroke();}sparks(p.x,p.y,r,24,0,alpha);}
  if(effect==='purple'){glow(p.x,p.y,r*1.35,alpha);ctx.globalAlpha=amount*alpha*.7;ctx.fillStyle=rgba(color,.55);for(let i=0;i<14;i++){const a=i*2.4+phase*.8;ctx.beginPath();ctx.ellipse(p.x+Math.cos(a)*r*.9,p.y+Math.sin(a)*r*.9,r*.5,r*.12,a,0,TAU);ctx.fill();}sparks(p.x,p.y,r,25,1,alpha);}
  if(effect==='chidori'){glow(p.x,p.y,r*.9,alpha);bolts(p.x,p.y,r,11,alpha);sparks(p.x,p.y,r,16,2,alpha);}
  if(effect==='kamehameha'){glow(p.x,p.y,r*1.25,alpha);sparks(p.x,p.y,r,18,3,alpha);}
  if(effect==='hud'){glow(p.x,p.y,r*.7,alpha);ctx.globalAlpha=amount*alpha;ctx.strokeStyle=color;ctx.shadowColor=color;ctx.shadowBlur=r*.25;ctx.lineWidth=Math.max(1,r*.06);for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(p.x,p.y,r*(1+i*.35),phase*(i%2?1:-1)+i,phase*(i%2?1:-1)+i+TAU*.7);ctx.stroke();}ctx.shadowBlur=0;sparks(p.x,p.y,r,10,4,alpha);}
 }
 if(palms.length>=2&&(effect==='purple'||effect==='kamehameha')){
  const [a,b]=palms;const distance=Math.hypot(a.x-b.x,a.y-b.y),reach=(a.radius+b.radius)*3;
  if(distance<reach){const closeness=1-distance/reach,opacity=Math.min(a.opacity,b.opacity)*closeness;const x=(a.x+b.x)/2,y=(a.y+b.y)/2,r=(a.radius+b.radius)*.7*settings.size;
   glow(x,y,r,opacity);
   if(effect==='kamehameha'){ctx.globalAlpha=amount*opacity*.5;const beam=ctx.createLinearGradient(x,y,x,y-r*6);beam.addColorStop(0,rgba(color,.85));beam.addColorStop(1,rgba(color,0));ctx.fillStyle=beam;ctx.beginPath();ctx.moveTo(x-r*.65,y);ctx.lineTo(x-r*1.1,y-r*6);ctx.lineTo(x+r*1.1,y-r*6);ctx.lineTo(x+r*.65,y);ctx.fill();}
   if(effect==='purple'){ctx.globalAlpha=amount*opacity*.7;for(const [i,p] of [a,b].entries()){ctx.fillStyle=i?'#ff547c':'#47bfff';ctx.beginPath();ctx.arc(p.x,p.y,Math.max(1,r*.12),0,TAU);ctx.fill();}}
  }
 }
 ctx.restore();
}
