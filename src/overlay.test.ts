import {describe,it,expect} from 'vitest';import {labelRect} from './overlay';
describe('label placement',()=>{it('stays within each media edge',()=>{for(const box of [[-20,-10,10,10],[99,99,5,5],[0,0,10,10]] as [number,number,number,number][]){const r=labelRect(box,45,15,100,100);expect(r.x).toBeGreaterThanOrEqual(0);expect(r.y).toBeGreaterThanOrEqual(0);expect(r.x+r.width).toBeLessThanOrEqual(100);expect(r.y+r.height).toBeLessThanOrEqual(100);}});it('moves below a box when there is no space above',()=>expect(labelRect([10,2,10,10],20,8,100,100).y).toBe(12));});
import {avoidLabelOverlap} from './overlay';
it('moves colliding labels when space is available',()=>{const r={x:0,y:10,width:50,height:10};expect(avoidLabelOverlap(r,[r],100).y).toBe(20);});
