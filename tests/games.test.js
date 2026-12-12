const test = require('node:test');
const assert = require('node:assert/strict');
const { resultFor, gomoku, xiangqi, flight } = require('../games.js');
const { figures } = require('../art.js');

test('只有人机对局中电脑赢了才播放拥抱动画，红队编号 0 也是赢家', () => {
  for (const [game, player, opponent] of [
    ['gomoku', 'b', 'w'], ['xiangqi', 'r', 'b'], ['flight', 2, 0],
  ]) {
    assert.equal(resultFor(game, 'solo', null), null);
    assert.equal(resultFor(game, 'solo', opponent), 'hug');
    assert.equal(resultFor(game, 'solo', player), 'win');
    assert.equal(resultFor(game, 'local', opponent), 'win');
    assert.equal(resultFor(game, 'local', player), 'win');
    assert.equal(resultFor(game, 'solo', 'draw'), 'draw');
  }
});

test('五子棋不能覆盖棋子，斜线连五后保留获胜连线并锁定对局', () => {
  const state = gomoku.start();
  assert.ok(gomoku.play(state, 0));
  assert.equal(gomoku.play(state, 0), false);
  for (const at of [1, 16, 2, 32, 3, 48, 4, 64]) gomoku.play(state, at);
  assert.equal(state.winner, 'b');
  assert.deepEqual(state.line, [0, 16, 32, 48, 64]);
  assert.equal(gomoku.play(state, 5), false);
});

test('五子棋跨行不连线，进阶电脑会堵住唯一的必胜点', () => {
  const state = gomoku.start();
  for (const at of [11, 12, 13, 14, 15]) state.board[at] = 'b';
  state.turn = 'w';
  assert.equal(gomoku.pick(state, 'normal'), 10);
  gomoku.play(state, 10);
  assert.equal(state.winner, null);
  gomoku.play(state, 16);
  assert.equal(state.winner, null);
});

test('象棋黑方使用繁体棋字并保留拼音，红方沿用简体棋字', () => {
  const { board } = xiangqi.start();
  const names = side => board.filter(piece => piece?.[0] === side).map(piece => figures[piece][0]).join('');
  assert.equal(names('b'), '車馬象士將士象馬車砲砲卒卒卒卒卒');
  assert.equal(names('r'), '兵兵兵兵兵炮炮车马相仕帅仕相马车');
  assert.deepEqual([figures.br[1], figures.bn[1], figures.bk[1], figures.bc[1]], ['jū', 'mǎ', 'jiàng', 'pào']);
});

test('象棋不允许蹩马腿、将帅照面，提示不会改动棋局', () => {
  const state = xiangqi.start();
  assert.ok(xiangqi.moves(state, 82).some(([, to]) => to === 63));
  state.board[73] = 'rp';
  assert.equal(xiangqi.play(state, 82, 63), false);
  state.board.fill(null);
  state.board[4] = 'bk';
  state.board[85] = 'rk';
  state.board[49] = 'rr';
  assert.equal(xiangqi.play(state, 49, 48), false);
  const before = structuredClone(state);
  const hint = xiangqi.pick(state, 'hard');
  assert.deepEqual(state, before);
  assert.ok(xiangqi.play(state, ...hint));
});

test('象棋无合法应手判负，结局不可再动', () => {
  const state = xiangqi.start();
  state.board.fill(null);
  state.board[4] = 'bk';
  state.board[85] = 'rk';
  state.board[49] = 'rp';
  state.board[18] = 'rr';
  state.board[12] = 'rr';
  state.board[14] = 'rr';
  assert.ok(xiangqi.play(state, 18, 22));
  assert.equal(state.winner, 'r');
  assert.equal(xiangqi.play(state, 4, 3), false);
});

test('飞行棋掷六起飞后再掷，无棋可走才能跳过', () => {
  const state = flight.start();
  assert.equal(state.turn, 2);
  flight.roll(state, 6);
  assert.equal(flight.pass(state), false);
  assert.ok(flight.play(state, 0));
  assert.equal(state.planes[2][0], -1);
  assert.equal(state.turn, 2);
  flight.roll(state, 2);
  assert.equal(flight.play(state, 1), false);
  assert.ok(flight.play(state, 0));
  flight.roll(state, 1);
  assert.ok(flight.pass(state));
  assert.equal(state.turn, 0);
});

test('飞行棋同色跳跃、捷径、撞机、终点反弹和四架归航', () => {
  const state = flight.start();
  assert.equal(flight.land(2, 2, 2), 8);
  assert.equal(flight.land(2, 18, 2), 33);
  assert.equal(flight.land(2, 56, 3), 55);
  state.planes[2][0] = 0;
  state.planes[0][2] = 27;
  flight.roll(state, 1);
  flight.play(state, 0);
  assert.equal(state.planes[0][2], -2);
  state.turn = 0;
  state.planes[0] = [57, 57, 57, 56];
  flight.roll(state, 1);
  assert.equal(flight.pick(state, 'normal'), 3);
  flight.play(state, 3);
  assert.equal(state.winner, 0);
  assert.equal(flight.roll(state, 6), false);
});
