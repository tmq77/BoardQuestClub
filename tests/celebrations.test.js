const test = require('node:test');
const assert = require('node:assert/strict');
const Art = require('../art.js');
const createSounds = require('../sounds.js');

test('同屏对局根据赢家展示五颗连珠、帅或將、对应机队和最后走棋的动物', () => {
  for (const winner of ['b', 'w']) {
    const html = Art.finale('gomoku', 'win', winner);
    assert.equal(html.match(/class="prize-stone"/g).length, 5);
    assert.match(html, new RegExp(`data-stones="${winner}"`));
  }
  assert.match(Art.finale('xiangqi', 'win', 'b'), />將<\/text>/);
  assert.match(Art.finale('xiangqi', 'win', 'r'), />帅<\/text>/);
  for (const side of [0, 1, 2, 3]) {
    assert.match(Art.finale('flight', 'win', side), new RegExp(`data-team="${side}"`));
  }
  for (let rank = 1; rank <= 8; rank++) {
    const html = Art.finale('jungle', 'win', 'r', rank);
    assert.ok(html.includes(Art.animal(rank, 'champion')));
    assert.equal(new Set(html.match(/background-position:[^"]+/g)).size, 3);
  }
});

test('输棋保留爱心抱抱，和棋保留击掌，不出现胜利舞台', () => {
  for (const game of Object.keys(Art.winBeats)) {
    assert.match(Art.finale(game, 'hug'), /class="heart"/);
    assert.match(Art.finale(game, 'draw'), /class="right-arm"/);
    assert.doesNotMatch(Art.finale(game, 'draw'), /prize-stone|drumstick|propeller|champion/);
  }
});

// 记录 Web Audio 的调度时间和起音，不需要音频设备。
function recorder() {
  const notes = [];
  const input = () => ({ setValueAtTime() {}, exponentialRampToValueAtTime() {} });
  function source() {
    const node = {
      connect: next => next, frequency: input(), gain: input(), Q: {},
      start(time) { this.time = time; notes.push(this); },
      stop(time) { this.end = time; },
    };
    node.frequency.setValueAtTime = value => { node.pitch = value; };
    return node;
  }
  const audio = {
    currentTime: 12, sampleRate: 8000, destination: {},
    createOscillator: source, createGain: source, createBiquadFilter: source, createBufferSource: source,
    createBuffer: (_, size) => ({ getChannelData: () => new Float32Array(size) }),
  };
  return { notes, audio, sounds: createSounds(audio, Art.winBeats) };
}

test('每种棋的选棋、开局、走棋和结局音效可区分，获胜音效跟随画面节拍', () => {
  for (const event of ['enter', 'start', 'move', 'win', 'hug', 'draw']) {
    const signatures = new Set();
    for (const [game, beats] of Object.entries(Art.winBeats)) {
      const { notes, audio, sounds } = recorder();
      sounds.play(game, event);
      assert.ok(notes.length);
      assert.ok(notes.every(n => n.time >= audio.currentTime && n.end > n.time && n.end < audio.currentTime + 3));
      if (event === 'win') {
        for (const beat of beats) assert.ok(notes.some(n => n.time === audio.currentTime + beat), game);
      }
      signatures.add(JSON.stringify(notes.map(n => [n.type, n.pitch, n.time, n.end])));
    }
    assert.equal(signatures.size, Object.keys(Art.winBeats).length, event);
  }
});

test('松果奖杯归当局赢家，收租、盖店、拆礼物和走格各有自己的声音', () => {
  for (const side of ['red','blue']) {
    assert.ok(Art.finale('town','win',side).includes(`data-mayor="${side}"`));
    assert.notEqual(Art.townShop(side,1),Art.townShop(side,2));
  }
  const signatures = new Set();
  for (const event of ['trot','build','market','parcel']) {
    const { notes,sounds,audio } = recorder();
    sounds.play('town',event);
    assert.ok(notes.length && notes.every(n=>n.time>=audio.currentTime && n.end>n.time));
    if (event==='build') assert.ok(notes.some(n=>n.time===audio.currentTime+.34));
    signatures.add(JSON.stringify(notes.map(n=>[n.pitch,n.time,n.end])));
    sounds.stop();
    assert.ok(notes.every(n=>n.end===audio.currentTime));
  }
  assert.equal(signatures.size,4);
});

test('同一圈一起发声，不同圈按翻面落地的节拍依次发声', () => {
  const timing = Art.flipTiming;
  const { sounds, notes, audio } = recorder();
  sounds.play('reversi','flip',{ moon:false, waves:3, timing });
  for (let i = 0; i < 3; i++) {
    const when = audio.currentTime + (timing.start + i*timing.step + timing.duration*timing.contact)/1000;
    assert.equal(notes.filter(n => Math.abs(n.time - when) < .0001).length, 1);
  }
  sounds.stop();
  assert.ok(notes.every(n => n.end <= audio.currentTime));
});

test('青蛙连跳时蛙鸣逐渐升高，每一跳只在触水时播放水声', () => {
  let pitch = 0;
  for (let index=0;index<4;index++) {
    const { sounds, notes, audio } = recorder();
    const duration = 490 - index*25;
    sounds.play('halma','pounce',{ side:'g', index, jump:true, duration });
    assert.ok(notes[0].pitch > pitch);
    pitch = notes[0].pitch;
    const splash = notes.filter(n=>!n.pitch);
    assert.equal(splash.length,1);
    assert.ok(Math.abs(splash[0].time - audio.currentTime - duration*.77/1000)<.0001);
  }
});

test('放冰有两次结晶声，滑行和借力跳在落脚时各有一声刹冰声', () => {
  const freeze = recorder();
  freeze.sounds.play('ice','freeze');
  const rings = freeze.notes.filter(n=>!n.pitch).map(n=>n.time);
  assert.deepEqual(rings,[12,12.14,12.21]);
  for (const jump of [false,true]) {
    const { notes,sounds,audio } = recorder();
    const duration = jump ? 680 : 470;
    sounds.play('ice','skate',{side:'orange',duration,jump});
    const skid = notes.filter(n=>!n.pitch);
    const contact = audio.currentTime+duration*.00077;
    assert.deepEqual(skid.map(n=>n.time),[audio.currentTime,contact,contact+.03]);
    assert.equal(notes.some(n=>n.pitch===322),jump);
  }
});

test('只有推出海的螃蟹有落水声，八只蘑菇按转身顺序变色发声', () => {
  for (const out of [false,true]) {
    const { audio,sounds,notes } = recorder();
    sounds.play('crab','scurry',{side:'red',push:2,out,duration:640});
    assert.equal(notes.some(n=>n.pitch===188 && n.time===audio.currentTime+640*.0008),out);
  }
  for (const jump of [false,true]) {
    const { audio,sounds,notes } = recorder();
    const touch = jump ? 435 : 278;
    sounds.play('mushroom','bloom',{side:'red',jump,touch,count:8,step:62});
    for (let i=0;i<8;i++) {
      const t = audio.currentTime+(touch+80+62*i+163)/1000;
      assert.ok(notes.some(n=>n.pitch===587+73*i && Math.abs(n.time-t)<.00001));
    }
  }
});

test('木棋碰撞、跳河、草地吃子、水花与撞机分别发声', () => {
  const events = [['xiangqi','capture'], ['jungle','jump'], ['jungle','capture'], ['jungle','splash'],
    ['flight','roll'], ['flight','hit'], ['flight','land']];
  const sounds = events.map(([game,event]) => {
    const { sounds, notes } = recorder();
    sounds.play(game, event);
    assert.ok(notes.length);
    return notes.map(n => n.pitch).join(',');
  });
  assert.equal(new Set(sounds).size, events.length);
});

test('关音效或提前退出时会取消尚未播出的声音，能正常播放下一局', () => {
  const { sounds, notes, audio } = recorder();
  sounds.play('flight', 'win');
  assert.ok(notes.some(n => n.time > audio.currentTime));
  sounds.stop();
  assert.ok(notes.every(n => n.end <= audio.currentTime));
  sounds.play('jungle', 'splash');
  assert.ok(notes.at(-1).end > audio.currentTime);
});
