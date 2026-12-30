import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {fileURLToPath} from 'node:url';
import {launchChromium, openPage} from './browser-harness.mts';
const root=new URL('../build/site/',import.meta.url);
const flags=['--use-angle=swiftshader','--enable-unsafe-swiftshader'];
let browser;
try{browser=await chromium.launch({channel:process.env.MASHHAD_BROWSER||'chrome',args:flags});}
catch{try{browser=await chromium.launch({args:flags});}catch{browser=await launchChromium(chromium);}}
let webgl=0,fallback=0;
try{
 for(const width of [320,390,768,1440])for(const lang of ['ar','en']){
  const {page,errors}=await openPage(browser,{viewport:{width,height:900},hasTouch:width<=390});
  page.setDefaultTimeout(12000);page.on('requestfailed',r=>errors.push(r.url()));
  const params=lang==='en'?'?lang=en':'';
  const seek=page.locator('[data-action=seek]'),panel=page.locator('[data-guided-panel]'),cont=panel.locator('[data-guided-action=continue]');
  const go=async(name:string)=>{await page.goto(new URL(name+'/index.html'+params,root).href);assert.equal(await page.locator('html').getAttribute('lang'),lang);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);};
  const capture=async(name:string)=>{if(width===390||width===1440)await page.screenshot({path:fileURLToPath(new URL('../build/lab-'+name+'-'+lang+'-'+width+'.png',import.meta.url)),fullPage:true});};
  const answer=async(i:number)=>{await panel.locator('input[type=radio]').nth(i).check();await panel.locator('[data-guided-action=submit]').click();await cont.click();};
  await go('history-1962');
  await seek.fill('2');assert.equal(await panel.getAttribute('data-kind'),'interaction');assert.ok(await cont.isDisabled());
  await page.locator('[data-event="3"].evidence-card').click();assert.equal(await page.locator('.sequence-chip').count(),0);
  for(const i of [1,2,3])await page.locator('[data-event="'+i+'"].evidence-card').click();
  assert.equal(await page.locator('.sequence-chip').count(),3);assert.ok(await cont.isEnabled());await capture('history-1962');
  await cont.click();await seek.fill('6');await answer(1);await seek.fill('9');await cont.click();
  await page.locator('[data-action=reset]').click();assert.equal(await seek.inputValue(),'0');assert.equal(await page.locator('.sequence-chip').count(),0);
  assert.deepEqual(errors,[],'history '+lang+' '+width);
  await go('french-story');
  await seek.fill('2');assert.ok(await cont.isDisabled());await page.locator('button[data-choice="1"]').click();assert.ok(await cont.isDisabled());await page.locator('button[data-choice="0"]').click();assert.ok(await cont.isEnabled());assert.match(await page.locator('#sentence').textContent()??'',/lisait/);
  await cont.click();await seek.fill('5');await page.locator('button[data-choice="0"]').click();assert.ok(await cont.isDisabled());await page.locator('button[data-choice="1"]').click();assert.match(await page.locator('#sentence').textContent()??'',/Lina lisait un roman quand la lumière s'est éteinte\./);await capture('french-story');
  await cont.click();await seek.fill('8');await answer(0);await page.locator('[data-action=reset]').click();assert.match(await page.locator('#sentence').textContent()??'',/_______/);
  assert.deepEqual(errors,[],'French '+lang+' '+width);
  await go('rain-shadow');
  const renderer=page.locator('#terrainScene');const kind=await renderer.getAttribute('data-renderer');
  assert.ok(kind==='webgl'||kind==='fallback');
  if(kind==='webgl'){webgl++;assert.equal(await renderer.locator('canvas').count(),1);assert.ok(await renderer.locator('canvas').isVisible());assert.ok(await renderer.locator('canvas').evaluate(c=>!!(c as HTMLCanvasElement).getContext('webgl2')));}
  else{fallback++;assert.ok(await page.locator('#terrainFallback').isVisible());}
  assert.equal(await page.locator('#westReadout').getAttribute('data-wet'),'true');await seek.fill('2');await answer(0);
  await seek.fill('5');assert.ok(await cont.isDisabled());await page.locator('#windWest').click();assert.equal(await page.locator('#eastReadout').getAttribute('data-wet'),'true');assert.ok(await cont.isEnabled());await capture('rain-shadow');
  if(kind==='webgl'){const old=await renderer.locator('canvas').screenshot();await page.locator('#viewSide').click();assert.equal(await page.locator('#viewSide').getAttribute('aria-pressed'),'true');await page.locator('#viewRotate').click();assert.equal(await page.locator('#viewOblique').getAttribute('aria-pressed'),'true');const current=await renderer.locator('canvas').screenshot();assert.ok(!old.equals(current),'camera view must change');}
  await cont.click();await seek.fill('8');await answer(1);await page.locator('[data-action=reset]').click();assert.equal(await page.locator('#westReadout').getAttribute('data-wet'),'true');
  await page.evaluate(()=> (window as unknown as {rainPlayer:{destroy():void}}).rainPlayer.destroy());assert.equal(await renderer.locator('canvas').count(),0);assert.deepEqual(errors,[],'geography '+lang+' '+width);await page.close();
 }
 for(const name of ['history-1962','french-story','rain-shadow']){
  const {page,errors}=await openPage(browser,{viewport:{width:390,height:844}});page.on('requestfailed',r=>errors.push(r.url()));
  await page.goto(new URL('../examples/'+name+'.html',import.meta.url).href);assert.equal(await page.evaluate(()=>typeof window.Mashhad?.mount),'function');assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),390);assert.deepEqual(errors,[],name);await page.close();
 }
 const {page:motionPage,errors:motionErrors}=await openPage(browser,{viewport:{width:390,height:844},reducedMotion:'no-preference'});
 await motionPage.goto(new URL('rain-shadow/index.html?lang=en',root).href);const motionCanvas=motionPage.locator('#terrainScene canvas');
 if(await motionCanvas.count()){const old=await motionCanvas.screenshot();await motionPage.locator('[data-action=play]').click();await motionPage.waitForFunction(()=>Number((document.querySelector('[data-action=seek]') as HTMLInputElement).value)>.15);await motionPage.locator('[data-action=play]').click();assert.ok(!old.equals(await motionCanvas.screenshot()),'air particles move during smooth playback');}
 assert.deepEqual(motionErrors,[]);await motionPage.close();
 console.log('Humanities: 4 widths × 2 languages each, native interactions, offline originals. WebGL='+webgl+' fallback='+fallback+'.');
 if(process.env.MASHHAD_REQUIRE_WEBGL==='1')assert.equal(webgl,8,'WebGL is required for this verification run');
}finally{await browser.close();}
const noGL=await chromium.launch({channel:process.env.MASHHAD_BROWSER||'chrome',args:['--disable-webgl','--disable-webgl2']}).catch(()=>chromium.launch({args:['--disable-webgl','--disable-webgl2']}));
try{const {page,errors}=await openPage(noGL,{viewport:{width:390,height:844}});await page.goto(new URL('rain-shadow/index.html?lang=en',root).href);assert.equal(await page.locator('#terrainScene').getAttribute('data-renderer'),'fallback');assert.ok(await page.locator('#terrainFallback').isVisible());await page.locator('#windWest').click();assert.equal(await page.locator('#eastReadout').getAttribute('data-wet'),'true');assert.ok(await page.locator('#viewRotate').isDisabled());assert.deepEqual(errors,[]);console.log('Explicit no-WebGL fallback verified.');}finally{await noGL.close();}
