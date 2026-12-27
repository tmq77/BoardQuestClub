const test = require('node:test');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

async function rink(t, { size=5, solo=false, reducedMotion='no-preference' }={}) {
  const browser = await chromium.launch({ channel:'chrome' });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport:{width:844,height:390},hasTouch:true,reducedMotion });
  page.setDefaultTimeout(4800);
  await page.goto(pathToFileURL(require.resolve('../index.html')).href);
  await page.tap('[data-game=ice]');
  if (!solo) await page.tap('[data-mode=local]');
  await page.tap(`[data-rink="${size}"]`);
  await page.tap('[data-action=start]');
  return page;
}

async function checkLanding(page,side,to) {
  await page.waitForSelector('.board.ice:not(.skating)');
  const {dx,dy,count} = await page.evaluate(({side,to})=>{
    const rink = document.querySelector('.board.ice');
    const at = rink.querySelector(`[data-at="${to}"]`).getBoundingClientRect();
    const pawn = rink.querySelector('.skater.'+side).closest('.racer').getBoundingClientRect();
    return { dx:pawn.left-at.left,dy:pawn.top-at.top,count:rink.querySelectorAll('.skater').length };
  },{side,to});
  assert.equal(count,2);
  assert.ok(Math.abs(dx)<1 && Math.abs(dy)<1,`${side} 落在 ${to} 偏差 ${dx},${dy}`);
}

test('滑行慢于预定时间时，保持移动中的企鹅，真正落地后才交棒', async t=>{
  const page = await rink(t);
  await page.evaluate(()=>{
    document.querySelector('[data-at="17"]').click();
    const motion = document.querySelector('.board.ice').getAnimations({subtree:true})
      .find(a=>a.animationName==='ice-run');
    motion.pause();
    motion.currentTime = motion.effect.getTiming().duration*.37;
    window.step = motion;
  });
  // 模拟 WebView 合成帧延迟。原先的 470 + 100 毫秒定时器此时已经到期。
  await page.waitForTimeout(680);
  assert.equal(await page.locator('.board.ice.skating[aria-busy=true]').count(),1);
  assert.equal(await page.locator('.floe:enabled').count(),0);
  await page.evaluate(()=>window.step.play());
  await checkLanding(page,'orange',17);
  assert.equal(await page.getAttribute('.match','data-turn'),'blue');
});

test('换手、预放冰块和转向借力跳都不会重建两只企鹅或重播眨眼', async t=>{
  const page = await rink(t);
  const actors = await page.evaluateHandle(()=>[...document.querySelectorAll('.match.ice .penguin-eyes')]
    .map(eyes=>eyes.getAnimations()[0]));
  for (const [side,to] of [['orange',17],['blue',7],['orange',12],['blue',13]]) {
    if (to===13) {
      await page.tap('[data-action=frost]');
      await page.tap('[data-at="17"]');
    }
    await page.tap(`[data-at="${to}"]`);
    await checkLanding(page,side,to);
    assert.ok(await actors.evaluate(list=>list.length===4 && list.every(a=>
      a.effect.target.isConnected && a.effect.target.getAnimations().includes(a))));
  }
});

test('大冰场电脑放冰后滑行，转为竖屏仍能落准并交还操作', async t=>{
  const page = await rink(t,{size:7,solo:true});
  await page.evaluate(()=>{ Games.ice.pick = ()=>[10,30]; });
  await page.tap('[data-at="38"]');
  await page.waitForSelector('[data-at="30"].icing');
  await page.waitForFunction(()=>{
    const racer = document.querySelector('.board.ice .moving');
    const motion = racer?.getAnimations().find(a=>a.animationName==='ice-run');
    if (!motion) return false;
    motion.pause();
    motion.currentTime = motion.effect.getTiming().duration*.45;
    return true;
  });
  await page.setViewportSize({width:390,height:844});
  const progress = await page.evaluate(()=>{
    const racer = document.querySelector('.board.ice .moving');
    const from = document.querySelector('[data-at="3"]').getBoundingClientRect();
    const y = racer.getBoundingClientRect().top;
    racer.getAnimations().find(a=>a.animationName==='ice-run').play();
    return (y-from.top)/from.height;
  });
  assert.ok(progress>0 && progress<1);
  await checkLanding(page,'blue',10);
  assert.equal(await page.getAttribute('.match','data-turn'),'orange');
  assert.equal(await page.textContent('.rink-team.blue b'),'2');
  assert.ok(await page.isEnabled('[data-action=frost]'));
});

test('滑行途中打开规则或重开不会被上一步的动画回调打断', async t=>{
  const page = await rink(t);
  for (const [to,action,confirm,side,end] of [
    [17,'rules','dismiss','orange',17],
    [7,'reset','replay','blue',2],
  ]) {
    await page.evaluate(({to,action})=>{
      document.querySelector(`[data-at="${to}"]`).click();
      document.querySelector(`[data-action="${action}"]`).click();
    },{to,action});
    await page.tap(`[data-action="${confirm}"]`);
    await checkLanding(page,side,end);
  }
  await page.waitForTimeout(670);
  assert.equal(await page.getAttribute('.match','data-turn'),'orange');
  await checkLanding(page,'orange',22);
});

test('滑行中开启减少动态效果后可以继续走棋，借力直跳只落地一次', async t=>{
  const page = await rink(t);
  await page.tap('[data-at="17"]');
  await page.emulateMedia({reducedMotion:'reduce'});
  await checkLanding(page,'orange',17);
  for (const [side,to] of [['blue',7],['orange',12],['blue',17]]) {
    await page.tap(`[data-at="${to}"]`);
    assert.equal(await page.locator('.board.ice.skating').count(),0);
    await checkLanding(page,side,to);
  }
  assert.equal(await page.getAttribute('.match','data-turn'),'orange');
});
