const test = require('node:test');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

test('彩色棋盘的对局标题和拼音无需描边，横竖屏都能读清并操作两侧按钮', async t => {
  const browser = await chromium.launch({ channel:'chrome' });
  t.after(() => browser.close());
  const page = await browser.newPage({ hasTouch:true, reducedMotion:'reduce' });
  page.setDefaultTimeout(4500);
  const sizes = [[1280,800],[800,1280],[844,390],[390,844],[320,480],[480,320]];
  for (const game of ['reversi','jungle','halma','ice','crab','mushroom']) {
    await page.goto(pathToFileURL(require.resolve('../index.html')).href);
    await page.tap(`[data-game="${game}"]`);
    await page.tap('[data-action=start]');
    const header = page.locator(`.match.${game} header`);
    await header.waitFor();
    // 模拟不支持文字描边绘制顺序的 WebView。
    await page.addStyleTag({ content:'.match h1, .match h1 * { paint-order:normal !important }' });
    for (const [width,height] of sizes) {
      await page.setViewportSize({width,height});
      const check = await header.evaluate(async el => {
        await document.fonts.ready;
        const h = el.querySelector('h1'), ruby = h.querySelector('ruby'), rt = ruby.querySelector('rt');
        const title = h.getBoundingClientRect(), pinyin = rt.getBoundingClientRect();
        const buttons = [...el.querySelectorAll('button')];
        const tools = el.closest('.match').querySelector('.tools').getBoundingClientRect();
        const range = document.createRange();
        range.selectNodeContents(ruby.firstChild);
        const text = range.getBoundingClientRect();
        return {
          strokes:[ruby,rt].map(n => parseFloat(getComputedStyle(n).webkitTextStrokeWidth)),
          readable:pinyin.width > 0 && pinyin.top >= title.top && pinyin.bottom <= text.top + 1 &&
            text.height > 0 && text.bottom <= title.bottom + 1,
          fits:title.left >= buttons[0].getBoundingClientRect().right &&
            title.right <= buttons[1].getBoundingClientRect().left && title.top >= 0 && title.bottom <= innerHeight,
          controls:tools.bottom <= innerHeight + 1 && buttons.every(button => {
            const box = button.getBoundingClientRect();
            return button.contains(document.elementFromPoint(box.x+box.width/2,box.y+box.height/2));
          })
        };
      });
      assert.deepEqual(check,{strokes:[0,0],readable:true,fits:true,controls:true},game+' '+width+'×'+height);
    }
  }
});
