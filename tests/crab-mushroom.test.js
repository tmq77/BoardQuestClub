const test = require('node:test');
const assert = require('node:assert/strict');
const { crab, mushroom, resultFor } = require('../games.js');
const Art = require('../art.js');

function scene(game,red,blue,turn='red') {
  const s = game.start();
  s.board.fill(null);
  for (const i of red) s.board[i] = 'red';
  for (const i of blue) s.board[i] = 'blue';
  s.turn = turn;
  s.positions = [];
  if (game===mushroom) s.score = { red:red.length, blue:blue.length };
  return s;
}

test('两座沙岛六向对称，双方相对开局，推下水的目标随岛变化', () => {
  for (const [n,len,total,goal] of [[5,19,5,2],[7,37,9,3]]) {
    const s = crab.start(n), { points } = crab.map(n);
    assert.equal(s.goal,goal);
    assert.equal(points.length,len);
    assert.equal(s.board.filter(v=>v==='red').length,total);
    points.forEach(({near,x,y},i)=>{
      assert.equal(points[len-1-i].x+x,0);
      assert.equal(points[len-1-i].y+y,0);
      if (s.board[i]==='red') assert.equal(s.board[len-1-i],'blue');
      near.forEach((at,d)=>{
        if (at>=0) assert.equal(points[at].near[(d+3)%6],i);
      });
    });
  }
});

test('点队首或队尾整排一起走，二推一不会凭空吃掉蓝蟹', () => {
  const s = scene(crab,[7,8],[9,16]);
  const other = structuredClone(s);
  assert.ok(crab.play(s,7,9));
  assert.ok(crab.play(other,8,9));
  assert.deepEqual(s.board,other.board);
  assert.deepEqual(s.board.slice(7,12),[null,'red','red','blue',null]);
  assert.deepEqual(s.last.chain,[7,8,9]);
  assert.equal(s.last.out,false);
  assert.equal(s.score.red,0);
  assert.equal(s.turn,'blue');
});

test('平手、以少推多、对手身后还有己方、己方出界都不能推', () => {
  for (const [red,blue,from,to] of [
    [[8],[9],8,9], [[7,8],[9,10],7,9], [[8],[9,10],8,9],
    [[7,8,10],[9],8,9], [[10,11],[7],10,-1], [[7,8],[9],7,10],
  ]) {
    const s = scene(crab,red,blue);
    const before = structuredClone(s);
    assert.equal(crab.play(s,from,to),false);
    assert.deepEqual(s,before);
  }
});

test('三推二只有最外侧一只落水，蓝队也能得分，达到目标即锁定', () => {
  for (const side of ['red','blue']) {
    const red = side==='red' ? [7,8,9] : [10,11], blue = side==='blue' ? [7,8,9] : [10,11];
    const s = scene(crab,red,blue,side);
    s.score[side] = 1;
    const best = crab.pick(s,'expert');
    assert.ok(crab.play(s,...best));
    assert.equal(s.last.out,true);
    assert.equal(s.last.push,2);
    assert.equal(s.board[11],s.turn);
    assert.equal(s.score[side],2);
    assert.equal(s.winner,side);
    assert.deepEqual(crab.moves(s),[]);
    assert.equal(crab.pick(s,'easy'),null);
    assert.equal(crab.play(s,11,10),false);
  }
});

test('涨潮时按分数结算，平分打平，三次重复也会结束', () => {
  for (const score of [0,1]) {
    const s = crab.start();
    s.score.blue = score;
    s.tide = 1;
    assert.ok(crab.play(s,16,9));
    assert.equal(s.winner,score?'blue':'draw');
  }
  const s = scene(crab,[16],[0]);
  for (const [a,b] of [[16,17],[0,1],[17,16],[1,0],[16,17],[0,1],[17,16],[1,0],[16,17]]) {
    assert.ok(crab.play(s,a,b));
  }
  assert.equal(s.winner,'draw');
});

test('蘑菇对角开局，一格长出新蘑菇，隔两格跳走，允许越过棋子', () => {
  for (const size of [5,7]) {
    const s = mushroom.start(size);
    assert.deepEqual(s.score,{red:2,blue:2});
    const i = size*(size-1);
    const options = mushroom.moves(s,i);
    assert.equal(options.filter(a=>!a.jump).length,3);
    assert.equal(options.filter(a=>a.jump).length,5);
    assert.ok(mushroom.play(s,i,i-size+1));
    assert.equal(s.board[i],'red');
    assert.equal(s.score.red,3);
  }
  const s = scene(mushroom,[20,16],[0,24]);
  assert.ok(mushroom.play(s,20,12));
  assert.equal(s.last.jump,true);
  assert.equal(s.board[16],'red');
  assert.equal(s.board[20],null);
  assert.equal(s.board[12],'red');
  assert.equal(s.score.red,2);
});

test('一次最多同化相邻八只，外围不连锁，计数守恒', () => {
  const around = [6,7,8,11,13,16,17,18];
  const s = scene(mushroom,[22],[0,...around]);
  assert.ok(mushroom.play(s,22,12));
  assert.deepEqual(s.last.changed,around);
  assert.deepEqual(s.score,{red:9,blue:1});
  assert.equal(s.board[0],'blue');
  assert.ok(around.every(i=>s.board[i]==='red'));
  assert.equal(s.winner,null);
});

test('蘑菇没地方下自动让过，最后一只变色或满盘立即结算', () => {
  const s = scene(mushroom,[1,2,5,6,7,10,11,18],[0]);
  assert.ok(mushroom.play(s,18,12));
  assert.equal(s.turn,'red');
  assert.equal(s.passed,'blue');
  assert.equal(s.winner,null);
  assert.ok(mushroom.play(s,1,3));
  assert.equal(s.passed,null);
  assert.equal(s.turn,'blue');
  const last = scene(mushroom,[0],[12]);
  assert.ok(mushroom.play(last,0,6));
  assert.equal(last.winner,'red');
  assert.deepEqual(mushroom.moves(last),[]);
  const full = scene(mushroom,Array.from({length:23},(_,i)=>i+1),[0]);
  assert.ok(mushroom.play(full,23,24));
  assert.equal(full.winner,'red');
  assert.deepEqual(full.score,{red:24,blue:1});
});

test('蘑菇连跳四十手按数量结算，繁殖会重置计数，重复局面判和', () => {
  const s = mushroom.start();
  s.quiet = 39;
  assert.ok(mushroom.play(s,20,10));
  assert.equal(s.winner,'draw');
  const t = mushroom.start();
  t.quiet = 39;
  assert.ok(mushroom.play(t,20,15));
  assert.equal(t.quiet,0);
  const u = scene(mushroom,[20],[4]);
  for (const [a,b] of [[20,10],[4,14],[10,20],[14,4],[20,10],[4,14],[10,20],[14,4],[20,10]]) {
    assert.ok(mushroom.play(u,a,b));
  }
  assert.equal(u.winner,'draw');
});

for (const [id,g] of Object.entries({crab,mushroom})) {
  test(`${id} 拒绝非法输入，提示只推荐所选棋子，五档电脑在两种尺寸上试算不改实盘`,()=>{
    assert.throws(()=>g.start(6),RangeError);
    for (const size of [5,7]) {
      const s = g.start(size);
      const before = structuredClone(s);
      const {from,to} = g.moves(s)[0];
      for (const args of [[from,from],[-1,to],[from,0],[0,to],[from,100],[String(from),to],[from,String(to)],[null,to]]) {
        assert.equal(g.play(s,...args),false);
      }
      assert.equal(g.pick(s,'normal',0),null);
      for (const level of ['easy','normal','hard','master','expert']) {
        const [a,b] = g.pick(s,level,from);
        assert.equal(a,from);
        assert.ok(g.moves(s,a).some(m=>m.to===b));
      }
      assert.deepEqual(s,before);
    }
  });

  test(`${id} 电脑获胜给抱抱，同屏获胜让对应颜色的主角登场`,()=>{
    assert.equal(resultFor(id,'solo','blue'),'hug');
    for (const side of ['red','blue']) {
      assert.equal(resultFor(id,'local',side),'win');
      assert.ok(Art.finale(id,'win',side).includes(`data-${id}="${side}"`));
    }
  });
}
