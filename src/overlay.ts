import type {Detection} from './detection';
export function labelRect(box:Detection['bbox'],width:number,height:number,mediaWidth:number,mediaHeight:number){
 const w=Math.max(0,Math.min(width,mediaWidth)),h=Math.max(0,Math.min(height,mediaHeight));const x=Math.max(0,Math.min(box[0],mediaWidth-w));const above=box[1]-h;const below=box[1]+box[3];const y=above>=0?above:below+h<=mediaHeight?below:Math.max(0,Math.min(box[1],mediaHeight-h));return {x,y,width:w,height:h};
}
export function categoryColor(name:string){let hash=0;for(const char of name)hash=(hash*31+char.charCodeAt(0))>>>0;return ['#52ddf4','#f1c66a','#aeea90','#faa5ba','#c9adff','#ffbd7a'][hash%6];}
export function avoidLabelOverlap(rect:{x:number;y:number;width:number;height:number},occupied:{x:number;y:number;width:number;height:number}[],maxHeight:number){
 const overlaps=(y:number)=>occupied.some(other=>rect.x<other.x+other.width&&rect.x+rect.width>other.x&&y<other.y+other.height&&y+rect.height>other.y);
 if(!overlaps(rect.y))return rect;
 for(let step=1;step<=occupied.length+1;step++)for(const y of [rect.y+step*rect.height,rect.y-step*rect.height])if(y>=0&&y+rect.height<=maxHeight&&!overlaps(y))return {...rect,y};
 return rect;
}
