const test = require('node:test');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

test('环岛转屏后仍能点摊位，盖店后掷骰能继续走到甜点街', async t => {
  const browser = await chromium.launch({ channel:'chrome' });
  t.after(() => browser.close());
  const page = await browser.newPage({ hasTouch:true, reducedMotion:'reduce', viewport:{ width:390,height:844 } });
  const errors = [];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(4500);
  await page.goto(pathToFileURL(require.resolve('../index.html')).href);
  await page.evaluate(()=>{
    const roll = Games.town.roll, dice = [2,1,5];
    Games.town.roll = s=>roll(s,dice.shift());
  });
  const act = name=>page.tap(`[data-action="${name}"]`);
  await page.tap('[data-game=town]');
  await page.tap('[data-mode=local]');
  await act('start');
  await act('roll');
  await act('buy');
  await act('roll');
  await act('skip');
  await page.waitForSelector('[data-turn=red] [data-action=roll]');
  await page.setViewportSize({width:1024,height:768});
  await page.tap('button[data-lot="2"]');
  await act('build');
  assert.equal(await page.textContent('[data-lot="2"] strong'),'5');
  await act('roll');
  assert.deepEqual(errors,[]);
  await page.waitForSelector('[data-action=buy]');
  for (const [width,height] of [[1280,680],[390,844],[480,320],[320,480]]) {
    await page.setViewportSize({width,height});
    await page.waitForFunction(()=>{
      const tile = document.querySelector('[data-lot="7"]').getBoundingClientRect();
      const token = document.querySelector('.tc-token.red').getBoundingClientRect();
      const {width,height} = document.querySelector('.board.town').getBoundingClientRect();
      const expected = Games.town.route(width,height);
      return Math.abs(token.left-tile.left)<1 && Math.abs(token.top-tile.top)<1 &&
        document.querySelectorAll('.tc-lot[data-dir=right]').length===expected.cols-1;
    });
    assert.equal(await page.locator('.tc-lot').count(),56);
    assert.equal(await page.locator('.tc-way:visible').count(),4);
    assert.equal(await page.getAttribute('.tc-token.red','data-stop'),'7');
    assert.match(await page.textContent('.tc-dock .tc-place'),/甜点街/);
    assert.equal(await page.locator('.roll-value:visible,.roll-stage:visible').count(),0);
    for (const name of ['skip','buy','rules','reset']) await page.tap(`[data-action="${name}"]`,{trial:true});
  }
  await act('buy');
  assert.equal(await page.textContent('.wallet.red .purse b'),'0');
  assert.deepEqual(errors,[]);
});

test('横屏沿最上排跳格，最高点的帽子也要留在画面里', async t => {
  const browser = await chromium.launch({ channel:'chrome' });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport:{width:844,height:390}, reducedMotion:'no-preference' });
  await page.goto(pathToFileURL(require.resolve('../index.html')).href);
  await page.evaluate(()=>{
    const {start,roll} = Games.town;
    Games.town.start = ()=>{
      const s = start();
      s.red.pos = 8;
      return s;
    };
    Games.town.roll = s=>roll(s,3);
  });
  await page.click('[data-game=town]');
  await page.click('[data-action=start]');
  await page.click('[data-action=roll]');
  const peaks = await page.waitForFunction(()=>{
    const token = document.querySelector('.trotting.north span');
    const hop = token?.getAnimations().find(a=>a.animationName==='bear-hop');
    if (!hop) return;
    hop.pause();
    return [.2,.45,.7].map(progress=>{
      hop.currentTime = hop.effect.getTiming().duration*progress;
      return token.getBoundingClientRect().top;
    });
  },null,{timeout:4500});
  assert.ok(Math.min(...await peaks.jsonValue())>=0);
});
