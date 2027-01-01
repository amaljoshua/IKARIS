import {describe,it,expect} from 'vitest';
import {characters,sceneCandidates,catalogueVersion} from './characterCatalogue';
describe('fictional character catalogue',()=>{
 it('has distinct candidates covering the supported franchises',()=>{
  expect(catalogueVersion).toBe('1.0');expect(characters.length).toBeGreaterThanOrEqual(30);
  expect(new Set(characters.map(item=>item.name)).size).toBe(characters.length);
  expect(new Set(characters.map(item=>item.franchise))).toEqual(new Set(['Marvel','DC','Naruto','One Piece','Dragon Ball','Jujutsu Kaisen','Demon Slayer','Pokemon']));
  expect(characters.every(item=>item.description&&item.aliases.length)).toBe(true);
  expect(sceneCandidates).toContain('an unrelated photograph');
 });
});
