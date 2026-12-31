import {describe,it,expect} from 'vitest';
import {containSize,landmarkPoint,LandmarkSmoother,palmGeometry} from './motionGeometry';
import type {NormalizedLandmark} from '@mediapipe/tasks-vision';
const point=(x:number,y:number):NormalizedLandmark=>({x,y,z:0,visibility:1});
describe('camera-to-overlay geometry',()=>{
 it('contains landscape and portrait video without stretching',()=>{
  expect(containSize(1920,1080,800,600)).toEqual({width:800,height:450});
  expect(containSize(720,1280,400,400)).toEqual({width:225,height:400});
  expect(containSize(0,0,800,600)).toEqual({width:0,height:0});
 });
 it('maps normalized points in the source with optional mirroring',()=>{
  expect(landmarkPoint(point(.2,.75),640,480)).toEqual({x:128,y:360});
  expect(landmarkPoint(point(.2,.75),640,480,true)).toEqual({x:512,y:360});
 });
 it('anchors to the palm and scales with the detected hand',()=>{
  const hand=Array.from({length:21},()=>point(.5,.5));hand[0]=point(.5,.7);hand[9]=point(.5,.4);hand[5]=point(.4,.45);hand[17]=point(.6,.45);
  const palm=palmGeometry(hand,1000,1000)!;expect(palm.x).toBeCloseTo(500);expect(palm.y).toBeCloseTo(500);expect(palm.radius).toBeCloseTo(210);
  expect(palmGeometry(hand,500,500)!.radius).toBeCloseTo(palm.radius/2);
 });
});
describe('landmark tracking',()=>{
 it('smooths jitter and expires a lost hand',()=>{
  const smoother=new LandmarkSmoother(250,.5);
  smoother.update([[point(.2,.4)]],0);
  expect(smoother.update([[point(.3,.4)]],100)[0].points[0].x).toBeCloseTo(.25);
  expect(smoother.update([],200)).toHaveLength(1);
  expect(smoother.get(300)[0].opacity).toBeCloseTo(.5);
  expect(smoother.get(351)).toHaveLength(0);
 });
 it('matches hands by location even when detector order changes',()=>{
  const smoother=new LandmarkSmoother(250,.5);
  smoother.update([[point(.2,.5)],[point(.8,.5)]],0);
  const reversed=smoother.update([[point(.82,.5)],[point(.22,.5)]],100);
  expect(reversed[0].points[0].x).toBeCloseTo(.81);
  expect(reversed[1].points[0].x).toBeCloseTo(.21);
 });
 it('requires repeated observations before exposing a track',()=>{
  const smoother=new LandmarkSmoother(220,.9,2);
  expect(smoother.update([[point(.2,.4)]],0)).toHaveLength(0);
  expect(smoother.update([[point(.21,.4)]],100)).toHaveLength(1);
  expect(smoother.update([[point(.8,.4)]],400)).toHaveLength(0);
 });
});
