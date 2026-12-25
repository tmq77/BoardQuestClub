const test = require('node:test');
const assert = require('node:assert/strict');
const { jungle } = require('../games.js');

function position(pieces, turn = 'r') {
  const state = jungle.start();
  state.board.fill(null);
  Object.assign(state.board, pieces);
  state.turn = turn;
  return state;
}

function can(state, from, to) {
  return jungle.moves(state, from).some(pair => pair[1] === to);
}

test('斗兽棋开局两队各八种动物，兽穴、陷阱和两片河水的位置正确', () => {
  const state = jungle.start();
  assert.equal(state.turn, 'r');
  assert.equal(state.board.length, 63);
  for (let n = 1; n <= 8; n++) {
    const at = state.board.indexOf('r' + n);
    assert.ok(at >= 0);
    assert.equal(state.board[62 - at], 'b' + n);
  }
  assert.equal(state.board.filter(Boolean).length, 16);
  assert.deepEqual(jungle.den, { r:59, b:3 });
  assert.deepEqual(Object.keys(jungle.trap).map(Number), [2,4,10,52,58,60]);
  assert.deepEqual(state.board.map((_, at) => at).filter(jungle.water), [22,23,25,26,29,30,32,33,36,37,39,40]);
  assert.ok(can(state, 56, 49));
  assert.ok(!can(state, 56, 55)); // 不能绕边
  assert.ok(!can(state, 56, 50)); // 不能斜走
  assert.ok(!can(state, 0, 1));
  assert.ok(!can(state, 44, 37)); // 狼不能下水
  assert.equal(jungle.play(state, 56, 49), true);
  assert.equal(state.turn, 'b');
  assert.deepEqual(state.last, [56,49]);
});

test('大小相同可以吃，鼠吃象，象不吃鼠，不能吃自己', () => {
  for (let one = 1; one <= 8; one++) {
    for (let two = 1; two <= 8; two++) {
      const state = position({ 14:'r' + one, 15:'b' + two });
      const allowed = one === 1 && two === 8 || one >= two && !(one === 8 && two === 1);
      assert.equal(can(state, 14, 15), allowed);
    }
  }
  assert.ok(!can(position({ 14:'r8', 15:'r2' }), 14, 15));
});

test('鼠能游泳、在水里吃鼠，不能隔岸吃子', () => {
  assert.ok(can(position({ 21:'r1' }), 21, 22));
  assert.ok(can(position({ 22:'r1' }), 22, 21));
  assert.ok(can(position({ 22:'r1', 29:'b1' }), 22, 29));
  assert.ok(!can(position({ 22:'r1', 21:'b8' }), 22, 21));
  assert.ok(!can(position({ 22:'r1', 21:'b1' }), 22, 21));
  assert.ok(!can(position({ 21:'r1', 22:'b1' }), 21, 22));
});

test('狮虎横竖跳河，哪一队的鼠挡路都不能跳，落点要能吃', () => {
  for (const piece of ['r6','r7']) {
    assert.ok(can(position({ 21:piece, 24:'b5' }), 21, 24));
    assert.ok(can(position({ 43:piece, 15:'b5' }), 43, 15));
    assert.ok(!can(position({ 43:piece, 15:'b8' }), 43, 15));
    assert.ok(!can(position({ 21:piece, 23:'r1' }), 21, 24));
    assert.ok(!can(position({ 15:piece, 36:'b1' }), 15, 43));
    assert.ok(!can(position({ 21:piece }), 21, 22));
  }
  assert.ok(!can(position({ 21:'r5' }), 21, 24));
});

test('对手踩进我方陷阱可被任意动物吃，走出来恢复，不能进自家兽穴', () => {
  const state = position({ 51:'r2', 52:'b8' });
  assert.ok(can(state, 51, 52));
  assert.ok(!can(position({ 52:'r2' }), 52, 59));
  assert.ok(!can(position({ 52:'r8', 51:'b2' }, 'b'), 51, 52));
  state.turn = 'b';
  assert.ok(jungle.play(state, 52, 45));
  assert.ok(jungle.play(state, 51, 44));
  assert.ok(!can({ ...state, turn:'r' }, 44, 45));
  assert.ok(can(state, 45, 44));
});

test('进兽穴或吃光对方获胜，终局锁定，违规操作不修改状态', () => {
  for (const [pos, from, to] of [[{10:'r1', 0:'b7'},10,3], [{21:'r7', 24:'b4'},21,24]]) {
    const state = position(pos);
    const before = structuredClone(state);
    assert.equal(jungle.play(state, from, from), false);
    assert.equal(jungle.play(state, null, to), false);
    assert.deepEqual(state, before);
    assert.ok(jungle.play(state, from, to));
    assert.equal(state.winner, 'r');
    assert.equal(jungle.play(state, 0, 1), false);
    assert.equal(jungle.pick(state, 'easy'), null);
  }
});

test('对方还有动物却无路可走也获胜，连续六十回合不吃子则判和', () => {
  const blocked = position({ 0:'b2', 1:'r5', 14:'r7' });
  assert.ok(jungle.play(blocked, 14, 7));
  assert.equal(blocked.winner, 'r');

  const quiet = jungle.start();
  quiet.quiet = 119;
  assert.ok(jungle.play(quiet, 56, 49));
  assert.equal(quiet.winner, 'draw');

  const leap = position({ 28:'r7', 31:'b6', 20:'b8' });
  leap.quiet = 119;
  assert.ok(jungle.play(leap, 28, 31));
  assert.equal(leap.captured, 'b6');
  assert.equal(leap.quiet, 0);
  assert.equal(leap.winner, null);
  assert.ok(jungle.play(leap, 20, 19));
  assert.equal(leap.captured, null);
});

test('三次重复局面和棋', () => {
  const state = jungle.start();
  for (let n = 0; n < 2; n++) {
    for (const move of [[56,49],[0,7],[49,56],[7,0]]) assert.ok(jungle.play(state, ...move));
    assert.equal(state.winner, n === 0 ? null : 'draw');
  }
});

test('电脑会进兽穴、会守家，提示遵守选子范围且不改动棋局', () => {
  for (const level of ['easy','normal','hard']) {
    const state = position({ 52:'b2', 51:'r8', 6:'b6' }, 'b');
    const before = structuredClone(state);
    assert.deepEqual(jungle.pick(state, level), [52,59]);
    const choice = jungle.pick(state, level, 6);
    assert.equal(choice[0], 6);
    assert.ok(can(state, ...choice));
    assert.equal(jungle.pick(state, level, 51), null);
    assert.deepEqual(state, before);
    if (level !== 'easy') {
      const defend = position({ 51:'r1', 52:'b8', 14:'r8', 15:'b6' });
      assert.deepEqual(jungle.pick(defend, level), [51,52]);
    }
  }
});
