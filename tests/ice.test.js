const test = require('node:test');
const assert = require('node:assert/strict');
const Games = require('../games.js');
const Art = require('../art.js');
const { start, blocks, moves, play, pick } = Games.ice;

function rink(orange, blue, ice = [], turn = 'orange') {
  const s = start();
  s.board.fill(null);
  for (const i of ice) s.board[i] = 'ice';
  s.board[orange] = 'orange';
  s.board[blue] = 'blue';
  s.positions = [];
  s.turn = turn;
  return s;
}

test('两座冰场中心对称，橙队先走，预放冰块只影响可走位置', () => {
  assert.throws(() => start(6),RangeError);
  for (const size of [5,7]) {
    const s = start(size), before = structuredClone(s);
    const middle = (size-1)/2, from = size*size-middle-1;
    assert.equal(s.turn,'orange');
    assert.equal(s.board[middle],'blue');
    assert.equal(s.board[from],'orange');
    assert.equal(s.stock.blue,middle);
    assert.equal(s.stock.orange,middle);
    for (const i of s.board.keys()) {
      if (s.board[i]==='ice') assert.equal(s.board[s.board.length-1-i],'ice');
    }
    assert.deepEqual(moves(s),[from-size,from-1,from+1]);
    assert.deepEqual(moves(s,from-size),[from-1,from+1]);
    assert.deepEqual(s,before);
    assert.ok(play(s,from-1));
    assert.equal(s.stock.orange,middle);
    assert.equal(s.last.block,null);
  }
});

test('一手落冰和移动一起生效，拒绝占用棋子、冰、终点或落脚点，非法输入不扣库存', () => {
  const s = start(), before = structuredClone(s);
  for (const b of [-1,25,0,1,2,3,4,6,17,18,20,21,22,23,24,1.4,'ice','7',NaN,false]) {
    assert.equal(play(s,17,b),false);
  }
  for (const to of [15,16,18,22,'17',null,2,27]) assert.equal(play(s,to,7),false);
  assert.deepEqual(s,before);
  assert.ok(play(s,17,7));
  assert.deepEqual(s.last,{ side:'orange',from:22,to:17,via:null,block:7 });
  assert.deepEqual(s.stock,{ orange:1,blue:2 });
  assert.equal(s.board[7],'ice');
  assert.equal(s.board[17],'orange');
  assert.equal(s.board[22],null);
  assert.equal(s.turn,'blue');
  assert.deepEqual(moves(s),[1,3]);
  s.stock.blue = 0;
  assert.deepEqual(blocks(s),[]);
  assert.equal(play(s,3,8),false);
  assert.ok(play(s,3));
});

test('仅剩一条通路时不能冻住它，封死自己或对手也不行', () => {
  for (const [s,at] of [[rink(22,2,[10,11,13,14]),12],[rink(10,2,[5,11]),15],[rink(22,14,[13,19]),9]]) {
    assert.ok(!blocks(s).includes(at));
    const before = structuredClone(s);
    assert.deepEqual(moves(s,at),[]);
    assert.equal(pick(s,'hard',at),null);
    assert.equal(play(s,moves(s)[0],at),false);
    assert.deepEqual(s,before);
  }
  // 借力可以通过狭窄的通道，企鹅本身不算永久障碍。
  const s = rink(17,12,[10,11,13,14]);
  assert.ok(blocks(s).includes(6));
  assert.ok(play(s,7,6));
});

test('不能斜走或跨行，贴着对手能借力直跳或拐弯，不能跳上冰或吃掉对手', () => {
  assert.deepEqual(moves(rink(10,9)),[5,15,11]);
  const s = rink(17,12,[11]);
  assert.deepEqual(moves(s).sort((a,b)=>a-b),[7,13,16,18,22]);
  assert.equal(play(s,7,7),false);
  assert.equal(play(s,12),false);
  assert.ok(play(s,13,7));
  assert.equal(s.last.via,12);
  assert.equal(s.board[12],'blue');
  assert.equal(s.board[13],'orange');
});

test('两队都能在整行任意一格冲线，最后一步允许借力，胜负锁定', () => {
  for (const [s,to] of [[rink(5,2),0],[rink(7,2),3],[rink(22,17,[],'blue'),21],[rink(20,19,[],'blue'),24]]) {
    const side = s.turn;
    assert.ok(play(s,to));
    assert.equal(s.winner,side);
    assert.deepEqual(moves(s),[]);
    assert.deepEqual(blocks(s),[]);
    assert.equal(pick(s,'easy'),null);
    assert.equal(play(s,1),false);
    assert.equal(Games.resultFor('ice','solo',side),side==='orange'?'win':'hug');
    assert.equal(Games.resultFor('ice','local',side),'win');
    assert.match(Art.finale('ice','win',side),new RegExp(`data-skater="${side}"`));
  }
});

test('相同局面轮到同一队三次才和棋', () => {
  const s = start();
  for (let i=0;i<2;i++) {
    for (const to of [21,1,22,2]) assert.ok(play(s,to));
    assert.equal(s.winner,i===0?null:'draw');
  }
});

test('两种棋盘五档电脑与提示都遵守预放选择，计算不影响实盘，有直接胜着就冲线', () => {
  for (const level of ['easy','normal','hard','master','expert']) {
    for (const size of [5,7]) {
      const s = start(size);
      const before = structuredClone(s);
      for (const fixed of [undefined,'ice',null,blocks(s)[0]]) {
        const [to,block] = pick(s,level,fixed);
        assert.ok(moves(s,block).includes(to));
        if (fixed==='ice') assert.ok(blocks(s).includes(block));
        else if (fixed!==undefined) assert.equal(block,fixed);
      }
      assert.deepEqual(s,before);
    }
    assert.deepEqual(pick(rink(5,3),level),[0,null]);
    assert.deepEqual(pick(rink(22,19,[],'blue'),level),[24,null]);
  }
});

test('对手只差两步时，挑战电脑会截住直道，仍然给双方留路', () => {
  const s = rink(21,14);
  const [to,block] = pick(s,'hard');
  assert.equal(block,19);
  assert.ok(play(s,to,block));
  assert.ok(moves(s).length);
});
