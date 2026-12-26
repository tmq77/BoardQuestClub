const test = require('node:test');
const assert = require('node:assert/strict');
const { town, resultFor } = require('../games.js');
const Art = require('../art.js');

function arrive(pos,dice,options={}) {
  const s = town.start();
  Object.assign(s.red,{pos},options);
  assert.ok(town.roll(s,dice));
  assert.ok(town.land(s,()=>.45));
  return s;
}

test('两种局长共用五十六格环岛，松果和店铺各归各家',()=>{
  for (const n of [10,16]) {
    const s = town.start(n);
    assert.equal(s.limit,n);
    assert.equal(s.lots.length,56);
    assert.notEqual(s.red,s.blue);
    assert.equal(town.score(s,'red'),12);
    assert.equal(town.score(s,'blue'),12);
    assert.equal(s.turn,'red');
  }
  assert.throws(()=>town.start(0),RangeError);
});
test('环岛只拐四次弯，手机和平板都从左下角顺时针走完一圈',()=>{
  for (const [w,h] of [[320,720],[768,1024],[800,800],[1024,768],[844,390],[2550,1350],[390,844],[280,960]]) {
    const {cols,rows,cells}=town.route(w,h);
    assert.equal(cells.length,town.places.length);
    assert.equal(2*(cols+rows)-4,cells.length);
    assert.equal(new Set(cells.map(c=>`${c.x}/${c.y}`)).size,cells.length);
    assert.deepEqual(cells[0],{x:0,y:rows-1,dir:'up'});
    const delta={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
    const bends=[];
    for(const [i,c] of cells.entries()) {
      const next=cells[town.advance(i,1)];
      assert.ok(c.x>=0&&c.x<cols&&c.y>=0&&c.y<rows);
      assert.ok(c.x===0||c.y===0||c.x===cols-1||c.y===rows-1);
      assert.deepEqual([next.x-c.x,next.y-c.y],delta[c.dir]);
      if(c.dir!==next.dir) bends.push(next.dir);
    }
    assert.deepEqual(bends,['right','down','left','up']);
  }
});

test('单圈布局尽量用满短边，保留至少八列八行给小屏中央的操作区',()=>{
  for(const [width,height] of [[369,815],[824,363],[988,725],[730,980],[320,480],[1280,720],[700,700]]) {
    const {cols,rows}=town.route(width,height);
    assert.ok(cols>=8 && rows>=8);
    const size=Math.min(width/cols,height/rows);
    for(let across=8;across<=22;across++) {
      assert.ok(size>=Math.min(width/across,height/(30-across)));
    }
  }
});

test('十四条街各有三块不同的地，走到旧地图尽头不提前领钱',()=>{
  const kit=Art.townKit();
  for (const name of new Set(town.places)) assert.ok(kit.includes(`id="tc-${name}"`),name);
  for (let i=0;i<town.places.length;i++) {
    assert.equal(['gate','fair','gift'].includes(town.places[i]),i%4===0);
  }
  assert.equal(town.places.filter(p=>p==='gift').length,7);
  assert.equal(town.places.filter(p=>p==='fair').length,6);
  assert.equal(new Set(town.places.filter(p=>!['gate','gift','fair'].includes(p))).size,42);
  for(let i=1;i<town.places.length;i++) {
    if(i%4===0) continue;
    const s=arrive(i-1,1);
    assert.equal(s.red.pos,i);
    assert.equal(s.last.pass,0);
    assert.ok(town.offer(s,true));
    assert.equal(s.lots[i].side,'red');
    assert.equal(s.red.cash,8);
  }
  assert.equal(arrive(15,1).last.type,'fair');
  assert.equal(arrive(15,5).last.type,'gift');
  assert.equal(arrive(23,1).last.type,'fair');
  assert.equal(arrive(23,1).last.pass,0);
  assert.equal(arrive(39,1).last.type,'fair');
  assert.equal(arrive(39,1).last.pass,0);
});

test('电脑按五十六格计算六步内的摊位，能选中魔法街和跨过起点的地块',()=>{
  const s=town.start();
  s.round=7;
  s.lots[1]={side:'red',level:1};
  s.lots[50]={side:'red',level:1};
  s.blue.pos=47;
  assert.deepEqual(town.pick(s,'hard'),{action:'build',at:50});
  s.blue.pos=54;
  assert.deepEqual(town.pick(s,'hard'),{action:'build',at:1});
});

test('拒绝连掷、越步买地、重复结算和未落地就换手',()=>{
  const s = town.start(), before = structuredClone(s);
  for (const die of [0,1.5,-1,'2',7,null]) assert.equal(town.roll(s,die),false);
  assert.equal(town.land(s),false);
  assert.equal(town.offer(s,true),false);
  assert.equal(town.finish(s),false);
  assert.deepEqual(s,before);
  assert.ok(town.roll(s,2));
  assert.equal(town.roll(s,4),false);
  assert.equal(town.finish(s),false);
  assert.ok(town.land(s));
  assert.equal(town.land(s),false);
  assert.equal(town.finish(s),false);
  assert.equal(town.offer(s,1),false);
  assert.ok(town.offer(s,false));
  assert.equal(town.offer(s,true),false);
  assert.equal(s.red.cash,12);
  assert.equal(s.lots[2],null);
  assert.ok(town.finish(s));
  assert.equal(town.finish(s),false);
  assert.equal(s.turn,'blue');
});
test('走过起点先领五颗再买地，正好到起点只发一次，钱不够自动路过',()=>{
  const s = arrive(54,3,{cash:0});
  assert.equal(s.red.cash,5);
  assert.equal(s.phase,'offer');
  assert.ok(town.offer(s,true));
  assert.equal(s.red.cash,1);
  assert.deepEqual(s.lots[1],{side:'red',level:1});
  assert.equal(town.score(s,'red'),4);
  assert.equal(s.last.pass,5);
  const gate = arrive(52,4);
  assert.equal(gate.red.cash,17);
  assert.equal(gate.phase,'report');
  const poor = arrive(1,2,{cash:3});
  assert.equal(poor.last.type,'save');
  assert.equal(town.offer(poor,true),false);
});
test('小摊收两颗，商店收五颗，同格共存，付租不会欠债',()=>{
  for(const [level,cash,rent] of [[1,12,2],[2,8,5],[2,3,3],[1,0,0]]) {
    const s = town.start();
    s.red.cash = cash;
    s.blue.pos = 3;
    s.lots[3] = {side:'blue',level};
    town.roll(s,3); town.land(s);
    assert.equal(s.red.pos,s.blue.pos);
    assert.equal(s.red.cash,cash-rent);
    assert.equal(s.blue.cash,12+rent);
    assert.equal(s.phase,'report');
    assert.equal(s.last.type,'rent');
  }
});
test('掷骰前只能升级一次自己的小摊，回店加二，升级以后不能重复盖',()=>{
  const s = town.start();
  s.lots[1] = {side:'red',level:1};
  s.lots[2] = {side:'red',level:1};
  s.lots[3] = {side:'blue',level:1};
  for (const bad of [0,3,-1,1.1,'1',17]) assert.ok(!town.build(s,bad));
  s.red.cash=3;
  assert.ok(!town.build(s,1));
  s.red.cash=12;
  assert.ok(town.build(s,1));
  assert.equal(s.lots[1].level,2);
  assert.equal(town.score(s,'red'),17);
  assert.ok(!town.build(s,2));
  town.roll(s,1);town.land(s);
  assert.equal(s.red.cash,10);
  town.finish(s);town.roll(s,4);
  assert.ok(!town.build(s,3));
  town.land(s);town.finish(s);
  assert.ok(!town.build(s,1));
  assert.ok(town.build(s,2));
});
test('礼物可开出松果或免租券，免租券用一次，不会叠加',()=>{
  for(const [rng,shield,amount] of [[0,false,0],[0,true,3],[.5,false,5],[.99,false,3]]) {
    const s = town.start();
    s.red.shield = shield;
    town.roll(s,4);
    town.land(s,()=>rng);
    assert.equal(s.red.cash,12+amount);
    assert.equal(s.red.shield,rng===0);
    assert.ok(!town.land(s));
    if (!amount) {
      town.finish(s);town.roll(s,2);town.land(s);town.offer(s,false);town.finish(s);
      s.lots[6]={side:'blue',level:2};
      town.roll(s,2);town.land(s);
      assert.equal(s.last.type,'free');
      assert.equal(s.red.shield,false);
      assert.equal(s.red.cash,12);
      assert.equal(s.blue.cash,12);
    }
  }
});
test('丰收集市按土地块数发放，商店也只算一块',()=>{
  const s = town.start();
  s.lots[1]={side:'red',level:2};
  s.lots[2]={side:'red',level:1};
  s.lots[5]={side:'blue',level:1};
  s.red.pos=4;
  town.roll(s,4);town.land(s);
  assert.equal(s.last.type,'fair');
  assert.equal(s.red.cash,16);
});
test('最后一轮两队走完才结算，计入摊店，和局与输赢锁定',()=>{
  for (const [cash,expected] of [[8,'red'],[10,'blue'],[9,'draw']]) {
    const s=town.start();
    s.round=s.limit;s.blue.cash=cash;
    s.lots[9]={side:'blue',level:1};
    town.roll(s,1);town.land(s);town.offer(s,false);town.finish(s);
    assert.equal(s.winner,null);
    assert.equal(s.turn,'blue');
    town.roll(s,1);town.land(s);
    assert.equal(town.pick(s,'hard').action,'skip');
    town.offer(s,false);town.finish(s);
    assert.equal(s.winner,expected);
    assert.equal(town.pick(s,'hard'),null);
    assert.ok(!town.finish(s)&&!town.roll(s,4)&&!town.build(s,9));
    assert.equal(resultFor('town','solo',s.winner),expected==='blue'?'hug':expected==='red'?'win':'draw');
  }
});
test('两种局长三档电脑只走合法步骤，试算无副作用，不透支，轮数相同',()=>{
  for(const n of [10,16]) for(const level of ['easy','normal','hard']) {
    const s = town.start(n);
    let turns = 0;
    while (!s.winner && turns<2*n) {
      const before=structuredClone(s),pick=town.pick(s,level);
      assert.deepEqual(s,before);
      if(pick.action==='build') {
        assert.ok(town.build(s,pick.at));
        assert.equal(town.pick(s,level).action,'roll');
      } else assert.equal(pick.action,'roll');
      assert.ok(town.roll(s,(turns*5)%6+1));
      assert.ok(town.land(s));
      if(s.phase==='offer')assert.ok(town.offer(s,town.pick(s,level).action==='buy'));
      assert.ok(town.finish(s));
      assert.ok(s.red.cash>=0&&s.blue.cash>=0);
      turns++;
    }
    assert.equal(turns,2*n);
    assert.ok(s.winner);
  }
});
