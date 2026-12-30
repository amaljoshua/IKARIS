import {describe,it,expect} from 'vitest';
import {suppressByClass} from './postprocess';
describe('class-aware suppression',()=>{it('retains overlapping people and phones while removing same-class duplicates',()=>{const a={class:'person',bbox:[0,0,100,100] as [number,number,number,number],score:.9};const b={...a,score:.8};const phone={...a,class:'cell phone',score:.7};expect(suppressByClass([a,b,phone],.5)).toEqual([a,phone]);});});
