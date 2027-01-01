import {test,expect} from '@playwright/test';
import {resolve} from 'node:path';
test('four destinations and direct home actions expose the main tasks',async({page})=>{
 await page.goto('/');const nav=page.getByRole('navigation',{name:'Primary navigation'});await expect(nav.getByRole('button')).toHaveCount(4);
 await page.getByRole('button',{name:'Identify characters'}).click();await expect(page.getByRole('heading',{name:'Identify characters'})).toBeVisible();await expect(page.getByText('Experimental comparisons only',{exact:false})).toBeVisible();
 await page.getByRole('button',{name:'Text',exact:true}).click();await expect(page.getByRole('heading',{name:'Extract text'})).toBeVisible();
 await nav.getByRole('button',{name:'Settings'}).click();await expect(page.getByText('Advanced tools')).toBeVisible();await page.getByRole('button',{name:'Custom Training'}).click();await expect(page.getByLabel('New class name')).toBeVisible();
 await nav.getByRole('button',{name:'AR Studio'}).click();await expect(page.getByRole('button',{name:'Web Casting'})).toBeVisible();await expect(page.getByRole('button',{name:'Mystic Shield'})).toBeVisible();
 await page.getByRole('button',{name:'Web Casting'}).click();await expect(page.getByLabel('Effect length')).toBeVisible();await page.getByRole('button',{name:'Mystic Shield'}).click();await expect(page.getByLabel('Effect density')).toBeVisible();
});
test('legacy recognition link and mobile navigation remain usable in both themes',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/#advanced-recognition');await expect(page.getByRole('heading',{name:'Identify characters'})).toBeVisible();
 for(const theme of ['light','dark']){await page.getByLabel('Appearance').selectOption(theme);for(const section of ['Home','Vision','AR Studio','Settings']){await page.getByRole('navigation',{name:'Primary navigation'}).getByRole('button',{name:section,exact:true}).click();await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}}
});
test('a video frame can be captured for character or text analysis',async({page})=>{
 await page.goto('/');await page.getByRole('button',{name:'Identify characters'}).click();
 await page.locator('.recognition input[type=file]').setInputFiles(resolve('tests/fixtures/flower.webm'));await expect(page.locator('.recognition-preview video')).toBeVisible();await expect.poll(()=>page.locator('.recognition-preview video').evaluate(el=>(el as HTMLVideoElement).videoWidth)).toBeGreaterThan(0);await page.getByRole('button',{name:'Capture frame'}).click();await expect(page.getByAltText('Recognition input')).toBeVisible();await expect(page.getByRole('button',{name:'Compare selected content'})).toBeEnabled();
});
test('Vision modes share the selected local image',async({page})=>{
 await page.goto('/');await page.getByRole('button',{name:'Identify characters'}).click();await page.locator('.recognition input[type=file]').setInputFiles(resolve('tests/fixtures/cat.jpg'));await expect(page.getByAltText('Recognition input')).toBeVisible();
 await page.getByRole('button',{name:'Text',exact:true}).click();await expect(page.getByAltText('Recognition input')).toBeVisible();await expect(page.getByRole('button',{name:'Extract text'})).toBeEnabled();
 await page.getByRole('button',{name:'Objects',exact:true}).click();await expect(page.getByAltText('Uploaded visual input')).toBeVisible();
});
