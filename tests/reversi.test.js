const test = require('node:test');
const assert = require('node:assert/strict');
const Games = require('../games.js');
const Art = require('../art.js');
const { start, moves, play, pick, count, flipsAt } = Games.reversi;

function position(sun, moon, size = 6) {
  const state = start(size);
  state.board.fill(null);
  for (const i of sun) state.board[i] = 'sun';
  for (const i of moon) state.board[i] = 'moon';
  return state;
}

test('日月翻翻棋两种开局，太阳先走，各有四个合法位置', () => {
  assert.equal(start().size, 6);
  assert.throws(() => start(7), RangeError);
  for (const [n, first] of [[6,[8,13,22,27]], [8,[19,26,37,44]]]) {
    const state = start(n);
    assert.deepEqual(count(state), { sun:2, moon:2 });
    assert.equal(state.board.length, n*n);
    assert.equal(state.turn, 'sun');
    assert.deepEqual(moves(state), first);
    assert.ok(play(state, first[0]));
    assert.equal(state.last, first[0]);
    assert.deepEqual(state.flips, [first[0] + n]);
    assert.deepEqual(count(state), { sun:4, moon:1 });
    assert.equal(state.turn, 'moon');
    assert.equal(state.passed, null);
  }
});

test('一次落子向八个方向同时夹击，不能把同一轮刚翻好的棋子当起点再夹', () => {
  const steps = [-9,-8,-7,-1,1,7,8,9];
  const sun = steps.map(d => 27+3*d);
  const moon = steps.flatMap(d => [27+d, 27+2*d]);
  const state = position(sun, moon, 8);
  assert.ok(play(state, 27));
  assert.deepEqual(new Set(state.flips), new Set(moon));
  assert.equal(state.flips.length, 16);
  assert.equal(state.winner, 'sun');
  const chain = position([3,13], [1,2,7]);
  assert.ok(play(chain, 0));
  assert.deepEqual(chain.flips, [1,2]);
  assert.equal(chain.board[7], 'moon');
});

test('空格、跨行、缺少封口、已占格和坐标越界都不走，不改变状态', () => {
  const state = position([6,10,18,29], [5,8,12,27]);
  const copy = structuredClone(state);
  for (const i of [4,7,11,26,12,18,6.5,-1,36,null,'7']) {
    assert.equal(play(state, i), false, `格子 ${i}`);
  }
  assert.deepEqual(state, copy);
});

test('一方无路就让过，再无路则提前结算，结束后拒绝走子', () => {
  const state = position([0,30], [1,31]);
  assert.ok(play(state, 2));
  assert.equal(state.passed, 'moon');
  assert.equal(state.turn, 'sun');
  assert.equal(state.winner, null);
  assert.deepEqual(moves(state), [32]);
  assert.equal(pick(state,'hard'), 32);
  assert.ok(play(state, 32));
  assert.equal(state.winner, 'sun');
  assert.equal(state.passed, null);
  assert.deepEqual(moves(state), []);
  assert.equal(play(state, 24), false);
  assert.equal(pick(state,'hard'), null);
  assert.deepEqual(count(state), { sun:6, moon:0 });
});

test('最后落子的一方不一定赢，满盘时按实际颗数判胜或和棋', () => {
  for (const [limit,winner] of [[18,'draw'],[13,'moon'],[24,'sun']]) {
    const state = start();
    state.board.fill('moon');
    state.board.fill('sun',2,limit);
    state.board[0] = null;
    assert.ok(play(state,0));
    assert.deepEqual(count(state), { sun:limit, moon:36-limit });
    assert.equal(state.winner,winner);
  }
  assert.equal(Games.resultFor('reversi','solo','sun'), 'win');
  assert.equal(Games.resultFor('reversi','solo','moon'), 'hug');
  assert.equal(Games.resultFor('reversi','local','moon'), 'win');
});

test('电脑从双方视角完整对弈，三个难度只选合法位置，试算不污染棋盘', () => {
  for (const n of [6,8]) for (const level of ['easy','normal','hard']) {
    const state = start(n);
    let occupied = 4;
    while (!state.winner) {
      const before = structuredClone(state);
      const at = pick(state,level);
      assert.deepEqual(state, before);
      assert.ok(moves(state).includes(at));
      const flips = flipsAt(state,at);
      assert.ok(flips.length);
      assert.ok(play(state,at));
      assert.deepEqual(state.flips, flips);
      const scores = count(state);
      assert.equal(scores.sun + scores.moon, ++occupied);
      assert.ok(occupied <= n*n);
      assert.equal(scores[before.turn], count(before)[before.turn] + 1 + flips.length);
    }
    for (const turn of ['sun','moon']) {
      assert.deepEqual(moves({...state, winner:null, turn}), []);
    }
  }
});

test('横竖和对角线按格距分批翻面，转轴跟着落子方向变', () => {
  const paths = [1,6,7,14,21,28].map(i => Art.flipPath(6,0,i));
  assert.deepEqual(paths.map(p => p.wave), [0,0,0,1,2,3]);
  assert.deepEqual(paths.slice(0,3).map(p => p.axis), ['0,1,0','-1,0,0','-1,1,0']);
  assert.equal(paths[1].delay, paths[2].delay);
  assert.equal(paths[5].delay - paths[2].delay, Art.flipTiming.step*3);
  assert.match(Art.finale('reversi','win','sun'), /data-sky="sun"/);
  assert.match(Art.finale('reversi','win','moon'), /data-sky="moon"/);
});
