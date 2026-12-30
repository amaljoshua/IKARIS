import { describe, it, expect } from 'vitest';
import { filtered, formatCsv } from './detection';
const items = [{class:'person',score:.8,bbox:[1,2,3,4] as [number,number,number,number]}, {class:'cat',score:.3,bbox:[0,0,2,2] as [number,number,number,number]}];
describe('detection utilities', () => {
 it('filters confidence and case-insensitive search', () => expect(filtered(items,.5,'PER')).toEqual([items[0]]));
 it('includes exact threshold and ignores whitespace in search', () => expect(filtered(items,.8,' person ')).toEqual([items[0]]));
 it('escapes quotes and commas in CSV fields', () => expect(formatCsv([{...items[0],class:'a, "b"'}])).toContain('"a, ""b""",0.8'));
 it('exports the actual coordinates and confidence', () => expect(formatCsv([items[0]])).toContain('"person",0.8,1,2,3,4'));
});
