import {describe,it,expect} from 'vitest';
import type {NormalizedLandmark} from '@mediapipe/tasks-vision';
import {StableHandTracker} from './handTracking';
import {palmGeometry} from './motionGeometry';
const hand=(x:number,z=0):NormalizedLandmark[]=>Array.from({length:21},(_,i)=>({x:x+(i===5?-.03:i===17?.03:0),y:i===0?.6:.5,z:i===9?z:0,visibility:1}));
describe('persistent hand effects',()=>{
 it('interpolates, holds briefly, fades gradually, and expires',()=>{
  const tracker=new StableHandTracker(450,350);expect(tracker.update([{points:hand(.2),label:'Left'}],0)).toHaveLength(0);
  const acquired=tracker.update([{points:hand(.3),label:'Left'}],100);expect(acquired).toHaveLength(1);const id=acquired[0].id;
  expect(tracker.get(150)[0].points[0].x).toBeCloseTo(.25);expect(tracker.get(500)[0].opacity).toBe(1);
  expect(tracker.get(725)[0].opacity).toBeCloseTo(.5);expect(tracker.get(901)).toHaveLength(0);expect(id).toBeGreaterThan(0);
 });
 it('retains identities on detector reordering and reacquisition',()=>{
  const tracker=new StableHandTracker();tracker.update([{points:hand(.2),label:'Left'},{points:hand(.8),label:'Right'}],0);
  const first=tracker.update([{points:hand(.8),label:'Right'},{points:hand(.2),label:'Left'}],100);
  const id=first.find(item=>item.label==='Left')!.id;tracker.update([],300);
  const returned=tracker.update([{points:hand(.22),label:'Left'}],400);expect(returned.find(item=>item.label==='Left')!.id).toBe(id);
 });
 it('uses palm depth when the projected hand is foreshortened',()=>{
  const flat=hand(.5),tilted=hand(.5,-.12);expect(palmGeometry(tilted,640,480)!.radius).toBeGreaterThan(palmGeometry(flat,640,480)!.radius);
 });
});
