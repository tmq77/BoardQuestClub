// 使用同一个 Web Audio 时钟安排短音效。提前离开结算画面时，未响的节拍也要取消。
function createSounds(audio, winBeats) {
  const active = new Set();
  let noise;

  function stop() {
    for (const source of active) source.stop(audio.currentTime);
    active.clear();
  }

  function envelope(source, input, at, duration, volume, attack) {
    const gain = audio.createGain();
    gain.gain.setValueAtTime(.0001, at);
    gain.gain.exponentialRampToValueAtTime(volume, at + attack);
    gain.gain.exponentialRampToValueAtTime(.0001, at + duration);
    input.connect(gain).connect(audio.destination);
    active.add(source);
    source.onended = () => active.delete(source);
    source.start(at);
    source.stop(at + duration);
  }

  function tone(at, hz, duration, volume, end = hz, wave = 'sine') {
    const oscillator = audio.createOscillator();
    oscillator.type = wave;
    oscillator.frequency.setValueAtTime(hz, at);
    if (end !== hz) oscillator.frequency.exponentialRampToValueAtTime(end, at + duration * .56);
    envelope(oscillator, oscillator, at, duration, volume, Math.min(.009, duration * .06));
  }

  // 一小段白噪声经过不同的带通滤波，分别做成风声、木头敲击和鼓面触感。
  function air(at, from, to, duration, volume, attack = .003) {
    if (!noise) {
      noise = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
      const samples = noise.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    }
    const source = audio.createBufferSource();
    source.buffer = noise;
    const filter = audio.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 1.2;
    filter.frequency.setValueAtTime(from, at);
    filter.frequency.exponentialRampToValueAtTime(to, at + duration * .74);
    source.connect(filter);
    envelope(source, filter, at, duration, volume, attack);
  }

  function bell(at, hz) {
    tone(at, hz, .42, .072);
    tone(at, hz * 2.61, .16, .016);
    tone(at, hz * 1.004, .37, .024);
  }

  function wood(at, hz) {
    air(at, 2300, 840, .055, .13);
    tone(at, hz, .13, .105, hz * .7, 'triangle');
    tone(at, hz * 1.67, .074, .06, hz);
  }

  function drum(at, pitch) {
    air(at, 1500, 260, .095, .16);
    tone(at, 276 * pitch, .34, .135, 94 * pitch);
    tone(at, 427 * pitch, .16, .061, 230 * pitch, 'triangle');
  }

  function chirp(at, hz) {
    tone(at, hz, .16, .063, hz * 1.68);
    tone(at + .085, hz * 1.5, .19, .051, hz * 1.14);
  }

  function whoosh(at, duration) {
    air(at, 320, 2350, duration, .24, duration * .25);
    tone(at, 235, duration, .036, 755, 'triangle');
  }

  // 短促的气泡声配合落子。多条线同时翻面时，每一圈只响一次。
  function bubble(at, hz) {
    tone(at, hz * .49, .13, .12, hz);
    tone(at + .032, hz * 1.52, .215, .041, hz * 1.7);
  }

  function flip(now, { moon, waves, timing }) {
    const hz = moon ? 568 : 692;
    bubble(now + .14, hz * .73);
    for (let i = 0; i < waves; i++) {
      const launch = now + (timing.start + timing.step*i)/1000;
      const touch = launch + timing.duration*timing.contact/1000;
      air(launch, 480, 2230, .29, .093, .074);
      tone(launch, 345 + i*55, .26, .043, 760 + i*55);
      bubble(touch, hz * (1 + i*.18));
    }
  }

  function croak(at, pitch) {
    // 连续的小脉冲模拟鼓起的声囊，起跳时先扬后落。
    tone(at, 265*pitch, .155, .069, 455*pitch, 'triangle');
    for (let i=0; i<5; i++) {
      const hz = [213,271,322,314,249][i] * pitch;
      const t = at + .018 + i*.029;
      tone(t, hz, .071, .052, hz*.92, 'triangle');
      tone(t, hz*2.1, .089, .036, hz*2.45);
      tone(t, hz*3.33, .052, .022, hz*3.02);
    }
  }

  function pounce(at, { side, index, jump, duration }) {
    const pitch = (side === 'p' ? 1.19 : 1) * (1 + Math.min(5,index)*.095);
    const landing = at + duration*.00077;
    if (jump) croak(at + .046, pitch);
    else tone(at, 410*pitch, .142, .082, 650*pitch);
    air(landing, 2200, 550, .132, .14);
    tone(landing, 308*pitch, .18, .083, 160*pitch);
    tone(landing+.04, 566*pitch, .11, .053, 1020*pitch);
  }

  function crystal(at, pitch) {
    tone(at, 928*pitch, .36, .065, 920*pitch);
    tone(at, 1473*pitch, .24, .037);
    tone(at, 2530*pitch, .132, .018);
    air(at, 5100, 2300, .075, .09);
  }

  function skate(at, { jump, duration, side }) {
    const pitch = side === 'blue' ? .81 : 1;
    const touch = at + duration*.00077;
    air(at, 940, 3820, duration*.00081, .19, .085);
    if (jump) tone(at+.05, 322*pitch, .34, .067, 1230*pitch);
    air(touch, 3600, 880, .13, .14);
    tone(touch, 315*pitch, .14, .082, 186*pitch);
    crystal(touch+.03,jump ? pitch*1.32 : pitch);
  }

  function snip(at,pitch) {
    for (const delay of [0,.049]) {
      air(at+delay,4300,1600,.045,.18);
      tone(at+delay,1240*pitch,.052,.067,665*pitch,'triangle');
      tone(at+delay,665*pitch,.072,.053,332*pitch);
    }
  }

  function spore(at,pitch) {
    tone(at,174*pitch,.21,.092,610*pitch);
    tone(at+.024,511*pitch,.109,.042,845*pitch,'triangle');
    tone(at+.06,855*pitch,.18,.028,809*pitch);
  }

  function surf(at) {
    air(at,3820,440,.54,.26,.049);
    tone(at,188,.24,.089,84);
    for (let i=0;i<4;i++) tone(at+i*.047,390+i*90,.12,.055,840+i*170);
  }

  function scurry(at,{side,push,out,duration}) {
    const pitch = side==='blue' ? .87 : 1;
    snip(at,pitch);
    air(at+.09,1830,730,duration*.00056,.128,.081);
    if (push) {
      tone(at+.17,201*pitch,.2,.13,88*pitch,'triangle');
      snip(at+.227,.76*pitch);
    }
    if (out) surf(at+duration*.0008);
    else air(at+duration*.00074,1170,460,.095,.21);
  }

  function bloom(at,{side,jump,touch,step,count}) {
    const pitch = side==='blue' ? .87 : 1;
    const land = at+touch/1000;
    if (jump) tone(at,250*pitch,.38,.068,1060*pitch);
    else air(at,430,2640,.22,.14,.04);
    spore(land,pitch);
    for (let i=0;i<count;i++) {
      const turn = land+(.08+i*step/1000)+.163;
      const hz = (587+i*73)*pitch;
      tone(turn,hz,.165,.065,hz*1.13);
      tone(turn,hz*2.02,.117,.019);
    }
  }

  function coin(at,pitch=1) {
    tone(at,1235*pitch,.19,.061,1310*pitch);
    tone(at+.035,1850*pitch,.23,.023,1900*pitch);
    air(at,3400,1850,.047,.044);
  }

  function hammer(at) {
    wood(at,348);
    wood(at+.14,515);
    coin(at+.34,1.06);
  }

  const voices = {
    town: coin,
    crab: snip,
    mushroom: spore,
    ice: crystal,
    halma: (at, pitch) => croak(at, pitch),
    reversi: (at, pitch) => bubble(at, 792 * pitch),
    gomoku: (at, pitch) => bell(at, 880 * pitch),
    xiangqi: (at, pitch) => wood(at, 575 * pitch),
    flight: (at, pitch) => tone(at, 415 * pitch, .25, .063, 830 * pitch, 'triangle'),
    jungle: (at, pitch) => chirp(at, 690 * pitch),
  };

  function win(game, now) {
    const beats = winBeats[game].map(offset => now + offset);
    if (game === 'town') {
      wood(beats[0],453);
      wood(beats[1],587);
      tone(beats[2],358,.37,.08,991);
      coin(beats[3],1.21);
      for (let i=1;i<=5;i++) coin(beats[3]+i*.17,.8+i*.07);
    } else if (game === 'crab') {
      surf(beats[0]);
      snip(beats[1],.85);
      tone(beats[2],437,.32,.065,1175);
      bell(beats[3],1308);
      snip(beats[3]+.24,1.19);
    } else if (game === 'mushroom') {
      spore(beats[0],.86);
      spore(beats[1],1.12);
      air(beats[2],420,2200,.32,.21,.06);
      spore(beats[2],.62);
      spore(beats[3],1.41);
      tone(beats[3],1536,.76,.042);
    } else if (game === 'ice') {
      air(beats[0], 700, 4220, .68, .21, .21);
      tone(beats[0], 293, .47, .042, 965);
      air(beats[1], 3500, 680, .17, .183);
      tone(beats[1], 332, .22, .104, 162);
      crystal(beats[2], 1.1);
      crystal(beats[3], 1.46);
      tone(beats[3], 678, .78, .045);
    } else if (game === 'halma') {
      beats.forEach((at,i) => croak(at,[.83,1.16,1.4,1][i]));
      air(beats[2], 1820, 630, .21, .17);
      bubble(beats[3]+.12, 1030);
      bubble(beats[3]+.26, 1360);
    } else if (game === 'gomoku') {
      beats.forEach((at, i) => bell(at, [587, 735, 882, 1175, 1470][i]));
      tone(beats[4] + .08, 1764, .59, .03);
    } else if (game === 'reversi') {
      air(beats[0], 460, 2150, .63, .15, .14);
      tone(beats[0], 230, .53, .073, 1140);
      bubble(beats[1], 960);
      bubble(beats[2], 690);
      bubble(beats[3], 1290);
      tone(beats[3], 1660, .74, .038, 1700);
    } else if (game === 'xiangqi') {
      beats.forEach((at, i) => drum(at, [1, 1.22, .88][i]));
      const gong = beats[2];
      air(gong, 3300, 1450, .43, .11);
      [365, 543, 780, 1110].forEach((hz, i) => tone(gong, hz, 1.1 - .14*i, .063/(i+1), hz * .97));
    } else if (game === 'flight') {
      whoosh(beats[0], .93);
      for (let i = 0; i < 10; i++) tone(beats[0] + i*.063, 143 + i*14, .09, .052, 102 + i*10, 'triangle');
      tone(beats[1], 660, .38, .075, 990, 'triangle');
      tone(beats[1] + .14, 1320, .53, .056);
    } else {
      beats.slice(0, 3).forEach((at, i) => {
        tone(at, 450 - i*48, .16, .12, 154 + i*31);
        air(at, 1520, 410, .13, .12);
      });
      chirp(beats[3], 815);
      chirp(beats[3] + .19, 1050);
      bell(beats[3] + .3, 1280);
    }
  }

  function play(game, event, reply = false) {
    const now = audio.currentTime;
    const voice = voices[game] || voices.gomoku;
    const pitch = reply ? .82 : 1;
    switch (event) {
      case 'enter': voice(now, 1); voice(now + .12, 1.25); break;
      case 'select': voice(now, 1.18); break;
      case 'start': voice(now, .8); voice(now + .11, 1.06); voice(now + .23, 1.42); break;
      case 'flip': flip(now, reply); break;
      case 'pounce': pounce(now, reply); break;
      case 'market':
        coin(now,pitch);
        coin(now+.105,pitch*1.26);
        break;
      case 'build': hammer(now); break;
      case 'trot':
        tone(now,reply?434:572,.114,.066,278,'triangle');
        air(now,1480,597,.05,.049);
        break;
      case 'parcel':
        air(now,589,3900,.29,.12,.065);
        coin(now+.19,.9); coin(now+.32,1.26);
        break;
      case 'scurry': scurry(now,reply); break;
      case 'bloom': bloom(now,reply); break;
      case 'spore': spore(now,1.26*pitch); break;
      case 'surf': surf(now); break;
      case 'freeze':
        air(now, 540, 4730, .29, .15, .065);
        tone(now, 450, .19, .035, 1580);
        crystal(now+.14, .86);
        crystal(now+.21, 1.32);
        break;
      case 'skate': skate(now, reply); break;
      case 'move':
        if (game === 'town' || game === 'crab' || game === 'mushroom') voice(now,pitch);
        else if (game === 'ice') crystal(now,pitch);
        else if (game === 'halma') croak(now, pitch);
        else if (game === 'reversi') bubble(now, 692 * pitch);
        else if (game === 'gomoku') {
          tone(now, 1030 * pitch, .14, .087, 940 * pitch);
          tone(now, 2130 * pitch, .062, .027);
        } else if (game === 'xiangqi') wood(now, 458 * pitch);
        else if (game === 'flight') whoosh(now, .42);
        else tone(now, 476 * pitch, .15, .103, 181 * pitch, 'triangle');
        break;
      case 'jump': tone(now, 310, .26, .06, 830); break;
      case 'splash':
        tone(now, 390, .12, .115, 760);
        tone(now + .07, 610, .15, .08, 1320);
        tone(now + .12, 1270, .22, .044, 1360);
        break;
      case 'capture':
        if (game === 'xiangqi') {
          wood(now, 620);
          wood(now + .052, 362);
          tone(now + .08, 1120, .28, .05, 1180);
        } else {
          tone(now, 480, .12, .11, 175);
          tone(now + .055, 380, .14, .075, 710);
          chirp(now + .12, 938);
        }
        break;
      case 'roll':
        [.01, .085, .18, .31, .48, .68].forEach((delay, i) => {
          air(now + delay, 2800, 1230, .067, .15);
          tone(now + delay, 716 - i*43, .083, .072, 356, 'triangle');
        });
        break;
      case 'six': case 'land': voice(now, 1.1); voice(now + .1, 1.6); break;
      case 'hit': tone(now, 890, .38, .074, 215, 'triangle'); air(now, 2100, 420, .31, .16); break;
      case 'win': win(game, now); break;
      case 'hug': voice(now, .86); voice(now + .21, .73); voice(now + .49, .92); break;
      case 'draw': voice(now, .9); voice(now + .14, 1.2); voice(now + .35, 1); break;
    }
  }
  return { play, stop };
}

if (typeof module !== 'undefined') module.exports = createSounds;
