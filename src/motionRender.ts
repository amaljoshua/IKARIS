import type {NormalizedLandmark} from '@mediapipe/tasks-vision';
import {landmarkPoint,palmGeometry} from './motionGeometry';
import {energySprite} from './energyShader';

export type EffectSettings={size:number;intensity:number;speed:number;color:string;activation:'manual'|'pinch'};
export type Effect='none'|'rasengan'|'purple'|'chidori'|'kamehameha'|'aura'|'hud';
const handEdges=[[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],[9,13],[13,14],[14,15],[15,16],[13,17],[17,18],[18,19],[19,20],[0,17]];
const poseEdges=[[11,12],[11,13],[13,15],[12,14],[14,16],[11,23],[12,24],[23,24],[23,25],[25,27],[24,26],[26,28]];
const TAU=Math.PI*2;
function rgba(hex:string,alpha:number){const color=/^#[\da-f]{6}$/i.test(hex)?hex:'#54dfff';return `rgba(${parseInt(color.slice(1,3),16)},${parseInt(color.slice(3,5),16)},${parseInt(color.slice(5,7),16)},${alpha})`;}

/** Draw in source-pixel coordinates. The video and canvas are mirrored together by CSS. */
export function render(ctx:CanvasRenderingContext2D,hands:NormalizedLandmark[][],pose:NormalizedLandmark[],effect:Effect,t:number,landmarks:boolean,settings:EffectSettings,level:number,handOpacity:number[]=[],poseOpacity=1,quality:'low'|'medium'|'high'='high',mirrored=false){
 const w=ctx.canvas.width,h=ctx.canvas.height;ctx.clearRect(0,0,w,h);
 const point=(p:NormalizedLandmark)=>landmarkPoint(p,w,h);
 const skeleton=(ps:NormalizedLandmark[],edges:number[][],color:string,opacity:number)=>{ctx.save();ctx.globalAlpha=opacity;ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=Math.max(2,w/450);for(const [a,b] of edges){if(!ps[a]||!ps[b])continue;const u=point(ps[a]),v=point(ps[b]);ctx.beginPath();ctx.moveTo(u.x,u.y);ctx.lineTo(v.x,v.y);ctx.stroke();}for(const p of ps){const q=point(p);ctx.beginPath();ctx.arc(q.x,q.y,Math.max(2,w/300),0,TAU);ctx.fill();}ctx.restore();};
 if(landmarks){hands.forEach((hand,i)=>skeleton(hand,handEdges,'#55e5f8',handOpacity[i]??1));if(pose.length)skeleton(pose,poseEdges,'#e8bb63',poseOpacity);}
 if(level<=.01||effect==='none')return;
 const color=settings.color,phase=t*.001,amount=Math.max(0,Math.min(1,settings.intensity*level));
 const palms=hands.map((hand,i)=>{const p=palmGeometry(hand,w,h);return p?{...p,opacity:handOpacity[i]??1}:null;}).filter((p):p is NonNullable<typeof p>=>p!==null);
 const glow=(x:number,y:number,r:number,alpha=1)=>{const g=ctx.createRadialGradient(x,y,0,x,y,r*2.4);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.13,rgba(color,.96));g.addColorStop(.5,rgba(color,.4));g.addColorStop(1,rgba(color,0));ctx.globalAlpha=amount*alpha;ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r*2.4,0,TAU);ctx.fill();};
 const sparks=(x:number,y:number,r:number,count:number,seed:number,opacity=1)=>{ctx.fillStyle=color;for(let i=0;i<count;i++){const a=i*2.399+phase*(.7+(i%3)*.3)+seed;const d=r*(.6+((i*37%100)/100)*1.7);const x1=x+Math.cos(a)*d,y1=y+Math.sin(a)*d;ctx.globalAlpha=amount*opacity*(.25+.55*(.5+.5*Math.sin(phase*3+i)));ctx.beginPath();ctx.arc(x1,y1,Math.max(1,r*(.018+(i%3)*.008)),0,TAU);ctx.fill();}};
 const bolts=(x:number,y:number,r:number,count:number,alpha:number)=>{ctx.strokeStyle=color;ctx.shadowColor=color;ctx.shadowBlur=r*.35;ctx.lineWidth=Math.max(1,r*.045);ctx.globalAlpha=amount*alpha;for(let i=0;i<count;i++){const a=TAU*i/count+phase*.3;const dx=Math.cos(a),dy=Math.sin(a);ctx.beginPath();ctx.moveTo(x,y);for(let j=1;j<=9;j++){const d=r*j*.28,zig=Math.sin(i*34+j*19+Math.floor(phase*13))*r*.3;const nx=x+dx*d-dy*zig,ny=y+dy*d+dx*zig;ctx.lineTo(nx,ny);if(j===4||j===7){ctx.moveTo(nx,ny);for(let k=1;k<=3;k++){const branch=r*.22*k,offset=Math.sin(i*21+j*3+k*17+Math.floor(phase*13))*r*.12;ctx.lineTo(nx+Math.cos(a+.85)*branch-dy*offset,ny+Math.sin(a+.85)*branch+dx*offset);}ctx.moveTo(nx,ny);}}ctx.stroke();}ctx.shadowBlur=0;};
 const orb=(x:number,y:number,r:number,alpha:number,style:number)=>{glow(x,y,r,alpha*.55);const sprite=energySprite(color,phase,style,quality);if(sprite){ctx.globalAlpha=amount*alpha;ctx.drawImage(sprite,x-r*2,y-r*2,r*4,r*4);}};
 ctx.save();ctx.globalCompositeOperation='lighter';
 if(effect==='aura'&&pose[11]&&pose[12]&&pose[23]&&pose[24]){
  const a=point(pose[11]),b=point(pose[12]),c=point(pose[23]),d=point(pose[24]);const x=(a.x+b.x+c.x+d.x)/4,y=(a.y+b.y+c.y+d.y)/4;const shoulder=Math.hypot(a.x-b.x,a.y-b.y),torso=Math.hypot((a.x+b.x-c.x-d.x)/2,(a.y+b.y-c.y-d.y)/2);const rx=Math.max(shoulder*.9,12)*settings.size,ry=Math.max(torso*1.7,20)*settings.size;
  ctx.save();ctx.translate(x,y);ctx.scale(1,ry/rx);glow(0,0,rx*.75,poseOpacity*.7);const cloud=energySprite(color,phase*.55,0,quality);if(cloud){ctx.globalAlpha=amount*poseOpacity*.25;ctx.drawImage(cloud,-rx*1.45,-rx*1.45,rx*2.9,rx*2.9);}ctx.restore();
  ctx.shadowColor=color;ctx.shadowBlur=rx*.15;ctx.globalAlpha=amount*poseOpacity*.35;const flames=quality==='low'?12:24;for(let i=0;i<flames;i++){const u=i/(flames-1)*2-1;const x1=x+u*rx*.85;const y1=y+ry*.8;const length=ry*(.9+Math.sqrt(Math.max(0,1-u*u))*.8)*(.8+.2*Math.sin(phase*2+i));const sway=Math.sin(phase*2+i*2)*rx*.2;const gradient=ctx.createLinearGradient(x1,y1,x1,y1-length);gradient.addColorStop(0,rgba(color,.5));gradient.addColorStop(.65,rgba(color,.28));gradient.addColorStop(1,rgba(color,0));ctx.fillStyle=gradient;ctx.beginPath();ctx.moveTo(x1-rx*.09,y1);ctx.bezierCurveTo(x1-rx*.18,y1-length*.45,x1+sway-rx*.08,y1-length*.75,x1+sway,y1-length);ctx.bezierCurveTo(x1+sway+rx*.08,y1-length*.7,x1+rx*.15,y1-length*.4,x1+rx*.09,y1);ctx.fill();}ctx.shadowBlur=0;sparks(x,y,rx,quality==='low'?8:25,0,poseOpacity);
 }
 for(const p of palms){const r=p.radius*settings.size,alpha=p.opacity;
  if(effect==='rasengan'){orb(p.x,p.y,r*1.3,alpha,1);ctx.globalAlpha=amount*alpha*.55;ctx.strokeStyle=rgba(color,.8);ctx.lineWidth=Math.max(1,r*.035);for(let i=0;i<4;i++){const a=phase*(i%2?1:-1)+i*1.5;ctx.beginPath();ctx.moveTo(p.x+Math.cos(a)*r*1.6,p.y+Math.sin(a)*r*.7);ctx.bezierCurveTo(p.x-r,p.y-r*1.6,p.x+r,p.y+r*1.6,p.x-Math.cos(a)*r*1.6,p.y-Math.sin(a)*r*.7);ctx.stroke();}sparks(p.x,p.y,r,quality==='low'?8:24,0,alpha);}
  if(effect==='purple'){orb(p.x,p.y,r*1.45,alpha,0);ctx.globalAlpha=amount*alpha*.55;ctx.strokeStyle=rgba(color,.75);ctx.lineWidth=Math.max(1,r*.025);for(let i=0;i<3;i++){const a=phase*.6+i*TAU/3;ctx.beginPath();ctx.moveTo(p.x+Math.cos(a)*r*2,p.y+Math.sin(a)*r*2);ctx.bezierCurveTo(p.x-Math.sin(a)*r*2,p.y+Math.cos(a)*r,p.x+Math.sin(a)*r,p.y-Math.cos(a)*r,p.x-Math.cos(a)*r,p.y-Math.sin(a)*r);ctx.stroke();}sparks(p.x,p.y,r,quality==='low'?8:25,1,alpha);}
  if(effect==='chidori'){orb(p.x,p.y,r*.55,alpha,2);bolts(p.x,p.y,r,quality==='low'?6:12,alpha);ctx.globalAlpha=amount*alpha*.8;ctx.strokeStyle='#e8fbff';ctx.lineWidth=Math.max(1,r*.012);bolts(p.x,p.y,r*.65,5,alpha*.65);sparks(p.x,p.y,r,quality==='low'?8:24,2,alpha);}
  if(effect==='kamehameha'){orb(p.x,p.y,r*1.2,alpha,2);ctx.globalAlpha=amount*alpha*.5;ctx.fillStyle=rgba(color,.35);for(let i=0;i<8;i++){const a=phase+i*TAU/8;ctx.beginPath();ctx.ellipse(p.x+Math.cos(a)*r*1.35,p.y+Math.sin(a)*r*1.35,r*.12,r*.045,a,0,TAU);ctx.fill();}sparks(p.x,p.y,r,quality==='low'?6:18,3,alpha);}
  if(effect==='hud'){glow(p.x,p.y,r*.7,alpha);ctx.globalAlpha=amount*alpha;ctx.strokeStyle=color;ctx.fillStyle=rgba(color,.16);ctx.shadowColor=color;ctx.shadowBlur=r*.2;ctx.lineWidth=Math.max(1,r*.035);for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(p.x,p.y,r*(1+i*.4),phase*(i%2?1:-1)*.35+i,phase*(i%2?1:-1)*.35+i+TAU*.66);ctx.stroke();}for(let i=0;i<32;i++){const a=i*TAU/32+phase*.1;const inner=r*(i%4===0?1.65:1.77);ctx.beginPath();ctx.moveTo(p.x+Math.cos(a)*inner,p.y+Math.sin(a)*inner);ctx.lineTo(p.x+Math.cos(a)*r*1.9,p.y+Math.sin(a)*r*1.9);ctx.stroke();}const side=p.x+r*2.2,top=p.y-r*.9;ctx.beginPath();ctx.moveTo(p.x+r*1.5,p.y-r*.45);ctx.lineTo(side,top);ctx.lineTo(side+r*1.6,top);ctx.lineTo(side+r*1.8,top+r*.2);ctx.lineTo(side+r*1.8,top+r*.95);ctx.lineTo(side,top+r*.95);ctx.closePath();ctx.fill();ctx.stroke();ctx.font=`${Math.max(8,r*.22)}px monospace`;ctx.fillStyle=color;if(mirrored){ctx.save();ctx.translate(side+r*1.65,top+r*.3);ctx.scale(-1,1);ctx.fillText('IKARIS // LIVE',0,0);ctx.restore();}else ctx.fillText('IKARIS // LIVE',side+r*.12,top+r*.3);ctx.fillRect(side+r*.12,top+r*.5,r*1.2,Math.max(1,r*.035));ctx.fillRect(side+r*.12,top+r*.65,r*.8,Math.max(1,r*.035));ctx.shadowBlur=0;sparks(p.x,p.y,r,10,4,alpha);}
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
