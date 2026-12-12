const A=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const server=require('../scripts/serve.cjs');
const fs=require('node:fs');
const path=require('node:path');
(async()=>{
 let browser;
 try{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const url='http://127.0.0.1:'+server.address().port;
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
  const snap=process.env.SCREENSHOTS_DIR;
  if(snap)fs.mkdirSync(snap,{recursive:true});
  for(const width of [390,820]){
   const ctx=await browser.newContext({viewport:{width,height:980}});const p=await ctx.newPage();const errors=[];
   p.on('pageerror',e=>errors.push(e.message));await p.addInitScript(()=>{Math.random=()=>.99;});
   await p.goto(url);A.equal(await p.locator('[data-game]').count(),3);
   await p.waitForFunction(()=>navigator.serviceWorker.controller!==null);
   await p.locator('[data-game=xiangqi]').click();await p.locator('[data-mode=local]').click();await p.locator('[data-level=normal]').click();await p.locator('[data-action=start]').click();
   A.equal(await p.locator('.piece.red').count(),16);A.equal(await p.locator('.piece:not(.red)').count(),16);
   if(snap&&width===820)await p.locator('.play').screenshot({path:path.join(snap,'xiangqi.png')});
   await p.locator('[data-x="58"]').click();await p.locator('[data-x="49"]').click();
   await ctx.setOffline(true);await p.reload();
   await p.locator('[data-action=resume]').click();A.equal(await p.locator('[data-x="49"] .piece').count(),1);
   A.match(await p.locator('.turn').innerText(),/黑方/);
   await p.locator('main [data-action=home]').click();
   await p.locator('[data-game=flight]').click();await p.locator('[data-mode=local]').click();await p.locator('[data-level=hard]').click();await p.locator('[data-action=start]').click();
   A.equal(await p.locator('.hangar').count(),4);A.equal(await p.locator('.flight-plane').count(),16);A.equal(await p.locator('.shortcut').count(),4);
   if(snap&&width===390)await p.locator('.play').screenshot({path:path.join(snap,'flight.png')});
   await p.locator('[data-action=roll]').click();await p.locator('.plane-pick [data-plane="2,0"]').click();
   A.equal(await p.locator('.flight-plane[data-plane="2,0"]').getAttribute('data-position'),'-1');
   await p.locator('[data-action=rules]').click();A.equal(await p.locator('.rules li').count(),4);
   await p.locator('main [data-action=home]').click();
   if(snap&&width===390)await p.locator('body').screenshot({path:path.join(snap,'home.png')});
   await p.locator('[data-game=gomoku]').click();await p.locator('[data-action=start]').click();A.equal(await p.locator('[data-g]').count(),225);await p.locator('[data-g="112"]').click();
   await p.locator('.stone.theirs').waitFor();A.equal(await p.locator('.stone.mine').count(),1);
   A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   A.deepEqual(errors,[]);console.log('PASS '+width+'px: installed service worker, Xiangqi reload + resume offline, four-player flight, Gomoku AI');await ctx.close();
  }
 }finally{if(browser)await browser.close();if(server.listening)await new Promise(resolve=>server.close(resolve));}
})().catch(e=>{console.error(e);process.exitCode=1});
