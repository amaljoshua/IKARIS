import {test,expect} from '@playwright/test';
test('AR Studio offers procedural effects',async({page})=>{await page.goto('/');await page.getByRole('button',{name:'AR Studio',exact:true}).click();await expect(page.getByLabel('Effect',{exact:true}).locator('option')).toHaveCount(9);});
test('diagnostics and tracking overlays are off by default and can be calibrated',async({page})=>{await page.goto('/');await page.getByRole('button',{name:'AR Studio',exact:true}).click();await page.getByText('Advanced tracking & diagnostics').click();await expect(page.getByLabel('Calibration and diagnostics')).not.toBeChecked();await expect(page.getByLabel('Show landmark overlay')).toHaveCount(0);await page.getByLabel('Primary hand').selectOption('largest');await page.getByLabel('Primary person').selectOption('left');await page.getByLabel('Graphics quality').selectOption('low');await page.getByLabel('Calibration and diagnostics').check();await expect(page.getByLabel('Show landmark overlay')).not.toBeChecked();await page.getByLabel('Show landmark overlay').check();await page.getByLabel('Horizontal offset').fill('0.05');await expect(page.getByText('Horizontal offset: 5.0%')).toBeVisible();await page.getByRole('button',{name:'Reset calibration'}).click();await expect(page.getByLabel('Horizontal offset')).toHaveValue('0');});

test('displayed camera image is the exact frame sent to inference',async({page})=>{await page.goto('/');const result=await page.evaluate(async()=>{const {captureAndAnalyze}=await import('/src/framePipeline.ts');const source=document.createElement('canvas');source.width=16;source.height=16;Object.defineProperties(source,{videoWidth:{value:16},videoHeight:{value:16}});const ctx=source.getContext('2d')!;ctx.fillStyle='#ff0000';ctx.fillRect(0,0,16,16);const snapshot=document.createElement('canvas'),shown=document.createElement('canvas');let analyzed:number[]=[];captureAndAnalyze(source as unknown as HTMLVideoElement,snapshot,shown,frame=>{analyzed=Array.from(frame.getContext('2d')!.getImageData(8,8,1,1).data);ctx.fillStyle='#0000ff';ctx.fillRect(0,0,16,16);});return {analyzed,shown:Array.from(shown.getContext('2d')!.getImageData(8,8,1,1).data),newSource:Array.from(ctx.getImageData(8,8,1,1).data)};});expect(result.analyzed).toEqual([255,0,0,255]);expect(result.shown).toEqual(result.analyzed);expect(result.newSource).toEqual([0,0,255,255]);});

test('energy shader and six-effect appearance regression',async({page})=>{
 await page.setViewportSize({width:900,height:640});await page.goto('/');
 const available=await page.evaluate(async()=>{const {render}=await import('/src/motionRender.ts');const {energySprite}=await import('/src/energyShader.ts');const gpu=energySprite('#bb70ff',1,0,'high');document.body.innerHTML='';document.body.style.cssText='margin:0;background:#07121f';const gallery=document.createElement('div');gallery.id='effect-gallery';gallery.style.cssText='display:grid;grid-template-columns:repeat(3,280px);gap:8px;padding:12px;background:#07121f';
 const hand=Array.from({length:21},()=>({x:.5,y:.5,z:0,visibility:1}));hand[0].y=.65;hand[9].y=.35;hand[5].x=.4;hand[17].x=.6;
 const pose=Array.from({length:33},()=>({x:.5,y:.5,z:0,visibility:1}));pose[11].x=.35;pose[12].x=.65;pose[11].y=.3;pose[12].y=.3;pose[23].x=.4;pose[24].x=.6;pose[23].y=.65;pose[24].y=.65;
 for(const [effect,color] of [['purple','#bb70ff'],['rasengan','#54dfff'],['chidori','#5ebcff'],['kamehameha','#5ddfff'],['aura','#ffd16a'],['hud','#54dfff']] as const){const canvas=document.createElement('canvas');canvas.width=280;canvas.height=280;canvas.style.cssText='background:radial-gradient(circle at center,#20344d,#081222);width:280px;height:280px';render(canvas.getContext('2d')!,[hand],pose,effect,2200,false,{size:1,intensity:.85,speed:1,color,activation:'manual'},1);gallery.append(canvas);}document.body.append(gallery);return !!gpu;});
 expect(available,'WebGL energy shader must initialize').toBe(true);await expect(page.locator('#effect-gallery')).toHaveScreenshot('ar-effect-gallery.png',{animations:'disabled',maxDiffPixelRatio:.04});
});
test('effect controls and procedural rendering respond to landmarks',async({page})=>{await page.goto('/');await page.getByRole('button',{name:'AR Studio',exact:true}).click();await page.getByLabel('Effect',{exact:true}).selectOption('aura');await expect(page.getByLabel('Effect color')).toHaveValue('#ffd16a');await page.getByLabel('Activation').selectOption('pinch');await page.getByLabel('Effect size').fill('1.5');await expect(page.getByLabel('Effect size')).toHaveValue('1.5');const pixels=await page.evaluate(async()=>{const module=await import('/src/MotionWorkspace.tsx');const canvas=document.createElement('canvas');canvas.width=400;canvas.height=300;const ctx=canvas.getContext('2d')!;const hand=Array.from({length:21},()=>({x:.4,y:.5,z:0,visibility:1}));hand[0].y=.65;hand[9].y=.35;hand[5].x=.35;hand[17].x=.45;const hand2=hand.map(p=>({...p,x:.55}));const pose=Array.from({length:33},()=>({x:.5,y:.5,z:0,visibility:1}));pose[11].x=.4;pose[12].x=.6;pose[11].y=.3;pose[12].y=.3;pose[23].y=.7;pose[24].y=.7;const settings={size:1,intensity:.7,speed:1,color:'#54dfff',activation:'manual' as const};const result:Record<string,number>={};for(const name of ['rasengan','purple','chidori','kamehameha','aura','hud','web','shield'] as const){module.render(ctx,[hand,hand2],pose,name,500,false,settings,1);const data=ctx.getImageData(0,0,400,300).data;let count=0;for(let i=3;i<data.length;i+=4)if(data[i])count++;result[name]=count;}return result;});for(const count of Object.values(pixels))expect(count).toBeGreaterThan(0);});

test('Hollow Purple uses the selected color, palm anchor, size and intensity without the landmark overlay',async({page})=>{
 await page.goto('/');
 const result=await page.evaluate(async()=>{
  const {render}=await import('/src/motionRender.ts');const canvas=document.createElement('canvas');canvas.width=400;canvas.height=300;const ctx=canvas.getContext('2d')!;
  const hand=Array.from({length:21},()=>({x:.25,y:.5,z:0,visibility:1}));hand[0].y=.55;hand[9].y=.45;hand[5].x=.23;hand[17].x=.27;
  const settings={size:1,intensity:1,speed:1,color:'#ff0000',activation:'manual' as const};
  const sample=(overrides:Partial<typeof settings>)=>{render(ctx,[hand],[],'purple',1000,false,{...settings,...overrides},1);const data=ctx.getImageData(0,0,400,300).data;let red=0,green=0,alpha=0,count=0,xsum=0;for(let y=0;y<300;y++)for(let x=0;x<400;x++){const i=(y*400+x)*4;red+=data[i]*data[i+3];green+=data[i+1]*data[i+3];alpha+=data[i+3];if(data[i+3]){count++;xsum+=x;}}return {red,green,alpha,count,center:xsum/count};};
  return {red:sample({}),green:sample({color:'#00ff00'}),small:sample({size:.5}),dim:sample({intensity:.2})};
 });
 expect(result.red.red).toBeGreaterThan(result.red.green*1.5);expect(result.green.green).toBeGreaterThan(result.green.red*1.5);
 expect(result.red.center).toBeGreaterThan(65);expect(result.red.center).toBeLessThan(135);
 expect(result.red.count).toBeGreaterThan(result.small.count);expect(result.red.alpha).toBeGreaterThan(result.dim.alpha);
});

test('camera and overlay stay aligned through mirror, resize, mobile and fullscreen',async({page})=>{
 test.setTimeout(180000);page.setDefaultTimeout(10000);await page.addInitScript(()=>{navigator.mediaDevices.getUserMedia=async()=>{const canvas=document.createElement('canvas');canvas.width=640;canvas.height=480;const ctx=canvas.getContext('2d')!;let n=0;const timer=setInterval(()=>{ctx.fillStyle=n++%2?'#203040':'#304050';ctx.fillRect(0,0,640,480);},100);const media=canvas.captureStream(10),track=media.getVideoTracks()[0],stop=track.stop.bind(track);track.stop=()=>{clearInterval(timer);stop();};return media;};});await page.goto('/');await page.getByRole('button',{name:'AR Studio',exact:true}).click();await page.getByRole('button',{name:'Start tracking'}).click();
 await expect(page.getByText('Tracking locally.',{exact:false})).toBeVisible({timeout:120000});console.log('Camera models ready');
 await expect.poll(async()=>Number(await page.locator('[data-processed-frames]').getAttribute('data-processed-frames')),{timeout:90000}).toBeGreaterThan(0);
 const check=async(mirrored:boolean)=>{const data=await page.locator('.motion-media').evaluate(el=>{const video=el.querySelector('video')!,canvas=el.querySelector<HTMLCanvasElement>('.motion-overlay')!,v=video.getBoundingClientRect(),c=canvas.getBoundingClientRect();return {v:{x:v.x,y:v.y,width:v.width,height:v.height},c:{x:c.x,y:c.y,width:c.width,height:c.height},source:[video.videoWidth,video.videoHeight],canvas:[canvas.width,canvas.height],scaleX:new DOMMatrixReadOnly(getComputedStyle(el).transform).a};});
  for(const key of ['x','y','width','height'] as const)expect(Math.abs(data.v[key]-data.c[key])).toBeLessThan(.6);
  expect(data.canvas).toEqual(data.source);expect(data.v.width/data.v.height).toBeCloseTo(data.source[0]/data.source[1],2);
  expect(data.scaleX).toBe(mirrored?-1:1);
 };
 await check(true);await page.getByLabel('Mirror camera').uncheck();await check(false);console.log('Mirror checks passed');
 await page.locator('.motion-input').evaluate(async el=>{const source=document.createElement('canvas');source.width=320;source.height=240;source.getContext('2d')!.fillRect(0,0,320,240);const replacement=source.captureStream(10);(window as unknown as {testCamera:MediaStream}).testCamera=replacement;const video=el as HTMLVideoElement;video.srcObject=replacement;await video.play();});
 await expect.poll(()=>page.locator('.motion-input').evaluate(el=>(el as HTMLVideoElement).videoWidth)).toBe(320);await expect.poll(()=>page.locator('.motion-overlay').evaluate(el=>(el as HTMLCanvasElement).width)).toBe(320);await check(false);
 await page.setViewportSize({width:390,height:844});await expect.poll(async()=>page.locator('.motion-media').evaluate(e=>e.getBoundingClientRect().width)).toBeLessThan(390);await check(false);
 await page.getByLabel('Mirror camera').check();await check(true);console.log('Mobile checks passed');
 await page.getByLabel('Frame-synchronized preview').check();await expect(page.locator('.motion-frame')).toBeVisible();await expect.poll(()=>page.locator('.motion-frame').evaluate(el=>(el as HTMLCanvasElement).width),{timeout:30000}).toBe(320);await page.getByLabel('Frame-synchronized preview').uncheck();
 await page.setViewportSize({width:1280,height:720});await page.getByRole('button',{name:'Fullscreen'}).click();await expect.poll(()=>page.evaluate(()=>!!document.fullscreenElement)).toBe(true);await check(true);console.log('Fullscreen checks passed');
 await page.evaluate(()=>document.exitFullscreen());await page.evaluate(()=>(window as unknown as {testCamera:MediaStream}).testCamera.getTracks().forEach(track=>track.stop()));await page.getByRole('button',{name:'Stop camera'}).click();await expect(page.getByText('Camera is off.')).toBeVisible();
});

test('all effects respond to color, intensity, size and animation time',async({page})=>{
 await page.goto('/');const results=await page.evaluate(async()=>{
  const {render}=await import('/src/motionRender.ts');const canvas=document.createElement('canvas');canvas.width=480;canvas.height=360;const ctx=canvas.getContext('2d')!;
  const hand=Array.from({length:21},()=>({x:.5,y:.5,z:0,visibility:1}));hand[0].y=.6;hand[9].y=.4;hand[5].x=.44;hand[17].x=.56;
  const pose=Array.from({length:33},()=>({x:.5,y:.5,z:0,visibility:1}));pose[11].x=.4;pose[12].x=.6;pose[11].y=.3;pose[12].y=.3;pose[23].y=.65;pose[24].y=.65;
  const settings={size:1,intensity:1,speed:1,color:'#ff0000',activation:'manual' as const};
  const measure=(name:Parameters<typeof render>[3],opts:Partial<typeof settings>,time:number)=>{render(ctx,[hand],pose,name,time,false,{...settings,...opts},1);const pixels=ctx.getImageData(0,0,480,360).data;let red=0,green=0,alpha=0,count=0,checksum=0;for(let i=0;i<pixels.length;i+=4){red+=pixels[i]*pixels[i+3];green+=pixels[i+1]*pixels[i+3];alpha+=pixels[i+3];if(pixels[i+3])count++;checksum=(checksum+pixels[i+3]*(i+1))%1000000007;}return{red,green,alpha,count,checksum};};
  return Object.fromEntries((['rasengan','purple','chidori','kamehameha','aura','hud','web','shield'] as const).map(name=>[name,{base:measure(name,{},800),green:measure(name,{color:'#00ff00'},800),dim:measure(name,{intensity:.2},800),small:measure(name,{size:.5},800),later:measure(name,{},1600)}]));
 });
 for(const [name,r] of Object.entries(results)){expect(r.base.red,`${name} red`).toBeGreaterThan(r.base.green);expect(r.green.green,`${name} green`).toBeGreaterThan(r.green.red);expect(r.base.alpha,`${name} intensity`).toBeGreaterThan(r.dim.alpha);expect(r.base.count,`${name} size`).toBeGreaterThan(r.small.count);expect(r.base.checksum,`${name} animation`).not.toBe(r.later.checksum);}
});

test('source-sized overlay mapping remains aligned at high device pixel ratio and different resolutions',async({browser})=>{
 const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2});const page=await context.newPage();
 try{await page.goto('/');const results=await page.evaluate(async()=>{const {containSize,landmarkPoint}=await import('/src/motionGeometry.ts');const list=[];
  for(const [width,height] of [[640,480],[1920,1080],[720,1280]])for(const mirror of [false,true]){
   const stage=document.createElement('div'),surface=document.createElement('div'),video=document.createElement('video'),overlay=document.createElement('canvas');stage.style.cssText='width:320px;height:280px;position:relative';const size=containSize(width,height,320,280);surface.style.cssText=`position:relative;width:${size.width}px;height:${size.height}px;transform:${mirror?'scaleX(-1)':'none'}`;video.style.cssText='display:block;width:100%;height:100%';overlay.width=width;overlay.height=height;overlay.style.cssText='position:absolute;inset:0;width:100%;height:100%';surface.append(video,overlay);stage.append(surface);document.body.append(stage);
   const v=video.getBoundingClientRect(),c=overlay.getBoundingClientRect(),p=landmarkPoint({x:.2,y:.7},width,height,mirror);list.push({dx:Math.abs(v.x-c.x),dy:Math.abs(v.y-c.y),dw:Math.abs(v.width-c.width),dh:Math.abs(v.height-c.height),x:p.x/width,y:p.y/height,dpr:devicePixelRatio});stage.remove();
  }return list;});for(const r of results){expect(r.dpr).toBe(2);expect(Math.max(r.dx,r.dy,r.dw,r.dh)).toBeLessThan(.1);expect([.2,.8].some(x=>Math.abs(x-r.x)<.001)).toBe(true);expect(r.y).toBeCloseTo(.7);}}
 finally{await context.close();}
});

test('worker inference stays single-flight, switches models, and releases camera resources',async({page})=>{
 test.setTimeout(180000);
 await page.addInitScript(()=>{
  const state={active:0,pending:0,maxPending:0,requests:0,track:null as MediaStreamTrack|null};(window as unknown as {arProbe:typeof state}).arProbe=state;
  const OriginalWorker=window.Worker;
  window.Worker=class extends OriginalWorker{
   constructor(...args:ConstructorParameters<typeof Worker>){super(...args);state.active++;this.addEventListener('message',event=>{if(event.data.type==='result'||event.data.type==='error')state.pending=Math.max(0,state.pending-1);});}
   postMessage(message:unknown,transfer?:Transferable[]){if((message as {type?:string}).type==='frame'){state.requests++;state.pending++;state.maxPending=Math.max(state.maxPending,state.pending);}super.postMessage(message,transfer??[]);}
   terminate(){state.active--;super.terminate();}
  };
  navigator.mediaDevices.getUserMedia=async()=>{const canvas=document.createElement('canvas');canvas.width=320;canvas.height=240;const ctx=canvas.getContext('2d')!;let tick=0;const timer=setInterval(()=>{ctx.fillStyle=tick++%2?'#203040':'#304050';ctx.fillRect(0,0,320,240);},100);const media=canvas.captureStream(10);state.track=media.getVideoTracks()[0];const stop=state.track.stop.bind(state.track);state.track.stop=()=>{clearInterval(timer);stop();};return media;};
 });
 await page.goto('/');await page.getByRole('button',{name:'AR Studio',exact:true}).click();await page.getByLabel('Effect',{exact:true}).selectOption('purple');await page.getByRole('button',{name:'Start tracking'}).click();await expect(page.getByText('Tracking locally.',{exact:false})).toBeVisible({timeout:120000});
 const metrics=page.locator('[data-processed-frames]');await expect.poll(async()=>Number(await metrics.getAttribute('data-processed-frames')),{timeout:90000}).toBeGreaterThan(3);await expect(metrics).toHaveAttribute('data-models','hand');
 await page.waitForTimeout(15000);const first=await page.evaluate(()=>{const s=(window as unknown as {arProbe:{maxPending:number;requests:number}}).arProbe;return {max:s.maxPending,requests:s.requests};});expect(first.max).toBe(1);expect(first.requests).toBeGreaterThan(4);
 await page.getByLabel('Effect',{exact:true}).selectOption('aura');await expect(metrics).toHaveAttribute('data-models','pose',{timeout:90000});
 await page.getByRole('button',{name:'Stop camera'}).click();const closed=await page.evaluate(()=>{const s=(window as unknown as {arProbe:{active:number;track:MediaStreamTrack}}).arProbe;return {workers:s.active,track:s.track.readyState};});expect(closed).toEqual({workers:0,track:'ended'});
});
