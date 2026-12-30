import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { launchChromium, openPage } from './browser-harness.mts';
const root = new URL('../build/site/', import.meta.url);
const browser=await launchChromium(chromium);
try {
 for(const width of [320,390,768,1440]){
  for(const lang of ['ar','en']){
   const {page,errors}=await openPage(browser,{viewport:{width,height:900},hasTouch:width<=390}); page.setDefaultTimeout(7000);
   page.on('requestfailed',r=>errors.push(r.url()));
   for(const url of [new URL(lang==='en'?'taylor-lab-en/index.html':'taylor-lab/index.html',root),new URL('oscillations/index.html'+(lang==='en'?'?lang=en':''),root)]){
    await page.goto(url.href);
    await page.locator('svg').first().waitFor();
    assert.equal(await page.locator('html').getAttribute('lang'),lang);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width, url.href);
    if(url.pathname.includes('taylor-lab')){
     const mobile=width<=980;
     const input=page.locator(mobile?'#mn':'#degree');
     await input.fill('13');
     const error=Number(await page.locator(mobile?'#me':'#error').textContent());
     assert.ok(error<3e-8&&error>2e-8, 'Taylor high-order error');
     await page.locator(mobile?'#resetM':'[data-action="reset"]').click();
     assert.equal(Number(await input.inputValue()),1);
     const anchor=page.locator(mobile?'#ma':'#center');
     await anchor.focus();await anchor.press('ArrowRight');
     assert.equal(Math.abs(Number(await anchor.inputValue())),.01);
     assert.equal(Number(await page.locator(mobile?'#mav':'#center-v').textContent()),Number(await anchor.inputValue()));
     await anchor.fill('0');
     if(width===390||width===1440)await page.screenshot({path:fileURLToPath(new URL('../build/lab-taylor-'+lang+'-'+width+'.png',import.meta.url)),fullPage:true});
    }else{
     const seek=page.locator('[data-action="seek"]');
     assert.equal(await seek.inputValue(),'0');
     await page.locator('[data-z="0"]').click();
     await seek.fill('1');
     assert.match(await page.locator('#position-text').textContent()??'',/x = -0\.198 m/);
     assert.equal(await page.locator('#lost').textContent(),'0.000 J');
     await page.locator('[data-z="1"]').click();
     assert.match(await page.locator('#position-text').textContent()??'',/x = 0\.040 m/);
     assert.ok(Number((await page.locator('#lost').textContent())?.split(' ')[0])>0);
     await page.locator('#massRange').fill('2');
     assert.equal(await page.locator('#period').textContent(),'2.96 s');
     await page.locator('[data-action="reset"]').click();
     assert.equal(await seek.inputValue(),'0');
     assert.equal(await page.locator('#massRange').inputValue(),'1');
     await page.locator('[data-action="play"]').click();
     await page.waitForFunction(()=>Number((document.querySelector('[data-action="seek"]') as HTMLInputElement).value)>.15);
     await page.locator('[data-action="play"]').click();
     await page.locator('[data-action="reset"]').click();
     if(width===390||width===1440)await page.screenshot({path:fileURLToPath(new URL('../build/lab-oscillations-'+lang+'-'+width+'.png',import.meta.url)),fullPage:true});
     await page.locator('#guided').click();
     if(width<=780){assert.equal(await page.locator('#phoneReadouts .energy').count(),1);assert.equal(await page.locator('#phoneReadouts .presets').count(),1);}
     await page.locator('[data-z="0"]').click();
     await seek.fill('1.5');
     assert.equal(await page.locator('#lost').textContent(),'0.000 J');
     const panel=page.locator('[data-guided-panel]');
     await panel.waitFor();
     assert.equal(await panel.getAttribute('data-kind'),'response');
     await panel.locator('input[type=radio]').nth(1).check();
     await panel.locator('[data-guided-action=submit]').click();
     assert.ok(await panel.locator('[data-guided-action=continue]').isEnabled());
     await panel.locator('[data-guided-action=continue]').click();
     await seek.fill('4');
     await panel.waitFor();
     assert.equal(await panel.getAttribute('data-kind'),'interaction');
     assert.ok(await panel.locator('[data-guided-action=continue]').isDisabled());
     await page.locator('[data-z="1"]').click();
     assert.ok(await panel.locator('[data-guided-action=continue]').isEnabled());
     await panel.locator('[data-guided-action=continue]').click();
     await seek.fill('8');
     await panel.waitFor();
     assert.equal(await panel.getAttribute('data-kind'),'pause');
     await panel.locator('[data-guided-action=continue]').click();
     await page.locator('#free').click();
     assert.equal(await page.locator('[data-guided-panel]').count(),0);
    }
    assert.deepEqual(errors,[],url.href);
   }
   await page.close();
  }
 }
 for(const name of ['taylor-lab','taylor-lab-en','oscillations']){
  const {page,errors}=await openPage(browser,{viewport:{width:390,height:844}});
  page.on('requestfailed',r=>errors.push(r.url()));
  await page.goto(new URL('../examples/'+name+'.html',import.meta.url).href);
  assert.equal(await page.evaluate(()=>typeof window.Mashhad?.mount),'function');
  assert.deepEqual(errors,[],name);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),390);
  await page.close();
 }
 console.log('Taylor and oscillator verified across four viewports and two languages, including guided checkpoints and offline source files.');
}finally{await browser.close();}
