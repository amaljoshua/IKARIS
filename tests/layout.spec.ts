import {test,expect} from '@playwright/test';

const sizes=[[1280,720],[1366,768],[1440,900],[1536,864],[1920,1080]] as const;
const zooms=[.8,1,1.25,1.5];

test('AR controls remain reachable across desktop sizes and zoom-equivalent viewports',async({page})=>{
 test.setTimeout(120000);
 for(const [width,height] of sizes)for(const zoom of zooms){
  // Browser zoom changes the CSS viewport; emulate its corresponding layout dimensions.
  await page.setViewportSize({width:Math.round(width/zoom),height:Math.round(height/zoom)});
  await page.goto('/');await page.getByRole('navigation',{name:'Primary navigation'}).getByRole('button',{name:'AR Studio'}).click();
  const start=page.getByRole('button',{name:'Start tracking'}),panel=page.getByRole('complementary',{name:'Effect controls'});
  await expect(start).toBeEnabled();
  if(width/zoom>900){await expect(start).toBeInViewport({ratio:1});await expect(page.getByRole('button',{name:'Stop camera'})).toBeInViewport({ratio:1});await expect(page.getByRole('button',{name:'Fullscreen'})).toBeInViewport({ratio:1});}
  else{await start.scrollIntoViewIfNeeded();await expect(start).toBeInViewport({ratio:1});}
  await page.getByRole('button',{name:'Mystic Shield'}).click();
  await page.getByLabel('Effect density').scrollIntoViewIfNeeded();await expect(page.getByLabel('Effect density')).toBeInViewport({ratio:1});
  await page.getByText('Advanced tracking & diagnostics').click();await page.getByLabel('Primary person').focus();await expect(page.getByLabel('Primary person')).toBeFocused();await expect(page.getByLabel('Primary person')).toBeInViewport({ratio:.98});
  if(width/zoom>900){const state=await panel.evaluate(el=>({scrollHeight:el.scrollHeight,clientHeight:el.clientHeight,scrollTop:el.scrollTop}));expect(state.scrollHeight).toBeGreaterThan(state.clientHeight);expect(state.scrollTop).toBeGreaterThan(0);}
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
});

test('camera toolbar remains usable during fullscreen, resize and navigation',async({page})=>{
 await page.addInitScript(()=>{
  navigator.mediaDevices.getUserMedia=async()=>{const c=document.createElement('canvas');c.width=640;c.height=480;c.getContext('2d')!.fillRect(0,0,640,480);return c.captureStream(10);};
  // A ready-only worker isolates layout and camera lifecycle; it does not simulate predictions.
  window.Worker=class{onmessage:((event:MessageEvent)=>void)|null=null;onerror=null;postMessage(value:{type:string;bitmap?:ImageBitmap}){if(value.type==='init')setTimeout(()=>this.onmessage?.({data:{type:'ready'}} as MessageEvent),0);else value.bitmap?.close();}terminate(){}} as unknown as typeof Worker;
 });
 await page.setViewportSize({width:1366,height:768});await page.goto('/#ar-studio');await page.getByRole('button',{name:'Start tracking'}).click();await expect(page.getByText('Tracking locally.',{exact:false})).toBeVisible();
 await page.getByRole('button',{name:'Fullscreen'}).click();await expect.poll(()=>page.evaluate(()=>!!document.fullscreenElement)).toBe(true);
 await expect(page.getByRole('button',{name:'Stop camera'})).toBeInViewport({ratio:1});await expect(page.getByRole('button',{name:'Exit fullscreen'})).toBeInViewport({ratio:1});
 await page.getByRole('button',{name:'Stop camera'}).click();await expect(page.getByRole('button',{name:'Exit fullscreen'})).toBeEnabled();
 await page.getByRole('button',{name:'Exit fullscreen'}).click();await expect.poll(()=>page.evaluate(()=>!!document.fullscreenElement)).toBe(false);
 await page.getByRole('button',{name:'Start tracking'}).click();await expect(page.getByText('Tracking locally.',{exact:false})).toBeVisible();
 await page.setViewportSize({width:1280,height:720});await expect(page.getByRole('button',{name:'Stop camera'})).toBeInViewport({ratio:1});
 await page.getByRole('navigation',{name:'Primary navigation'}).getByRole('button',{name:'Settings'}).click();await expect(page.getByText('Advanced tools')).toBeVisible();
});

test('keyboard navigation reaches controls in the scrollable panel',async({page})=>{
 await page.setViewportSize({width:1280,height:720});await page.goto('/#ar-studio');
 const panel=page.getByRole('complementary',{name:'Effect controls'});await page.getByRole('button',{name:'Mystic Shield'}).click();
 const summary=panel.getByText('Advanced tracking & diagnostics');await summary.focus();await page.keyboard.press('Enter');
 let found=false;for(let i=0;i<12;i++){await page.keyboard.press('Tab');if(await page.getByLabel('Primary person').evaluate(el=>el===document.activeElement)){found=true;break;}}
 expect(found).toBe(true);await expect(page.getByLabel('Primary person')).toBeInViewport({ratio:.98});expect(await panel.evaluate(el=>el.scrollTop)).toBeGreaterThan(0);
});

test('Home, Vision and Settings can scroll to their final controls',async({page})=>{
 for(const viewport of [{width:1280,height:720},{width:911,height:512},{width:390,height:844}]){
  await page.setViewportSize(viewport);await page.goto('/');
  await page.getByText('Make it your own').scrollIntoViewIfNeeded();await expect(page.getByText('Make it your own')).toBeInViewport();
  await page.getByRole('navigation',{name:'Primary navigation'}).getByRole('button',{name:'Vision'}).click();await page.getByLabel('Detection model').scrollIntoViewIfNeeded();await expect(page.getByLabel('Detection model')).toBeInViewport();
  await page.getByRole('navigation',{name:'Primary navigation'}).getByRole('button',{name:'Settings'}).click();await page.getByRole('button',{name:'Help & Documentation'}).scrollIntoViewIfNeeded();await expect(page.getByRole('button',{name:'Help & Documentation'})).toBeInViewport();
 }
});
