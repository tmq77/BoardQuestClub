const test = require('node:test');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

test('推推棋整队移动时，前一格的沙地不能遮住后面的螃蟹', async t => {
  const browser = await chromium.launch({ channel:'chrome' });
  t.after(() => browser.close());
  const page = await browser.newPage({ reducedMotion:'no-preference' });
  await page.goto(pathToFileURL(require.resolve('../index.html')).href);
  await page.click('[data-game=crab]');
  await page.click('[data-mode=local]');
  await page.click('[data-action=start]');
  // 让元素命中测试能看见装饰图层，不改变它们的绘制顺序。
  await page.addStyleTag({ content:'.wild-token,.sand-tile { pointer-events:auto }' });
  // 小岛开局，红队斜上，蓝队斜下，最后红队三推二。
  for (const [from,to,count] of [[16,9,2],[1,8,2],[18,4,5]]) {
    const frames = await page.evaluate(([from,to]) => {
      for (const at of [from,to]) document.querySelector(`[data-at="${at}"]`).click();
      const board = document.querySelector('.board.crab');
      const moves = [...board.querySelectorAll('.scuttle .wild-token')];
      const animations = board.getAnimations({ subtree:true });
      const duration = animations.find(a=>a.animationName==='crab-run').effect.getTiming().duration;
      return [.4,.55,.72].map(fraction=>{
        for (const a of animations) {
          a.pause();
          a.currentTime = duration*fraction;
        }
        return moves.map(token=>{
          const { x,y,width,height } = token.getBoundingClientRect();
          const layers = document.elementsFromPoint(x+width/2,y+height/2);
          return layers.find(el=>el.matches('.wild-token,.sand-tile'))?.getAttribute('class');
        });
      });
    },[from,to]);
    for (const frame of frames) assert.deepEqual(frame,Array(count).fill('wild-token'),`${from} → ${to}`);
    await page.waitForSelector('.board.crab:not(.in-motion)');
  }
});
