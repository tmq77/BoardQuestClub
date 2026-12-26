const test = require('node:test');
const assert = require('node:assert/strict');
const Games = require('../games.js');
const Art = require('../art.js');
const { start, map, paths, moves, play, pick, count } = Games.halma;

function pond(green, pink, turn = 'g') {
  const s = start(6);
  s.board.fill(null);
  for (const at of green) s.board[at] = 'g';
  for (const at of pink) s.board[at] = 'p';
  s.turn = turn;
  s.positions = [turn + ':' + s.board.map(p => p || '..').join('')];
  return s;
}

test('两种六角星棋盘对称，营地相对，每条边都有反向邻居', () => {
  assert.throws(() => start(8), RangeError);
  for (const [size, holes, first] of [[6,73,10],[10,121,14]]) {
    const s = start(size);
    const { points, goals, n } = map(size);
    assert.equal(points.length,holes);
    assert.equal(s.turn,'g');
    assert.equal(moves(s).length,first);
    for (const side of ['g','p']) {
      assert.equal(count(s,side),0);
      assert.equal(goals[side].length,size);
      assert.equal(s.board.filter(x => x === side).length,size);
    }
    assert.equal(points[(holes-1)/2].edges.length,6);
    points.forEach(({ x,y,edges },i) => {
      assert.equal(x + points[holes-1-i].x,0);
      assert.equal(y + points[holes-1-i].y,4*n);
      for (const { near,far } of edges) {
        assert.ok(points[near].edges.some(e => e.near === i));
        if (far !== undefined) {
          assert.equal(x+points[far].x,2*points[near].x);
          assert.equal(y+points[far].y,2*points[near].y);
        }
      }
    });
  }
});

test('单步能往六方走，不能走完一步再起跳，不能跨越空位或两颗相邻棋', () => {
  const empty = pond([36],[0]);
  assert.deepEqual([...paths(empty,36).keys()].sort(),[28,29,35,37,43,44]);
  const s = pond([36,28,19],[38]);
  assert.equal(paths(s,36).has(39),false);
  assert.equal(paths(s,36).has(10),false);
  assert.equal(paths(s,36).has(37),true);
  const before = structuredClone(s);
  for (const pair of [[36,38],[36,36],[36,19],[36,10],[38,37],[36,77],['36',37],[36,'37'],[-1,0]]) {
    assert.equal(play(s,...pair),false);
  }
  assert.deepEqual(s,before);
});

test('借两队棋子转弯连跳，允许停在每个中间落点，不会吃掉跳过的青蛙', () => {
  // 中心 36 向右跳过 37，折向右上跳过 31，再向左跳过 22。
  const s = pond([36,37,22],[31,0]);
  const options = paths(s,36);
  assert.deepEqual(options.get(38),[36,38]);
  assert.deepEqual(options.get(23),[36,38,23]);
  assert.deepEqual(options.get(21),[36,38,23,21]);
  assert.ok(!options.has(36));
  assert.ok(play(s,36,21));
  assert.deepEqual(s.route,[36,38,23,21]);
  assert.equal(s.turn,'p');
  assert.deepEqual([36,37,31,22,21].map(i=>s.board[i]), [null,'g','p','g','g']);
  assert.equal(s.winner,null);
});

test('多条跳法只保留一个最短路径，走进终点不能再跳出去', () => {
  const cycle = pond([36,37],[29,30]);
  assert.deepEqual(paths(cycle,36).get(38),[36,38]);
  for (const path of paths(cycle,36).values()) assert.equal(new Set(path).size,path.length);
  const s = pond([5,21,10],[15]);
  assert.ok(paths(s,5).has(2));
  assert.equal(paths(s,5).has(11),false);
  const entry = pond([20,10,9],[15]);
  assert.ok(paths(entry,20).has(3));
  assert.equal(paths(entry,20).has(18),false);
});

test('仅在终点满员时可换位，终点被挡也能收官，双方数量不变', () => {
  const s = pond([0,1,2,3,5,11],[4,60,61,62,63,64]);
  const open = pond([0,1,2,3,11,18],[4,60,61,62,63,64]);
  assert.ok(!paths(open,11).has(4));
  assert.ok(play(s,11,4));
  assert.equal(s.swapped,true);
  assert.equal(s.board[11],'p');
  assert.equal(count(s,'g'),6);
  assert.equal(s.winner,'g');
  assert.equal(s.board.filter(x=>x==='p').length,6);
  assert.deepEqual(moves(s),[]);
  assert.equal(play(s,11,4),false);
  assert.equal(pick(s,'hard'),null);
});

test('同一方三次遇到相同棋局判和，普通往返一次仍能继续', () => {
  const s = pond([36],[34]);
  for (let lap=1;lap<=2;lap++) {
    for (const [a,b] of [[36,37],[34,33],[37,36],[33,34]]) assert.ok(play(s,a,b));
    assert.equal(s.winner,lap===1?null:'draw');
  }
});

test('五档电脑合法走棋，提示遵守选子范围，深层试算不改变对局', () => {
  for (const size of [6,10]) {
    const s = start(size);
    const before = structuredClone(s);
    const from = size===6 ? 70 : 115;
    for (const level of ['easy','normal','hard','master','expert']) {
      const [a,b] = pick(s,level,from);
      assert.equal(a,from);
      assert.ok(paths(s,a).has(b));
      assert.deepEqual(s,before);
    }
    assert.equal(pick(s,'hard',0),null);
  }
  const end = pond([0,1,2,3,5,11],[60,61,62,63,64,65]);
  assert.deepEqual(pick(end,'expert'),[11,4]);
  assert.ok(play(end,11,4));
  assert.equal(end.winner,'g');
});

test('粉蛙同屏获胜与电脑获胜展示不同，荷花庆典跟随赢家', () => {
  assert.equal(Games.resultFor('halma','local','p'),'win');
  assert.equal(Games.resultFor('halma','solo','p'),'hug');
  assert.equal(Games.resultFor('halma','solo','g'),'win');
  for (const side of ['p','g']) {
    const html = Art.finale('halma','win',side);
    assert.ok(html.includes(`data-chorus="${side}"`));
    assert.equal(html.match(/class="chorus"/g).length,3);
    assert.equal(html.match(new RegExp(`href="#face-${side}"`,'g')).length,3);
  }
});
