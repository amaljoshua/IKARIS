import type {Detection} from './detection';
import {intersectionOverUnion} from './tracking';
/** Class-aware suppression keeps an overlapping person and phone independently. */
export function suppressByClass(items:Detection[],iouThreshold=.5,limit=30):Detection[]{
 const ordered=[...items].sort((a,b)=>b.score-a.score),kept:Detection[]=[];
 for(const item of ordered){if(!kept.some(other=>other.class===item.class&&intersectionOverUnion(other.bbox,item.bbox)>iouThreshold)){kept.push(item);if(kept.length===limit)break;}}
 return kept;
}
