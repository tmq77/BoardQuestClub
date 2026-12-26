const test = require('node:test');
const assert = require('node:assert/strict');
const { gomoku, xiangqi, jungle, reversi, halma, ice, crab, mushroom, flight, town } = require('../games.js');

const levels = ['normal','hard'];
function choose(game, state, level, only) {
  const before = structuredClone(state);
  const move = game.pick(state,level,only);
  assert.deepEqual(state,before);
  return move;
}

function five(black,white) {
  const s = gomoku.start();
  for (const i of black) s.board[i] = 'b';
  for (const i of white) s.board[i] = 'w';
  s.turn = 'w';
  return s;
}

test('五子棋在黑棋连到第四颗之前就拦，第三颗先下在两头也能补掉中间的缺口', () => {
  for (const level of levels) {
    const line = [109,110,111,112];
    for (const [i,blocks] of [[0,[109,113]],[1,[110]],[2,[111]],[3,[108,112]]]) {
      const three = line.filter((_,j)=>i!==j);
      for (const pair of [[126,142],[126,156],[142,156]]) {
        assert.ok(blocks.includes(choose(gomoku,five(three,pair),level)));
      }
    }
    assert.ok([108,113].includes(choose(gomoku,five(line,[126,142,156]),level)));
  }
});

test('五子棋宁可拦活三也不贪单头四，横竖和两种斜线都要防', () => {
  for (const level of levels) {
    for (const [start,step] of [[16,1],[16,15],[16,16],[28,14]]) {
      const s = five([start,start+step,start+2*step,109],[110,111,112]);
      assert.equal(choose(gomoku,s,level),start+3*step);
    }
  }
});

test('五子棋优先卡住远处的双活三交点，两条线都有缺口也要看见', () => {
  for (const level of levels) {
    for (const black of [[47,49,33,63],[46,49,18,63]]) {
      const s = five(black,[111,112,218]);
      assert.equal(choose(gomoku,s,level),48);
    }
  }
});

test('五子棋能补断四、能先赢，终局不再选点', () => {
  for (const level of levels) {
    const s = five([16,17,19,20],[109,110,112]);
    assert.equal(choose(gomoku,s,level),18);
    s.board[113] = 'w';
    assert.equal(choose(gomoku,s,level),111);
    assert.ok(gomoku.play(s,111));
    assert.equal(s.winner,'w');
    assert.equal(choose(gomoku,s,level),null);
  }
});

test('五子棋能直接造出两处胜点时，不会被另一边攻守兼备的冲四吸引', () => {
  const s = five([109,68,83,98,0,207,210,200,185],[16,17,18,110,111,112,81,97]);
  for (const level of levels) {
    assert.equal(choose(gomoku,s,level),19);
    for (const block of [15,20]) {
      const t = structuredClone(s);
      assert.ok(gomoku.play(t,19) && gomoku.play(t,block));
      assert.ok(gomoku.play(t,choose(gomoku,t,level)));
      assert.equal(t.winner,'w');
    }
  }
});

test('五子棋挑战会截断连续冲四，防止黑棋在 137 造出两个胜点', () => {
  const s = five([112,98,126,124,123,95,155,107,138,51,153,169],
    [96,70,140,110,125,170,81,139,66,167,168]);
  // 白棋若只顾右侧的 154，黑棋可以沿 93、79、121 连续逼挡，最后在 137 双杀。
  for (const attack of [93,79,121,137]) {
    assert.ok(gomoku.play(s,choose(gomoku,s,'hard')));
    if (s.board[attack]==='w') return;
    assert.ok(gomoku.play(s,attack));
  }
  assert.ok(s.board[105]==='w' || s.board[185]==='w');
});

function replay(game, moves) {
  const s = game.start();
  for (const move of moves) assert.ok(game.play(s,...move));
  return s;
}

test('象棋不拿车换有车保护的炮，被指定的提示棋子也会避开陷阱', () => {
  for (const level of levels) {
    const s = xiangqi.start();
    s.board.fill(null);
    s.turn = 'b';
    Object.assign(s.board,{ 4:'bk',86:'rk',28:'br',37:'rc',46:'rr' });
    for (const only of [undefined,28]) {
      const move = choose(xiangqi,s,level,only);
      if (only) assert.equal(move[0],only);
      assert.notDeepEqual(move,[28,37]);
      assert.ok(xiangqi.play(structuredClone(s),...move));
    }
  }
});

test('斗兽棋不为吃狮子放空兽穴，提前调猫守住陷阱', () => {
  for (const level of levels) {
    const s = jungle.start();
    s.board.fill(null);
    s.turn = 'b';
    Object.assign(s.board,{ 8:'b2',17:'r8',48:'b8',47:'r7' });
    assert.deepEqual(choose(jungle,s,level),[8,9]);
    assert.ok(jungle.play(s,8,9) && jungle.play(s,17,10));
    assert.deepEqual(choose(jungle,s,level),[9,10]);
  }
});

test('日月翻翻棋有安全落点时不为多翻几颗送出空角', () => {
  for (const level of levels) {
    const s = replay(reversi,[[8],[9],[16],[23],[27],[26],[32],[7],[2]]);
    const at = choose(reversi,s,level);
    assert.ok(reversi.play(s,at));
    assert.ok(!reversi.moves(s).some(i=>[0,5,30,35].includes(i)));
  }
});

test('中国跳棋不白送对手一条能连跳六排的桥', () => {
  const { points } = halma.map(6);
  for (const level of levels) {
    const s = replay(halma,[[70,62],[2,10],[71,61],[1,9],[69,52],[3,20],[62,43]]);
    assert.ok(halma.play(s,...choose(halma,s,level)));
    assert.ok(halma.moves(s).every(([from,to])=>points[from].y-points[to].y<6));
  }
});

test('冰块封路棋算清借力跳，能在下一手冲线时不为绕路封冰错过机会', () => {
  for (const level of levels) {
    const s = ice.start();
    s.turn = 'blue';
    s.stock.orange = 0;
    s.board.fill(null);
    s.board[5] = 'ice';
    s.board[11] = 'blue';
    s.board[21] = 'orange';
    assert.ok(ice.play(s,...choose(ice,s,level)));
    for (const reply of ice.moves(s)) {
      const next = structuredClone(s);
      assert.ok(ice.play(next,reply));
      assert.ok(ice.moves(next).some(i=>i>=20));
    }
  }
});

test('推推棋和蘑菇大作战有退路时，不让对手下一步直接赢', () => {
  const cases = [
    [crab,[[13,15],[0,9],[17,13],[4,6],[18,9],[2,11],[9,10],[5,9],[16,17],[1,2],[17,6]]],
    [mushroom,[[4,12],[0,6],[20,15],[12,1],[15,5]]],
  ];
  for (const [game,moves] of cases) for (const level of levels) {
    const s = replay(game,moves);
    assert.ok(game.play(s,...choose(game,s,level)));
    for (const {from,to} of game.moves(s)) {
      const reply = structuredClone(s);
      assert.ok(game.play(reply,from,to));
      assert.notEqual(reply.winner,'red');
    }
  }
});

test('飞行棋进阶会在同样远的落点里选能撞机的，挑战会让有危险的飞机先飞出包围', () => {
  const s = flight.start();
  s.planes[2] = [2,10,-2,-2];
  s.planes[0][0] = 37;
  assert.ok(flight.roll(s,1));
  for (const level of levels) assert.equal(choose(flight,s,level),1);
  s.planes[0][0] = 30;
  // 红队在外圈第 30 格，下一掷 6 能撞到停在第 36 格的飞机。
  assert.equal(choose(flight,s,'hard'),1);
});

test('松果小富翁不把钱花在来不及收租的商店上，免租券也要考虑', () => {
  const s = town.start();
  s.round = 9;
  s.red.cash = 10;
  s.lots[1] = { side:'red',level:1 };
  s.blue.pos = 20;
  for (const level of levels) assert.equal(choose(town,s,level).action,'roll');
  s.blue.pos = 55;
  s.blue.shield = true;
  for (const level of levels) assert.equal(choose(town,s,level).action,'roll');
});
