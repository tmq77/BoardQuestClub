const test = require('node:test');
const assert = require('node:assert/strict');
const { resultFor, gomoku, xiangqi, flight } = require('../games.js');
const { figures, planeToken, badgePosition } = require('../art.js');

test('只有人机对局中电脑赢了才播放拥抱动画，红队编号 0 也是赢家', () => {
  for (const [game, player, opponent] of [
    ['gomoku', 'b', 'w'], ['xiangqi', 'r', 'b'], ['flight', 2, 0], ['jungle', 'r', 'b'],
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

test('象棋只在实际吃子时记录被吃的棋子，红黑双方连吃和普通走子分开记录', () => {
  const state = xiangqi.start();
  assert.ok(xiangqi.play(state, 64, 1)); // 红炮隔砲吃馬
  assert.equal(state.captured, 'bn');
  assert.equal(state.board[1], 'rc');

  assert.equal(xiangqi.play(state, 7, 1), false);
  assert.equal(state.log.length, 1);
  assert.ok(xiangqi.play(state, 0, 1)); // 黑車吃回红炮
  assert.equal(state.captured, 'rc');
  assert.equal(state.board[1], 'br');

  assert.ok(xiangqi.play(state, 54, 45));
  assert.equal(state.captured, null);
  assert.equal(state.quiet, 1);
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

test('选机编号、叠放数量和飞机图案可以同时显示，取消选机只收起编号', () => {
  const selected = planeToken(2, 3, 2);
  const waiting = planeToken(2, null, 2);
  const visibleText = markup => markup.replace(/<[^>]*>/g, '').replace(/\s/g, '');
  assert.ok(selected.startsWith(planeToken(2)));
  assert.ok(waiting.startsWith(planeToken(2)));
  const models = [0, 1, 2, 3].map(side => planeToken(side));
  assert.equal(new Set(models).size, 4);
  for (const model of models) {
    assert.match(model, /class="toy-plane"/);
    assert.equal(visibleText(model), '');
  }
  assert.equal(visibleText(selected), '3×2');
  assert.equal(visibleText(waiting), '×2');
});

test('拐角相邻飞机的编号和叠放数量避开机身、边框和其他标记', () => {
  const planes = [[56.4, 4.4], [62.8, 4.4], [67.35, 8.95], [67.35, 15.35]];
  const occupied = [...planes];
  for (const center of [planes[1], planes[2]]) {
    for (const stack of [true, false]) {
      const [x, y] = badgePosition(center, occupied, stack);
      assert.ok(x >= 2.5 && y >= 2.5);
      for (const point of occupied) {
        if (point === center) continue;
        assert.ok(Math.hypot(x - point[0], y - point[1]) >= 4.5);
      }
      occupied.push([x, y]);
    }
  }
});

test('飞行路径逐格记录点数、同色跳、捷径和终点反弹，动画终点等于实际落点', () => {
  for (const side of [0, 1, 2, 3]) {
    assert.deepEqual(flight.route(side, -2, 6), [-1]);
    assert.deepEqual(flight.route(side, -1, 3), [0, 1, 2]);
    assert.deepEqual(flight.route(side, 2, 2), [3, 4, 8]);
    assert.deepEqual(flight.route(side, 14, 2), [15, 16, 20, 33]);
    assert.deepEqual(flight.route(side, 19, 1), [20, 33]);
    assert.deepEqual(flight.route(side, 50, 3), [51, 52, 53]);
    assert.deepEqual(flight.route(side, 55, 4), [56, 57, 56, 55]);
    const state = flight.start();
    state.turn = side;
    state.planes[side][0] = 14;
    flight.roll(state, 2);
    flight.play(state, 0);
    assert.equal(state.planes[side][0], 33);
  }
});

test('同一机场或叠放的飞机只提供一种走法，独立的路线仍由玩家选择', () => {
  const state = flight.start();
  assert.deepEqual(flight.options(state), []);
  flight.roll(state, 6);
  assert.deepEqual(flight.options(state), [0]);
  state.planes[2] = [10, -2, 10, -2];
  assert.deepEqual(flight.options(state), [0, 1]);
  state.planes[2] = [57, 10, 11, -1];
  assert.deepEqual(flight.options(state), [1, 2, 3]);
  state.dice = 3;
  state.planes[2] = [-2, -2, 57, 57];
  assert.deepEqual(flight.options(state), []);
});

test('飞行棋已确定点数时连点不能重掷或跳过有效走法', () => {
  const state = flight.start();
  assert.ok(flight.roll(state, 6));
  assert.equal(flight.roll(state, 2), false);
  assert.equal(state.dice, 6);
  assert.equal(flight.pass(state), false);
  flight.play(state, 0);
  assert.equal(flight.play(state, 1), false);
  assert.deepEqual(state.planes[2], [-1, -2, -2, -2]);
});

test('三家自动跳过后回到蓝队，不再提示上一次的连掷', () => {
  const state = flight.start();
  flight.roll(state, 6);
  flight.play(state, 0);
  assert.equal(state.last.turn, state.turn);
  flight.roll(state, 3);
  flight.play(state, 0);
  for (let i = 0; i < 3; i++) {
    flight.roll(state, 1);
    flight.pass(state);
  }
  assert.equal(state.turn, 2);
  assert.notEqual(state.last?.turn, state.turn);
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

test('掷出的点数正好落在同色格时先撞机，再跳四格，经过的飞机不受影响', () => {
  const state = flight.start();
  state.planes[2][0] = 2;
  // 蓝队经过红队的 29 格，落到 30 格，再跳到 34 格。
  state.planes[0] = [29, 30, 30, 34];
  flight.roll(state, 2);
  flight.play(state, 0);
  assert.deepEqual(state.planes[0], [29, -2, -2, -2]);
  assert.equal(state.planes[2][0], 8);
  assert.equal(state.last.hit, true);
  assert.deepEqual(state.last.hits, [
    { at: 4, side: 0, id: 1 }, { at: 4, side: 0, id: 2 }, { at: 8, side: 0, id: 3 },
  ]);
});

test('同色跳接捷径时，每次落地都能撞机，飞越的格子安全', () => {
  const state = flight.start();
  state.planes[2][0] = 14;
  state.planes[0] = [42, 46, 50, 7];
  flight.roll(state, 2);
  flight.play(state, 0);
  assert.deepEqual(state.planes[0], [-2, -2, 50, -2]);
  assert.equal(state.planes[2][0], 33);
  assert.deepEqual(state.last.hits.map(hit => hit.at), [16, 20, 33]);
});

test('四队都按外圈实际格子撞机，同队可以叠放，撞回机场后要重新掷六', () => {
  for (let side = 0; side < 4; side++) {
    const state = flight.start();
    const other = (side + 1) % 4;
    state.turn = side;
    state.planes[side] = [-1, 1, -2, -2];
    state.planes[other] = [39, 39, 57, 57];
    flight.roll(state, 1);
    flight.play(state, 0);
    assert.deepEqual(state.planes[other], [-2, -2, 57, 57]);
    assert.equal(state.turn, other);
    flight.roll(state, 5);
    assert.deepEqual(flight.options(state), []);
    flight.pass(state);
    state.turn = side;
    flight.roll(state, 1);
    flight.play(state, 0);
    assert.deepEqual(state.planes[side], [1, 1, -2, -2]);
    assert.equal(state.last.hit, false);
    flight.roll(state, 6);
    assert.ok(flight.play(state, 0));
    assert.equal(state.planes[other][0], -1);
  }
});

test('路过外圈对手和进入本队归航线都不会误撞', () => {
  const state = flight.start();
  state.planes[2][0] = 50;
  state.planes[0] = [25, 26, 27, 53];
  flight.roll(state, 3);
  flight.play(state, 0);
  assert.equal(state.planes[2][0], 53);
  assert.deepEqual(state.planes[0], [25, 26, 27, 53]);
  assert.equal(state.last.hit, false);
});

test('挑战难度能识别同色跳之前的撞机机会，选机不改变棋局', () => {
  const state = flight.start();
  state.planes[2] = [2, 14, -2, -2];
  state.planes[0][0] = 30;
  flight.roll(state, 2);
  const before = structuredClone(state);
  assert.equal(flight.pick(state, 'normal'), 1);
  assert.equal(flight.pick(state, 'hard'), 0);
  assert.deepEqual(state, before);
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
