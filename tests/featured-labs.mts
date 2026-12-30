import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright-core';
import {launchChromium,openPage} from './browser-harness.mts';
const browser=await launchChromium(chromium);
const root=new URL('../build/site/',import.meta.url);
try {
 for(const width of [320,390,768,1440]){
  for(const lang of ['ar','en']){
   const {page,errors}=await openPage(browser,{viewport:{width,height:900},hasTouch:width<=390});
   page.setDefaultTimeout(8000);page.on('requestfailed',r=>errors.push(r.url()));
   await page.goto(new URL('rc-circuit/index.html'+(lang==='en'?'?lang=en':''),root).href);
   const seek=page.locator('[data-action=seek]'),panel=page.locator('[data-guided-panel]');
   assert.equal(await page.locator('html').getAttribute('lang'),lang);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
   assert.equal(await page.locator('#voltage').textContent(),'0.00 V');
   assert.equal(await page.locator('#tau').textContent(),'2.00 s');
   if(width===390){await page.locator('[data-action=play]').click();await page.waitForFunction(()=>Number((document.querySelector('[data-action=seek]') as HTMLInputElement).value)>.1);await page.locator('[data-action=play]').click();}
   await seek.fill('2');
   assert.equal(await page.locator('#voltage').textContent(),'3.79 V');
   assert.equal(await page.locator('#current').textContent(),'+0.110 mA');
   await seek.fill('7.99');
   const before=Number((await page.locator('#voltage').textContent())?.split(' ')[0]);
   const positive=Number((await page.locator('#current').textContent())?.split(' ')[0]);
   await seek.fill('8');
   assert.equal(Number((await page.locator('#voltage').textContent())?.split(' ')[0]),before);
   assert.ok(positive>0&&Number((await page.locator('#current').textContent())?.split(' ')[0])<0);
   await seek.fill('10');
   assert.equal(await page.locator('#voltage').textContent(),'2.17 V');
   await page.locator('#resistance').fill('30');
   assert.equal(await page.locator('#tau').textContent(),'3.00 s');
   if([390,1440].includes(width))await page.screenshot({path:fileURLToPath(new URL('../build/lab-rc-'+lang+'-'+width+'.png',import.meta.url)),fullPage:true});
   await page.locator('[data-action=reset]').click();assert.equal(await seek.inputValue(),'0');
   assert.equal(await page.locator('#tau').textContent(),'2.00 s');
   await page.locator('#guided').click();await seek.fill('1');
   assert.equal(await panel.getAttribute('data-kind'),'response');
   await panel.locator('input[type=radio]').nth(1).check();await panel.locator('[data-guided-action=submit]').click();
   await panel.locator('[data-guided-action=continue]').click();await seek.fill('6');
   assert.equal(await panel.getAttribute('data-kind'),'interaction');assert.ok(await panel.locator('[data-guided-action=continue]').isDisabled());
   await page.locator('#resistance').fill('30');
   assert.ok(await panel.locator('[data-guided-action=continue]').isEnabled());
   await panel.locator('[data-guided-action=continue]').click();await seek.fill('8');
   await panel.locator('input[type=radio]').nth(0).check();await panel.locator('[data-guided-action=submit]').click();
   await panel.locator('[data-guided-action=continue]').click();await seek.fill('14');assert.equal(await panel.getAttribute('data-kind'),'pause');
   await panel.locator('[data-guided-action=continue]').click();
   assert.deepEqual(errors,[],'RC '+width+' '+lang);
   await page.goto(new URL('monty-hall/index.html'+(lang==='en'?'?lang=en':''),root).href);
   assert.equal(await page.locator('html').getAttribute('lang'),lang);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
   assert.ok(await page.locator('#choices').isHidden());
   if(width===390){await page.locator('#startRound').click();await panel.waitFor({state:'visible'});}
   else await seek.fill('1');
   assert.equal(await panel.getAttribute('data-kind'),'interaction');
   await page.locator('[data-door="1"]').click();assert.ok(await panel.locator('[data-guided-action=continue]').isEnabled());
   await panel.locator('[data-guided-action=continue]').click();await seek.fill('4');
   assert.equal(await panel.getAttribute('data-kind'),'interaction');
   const revealed=page.locator('[data-door][data-open=true]');
   assert.equal(await revealed.count(),1);assert.notEqual(await revealed.getAttribute('data-door'),'1');
   assert.match((await revealed.locator('.role').textContent())??'',lang==='en'?/Goat/:/ماعز/);
   if([390,1440].includes(width))await page.screenshot({path:fileURLToPath(new URL('../build/lab-monty-decision-'+lang+'-'+width+'.png',import.meta.url)),fullPage:true});
   await page.locator('#change').click();assert.ok(await panel.locator('[data-guided-action=continue]').isEnabled());await panel.locator('[data-guided-action=continue]').click();
   await seek.fill('7');assert.equal(await panel.getAttribute('data-kind'),'response');
   assert.equal(await page.locator('[data-door][data-open=true]').count(),3);
   await panel.locator('input[type=radio]').nth(2).check();await panel.locator('[data-guided-action=submit]').click();await panel.locator('[data-guided-action=continue]').click();
   await seek.fill('8.5');assert.equal(await panel.getAttribute('data-kind'),'pause');await panel.locator('[data-guided-action=continue]').click();
   await page.locator('#run1000').click();
   const tally=page.locator('#batchStatus');const first=Number(await tally.getAttribute('data-stay')),second=Number(await tally.getAttribute('data-switch'));
   assert.equal(first+second,1000);assert.ok(second>600&&second<735);
   if([390,1440].includes(width))await page.screenshot({path:fileURLToPath(new URL('../build/lab-monty-outcome-'+lang+'-'+width+'.png',import.meta.url)),fullPage:true});
   await page.locator('#resetBatch').click();await page.locator('#run1000').click();assert.equal(Number(await tally.getAttribute('data-stay')),first);
   await page.locator('#run100').click();assert.equal(await tally.getAttribute('data-total'),'1100');assert.equal(Number(await tally.getAttribute('data-stay'))+Number(await tally.getAttribute('data-switch')),1100);
   await page.locator('#nextRound').click();assert.equal(await seek.inputValue(),'0');assert.equal(await page.locator('[data-door][data-open=true]').count(),0);
   await seek.fill('1');await page.locator('[data-door="0"]').click();await panel.locator('[data-guided-action=continue]').click();await seek.fill('4');await page.locator('#stay').click();await panel.locator('[data-guided-action=continue]').click();await seek.fill('7');assert.equal(await page.locator('[data-door][data-open=true]').count(),3);
   assert.deepEqual(errors,[],'Monty Hall '+width+' '+lang);await page.close();
  }
 }
 for(const name of ['rc-circuit','monty-hall']){
  const {page,errors}=await openPage(browser,{viewport:{width:390,height:844}});
  page.on('requestfailed',r=>errors.push(r.url()));
  await page.goto(new URL('../examples/'+name+'.html',import.meta.url).href);
  assert.equal(await page.evaluate(()=>typeof window.Mashhad?.mount),'function');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),390);
  assert.deepEqual(errors,[],name);await page.close();
 }
 console.log('RC and Monty Hall verified at four widths, two languages, guided checkpoints, offline originals and deterministic paired trials.');
}finally{await browser.close();}
