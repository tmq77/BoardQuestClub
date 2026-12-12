(() => {
  const app = document.querySelector('#app');
  const dialog = document.querySelector('#overlay');
  const { icon, svg, avatar, figures } = Art;
  const label = (text, sound) => `<ruby>${text}<rt>${sound}</rt></ruby>`;
  const games = {
    gomoku: {
      name: '五子棋', pinyin: 'wǔ zǐ qí', friend: '小橘猫', reading: 'xiǎo jú māo',
      rules: [
        ['黑棋先走，轮流下一颗。', 'hēi qí xiān zǒu, lún liú xià yì kē'],
        ['横着、竖着或斜着连成五颗就赢！', 'héng zhe, shù zhe huò xié zhe lián chéng wǔ kē jiù yíng'],
        ['多于五颗也算，棋盘下满还没赢就和棋。', 'duō yú wǔ kē yě suàn, qí pán xià mǎn hái méi yíng jiù hé qí'],
      ],
    },
    xiangqi: {
      name: '中国象棋', pinyin: 'zhōng guó xiàng qí', friend: '熊猫团团', reading: 'xióng māo tuán tuan',
      rules: [
        ['红方先走，点棋子再点要去的地方。', 'hóng fāng xiān zǒu, diǎn qí zǐ zài diǎn yào qù de dì fang'],
        ['车走直线，马走日，炮吃子要隔一个子。', 'jū zǒu zhí xiàn, mǎ zǒu rì, pào chī zǐ yào gé yí ge zǐ'],
        ['象走田不过河，士走斜线不出九宫。', 'xiàng zǒu tián bú guò hé, shì zǒu xié xiàn bù chū jiǔ gōng'],
        ['兵向前走，过河后也能横走。', 'bīng xiàng qián zǒu, guò hé hòu yě néng héng zǒu'],
        ['将帅不能照面，无路可走的一方输。', 'jiàng shuài bù néng zhào miàn, wú lù kě zǒu de yì fāng shū'],
        ['三次重复局面，单方长将判负，其他判和。', 'sān cì chóng fù jú miàn, dān fāng cháng jiāng pàn fù, qí tā pàn hé'],
        ['六十回合没吃子也算和棋。', 'liù shí huí hé méi chī zǐ yě suàn hé qí'],
      ],
    },
    flight: {
      name: '飞行棋', pinyin: 'fēi xíng qí', friend: '飞飞兔', reading: 'fēi fēi tù',
      rules: [
        ['掷到六才能起飞，还能再掷一次！', 'zhì dào liù cái néng qǐ fēi, hái néng zài zhì yí cì'],
        ['落到同色格跳四格，遇到箭头走捷径。', 'luò dào tóng sè gé tiào sì gé, yù dào jiàn tóu zǒu jié jìng'],
        ['遇上对手，送它回机场。', 'yù shàng duì shǒu, sòng tā huí jī chǎng'],
        ['超过终点就往回走。', 'chāo guò zhōng diǎn jiù wǎng huí zǒu'],
        ['四架飞机都到终点就赢啦！', 'sì jià fēi jī dōu dào zhōng diǎn jiù yíng la'],
      ],
    },
  };
  const levels = {
    easy: ['新手', 'xīn shǒu'], normal: ['进阶', 'jìn jiē'], hard: ['挑战', 'tiǎo zhàn'],
  };
  const sides = {
    r: ['红方', 'hóng fāng'], b: ['黑方', 'hēi fāng'], w: ['白方', 'bái fāng'],
    0: ['红队', 'hóng duì'], 1: ['黄队', 'huáng duì'], 2: ['蓝队', 'lán duì'], 3: ['绿队', 'lǜ duì'],
  };
  const teams = ['#e04b46', '#e6a01b', '#2281db', '#30a777'];
  let game, state, mode, level;
  let selected, hint, timer, message;
  let soundOn = true;
  let audio;
  try { soundOn = localStorage.getItem('clubSound') !== 'off'; } catch {}

  function chime(notes, gap = .09) {
    if (!soundOn || !audio) return;
    notes.forEach((note, i) => {
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      const start = audio.currentTime + i * gap;
      oscillator.frequency.value = note;
      oscillator.type = 'sine';
      gain.gain.setValueAtTime(.001, start);
      gain.gain.exponentialRampToValueAtTime(.075, start + .012);
      gain.gain.exponentialRampToValueAtTime(.001, start + .32);
      oscillator.connect(gain).connect(audio.destination);
      oscillator.start(start);
      oscillator.stop(start + .34);
    });
  }

  function control(action, symbol, name) {
    return `<button class="round" data-action="${action}" aria-label="${name}">${icon(symbol)}</button>`;
  }

  function volume() {
    return control('sound', soundOn ? 'sound' : 'quiet', soundOn ? '关闭音效' : '打开音效');
  }

  function action(name, content, cls = '') {
    return `<button class="action ${cls}" data-action="${name}">${content}</button>`;
  }

  function openDialog(content, cls = '') {
    clearTimeout(timer);
    dialog.className = cls;
    dialog.innerHTML = content;
    const title = dialog.querySelector('#dialog-title');
    title.tabIndex = -1;
    title.autofocus = true;
    if (!dialog.open) dialog.showModal();
    else title.focus({ preventScroll: true });
    dialog.scrollTop = 0;
  }

  function closeDialog() {
    if (dialog.open) dialog.close();
    dialog.replaceChildren();
  }

  function home() {
    clearTimeout(timer);
    closeDialog();
    state = null;
    const cards = Object.entries(games).map(([id, entry]) => `
      <button class="tile ${id}" data-game="${id}" aria-label="${entry.name}">
        <span class="scene">
          ${svg(`${Art.cloud(-24,46,.97,'#ffffff92')}${Art.cloud(230,90,1.2,'#ffffffa6')}
            ${Art.star(45,42,.68)}${Art.star(249,74,.47)}
            ${id === 'flight' ? Art.cloud(170,166,1.65) : `<path d="M0 165Q10 142 28 151Q41 116 75 157T205 152Q244 129 255 154Q288 120 300 145V220H0" fill="#fff" opacity=".4"/>
            ${Art.flower(21,181,.68,'#fff')}${Art.flower(268,173,.85,'#fff')}`}`,
            '0 0 290 220', 'scene-back')}
          ${Art.picture(id)}
        </span>
        <span class="caption">${label(entry.name,entry.pinyin)}<span class="go">${icon('play')}</span></span>
      </button>`).join('');
    app.innerHTML = `<section class="camp">
      <div class="sound-control">${volume()}</div>
      <h1 aria-label="棋盘探险队 · Board Quest Club">${Art.logo()}</h1>
      <div class="tiles">${cards}</div>
    </section>`;
  }

  function setup() {
    const entry = games[game];
    const local = game === 'flight' ? label('同屏四人','tóng píng sì rén') : label('同屏两人','tóng píng liǎng rén');
    const pictures = [Art.sprout(25,40,.9), Art.flower(25,20,.94,'#ff994d'), Art.star(25,24,1.03)];
    const choices = Object.entries(levels).map(([id, title], i) => `
      <button data-level="${id}" aria-pressed="${level === id}">
        ${svg(pictures[i],'0 0 50 53')}${label(...title)}
      </button>`).join('');
    openDialog(`<div class="sheet">
      ${control('dismiss','close','关闭')}
      <div class="setup-heading">${avatar(game)}
        <h2 id="dialog-title">${label(entry.name,entry.pinyin)}</h2></div>
      <div class="modes" role="group" aria-label="对手">
        <button data-mode="solo" aria-pressed="${mode === 'solo'}">${icon('solo')}${label('和电脑玩','hé diàn nǎo wán')}</button>
        <button data-mode="local" aria-pressed="${mode === 'local'}">${icon('local')}${local}</button>
      </div>
      <div class="level-group" ${mode === 'local' && game === 'flight' ? 'hidden' : ''}>
        <h3>${label('选择难度','xuǎn zé nán dù')}</h3>
        <div class="levels" role="group" aria-label="难度">${choices}</div>
      </div>
      ${action('start', icon('play') + label('开始对局','kāi shǐ duì jú'), 'primary')}
    </div>`, 'setup');
  }

  function help() {
    openDialog(`<div class="sheet">
      ${control('dismiss','close','关闭')}
      <h2 id="dialog-title">${label('怎么玩','zěn me wán')}</h2>
      <ul>${games[game].rules.map(rule => `<li>${label(...rule)}</li>`).join('')}</ul>
      ${action('dismiss', label('知道啦','zhī dào la'),'primary')}
    </div>`);
  }

  function confirmChange(target) {
    const title = target === 'home' ? label('回到选棋？','huí dào xuǎn qí') : label('重新开始？','chóng xīn kāi shǐ');
    openDialog(`<div class="sheet">${avatar(game)}
      <h2 id="dialog-title">${title}</h2>
      <p>${label('这局棋会结束哦','zhè jú qí huì jié shù o')}</p>
      <div class="options">${action('dismiss',label('继续下','jì xù xià'))}
        ${action(target, label('确定','què dìng'),'primary')}</div>
    </div>`);
  }

  function grid(h, w) {
    const chess = game === 'xiangqi';
    let lines = '';
    for (let i = .5; i < h; i++) lines += `M.5 ${i}h${w-1}`;
    for (let j = .5; j < w; j++) {
      lines += chess && j > .5 && j < w - .5 ? `M${j} .5v4m0 1v4` : `M${j} .5v${h-1}`;
    }
    if (chess) {
      for (const y of [.5, 7.5]) lines += `M3.5 ${y}l2 2m0-2l-2 2`;
      for (const [row,cols] of [[2,[1,7]], [7,[1,7]], [3,[0,2,4,6,8]], [6,[0,2,4,6,8]]]) {
        for (const col of cols) {
          for (const x of [-1,1]) for (const y of [-1,1]) {
            if (col + x < 0 || col + x >= w) continue;
            lines += `M${col+.5+x*.18} ${row+.5+y*.07}h${-x*.11}v${y*.11}`;
          }
        }
      }
    }
    const marks = chess ? '' : [[3,3],[3,11],[7,7],[11,3],[11,11]].map(([x,y]) =>
      `<circle cx="${x+.5}" cy="${y+.5}" r=".115" fill="#965225"/>`).join('');
    return svg(`<path d="${lines}" stroke="#9d602f" stroke-width="${chess ? .032 : .043}" fill="none"/>${marks}`,
      `0 0 ${w} ${h}`, 'grid-lines');
  }

  function board(busy) {
    if (game === 'flight') return flightBoard(busy);
    const chess = game === 'xiangqi';
    const cols = chess ? 9 : 15;
    const targets = chess && selected !== null && level === 'easy' ?
      Games.xiangqi.moves(state, selected).map(pair => pair[1]) : [];
    const cells = state.board.map((piece, at) => {
      const classes = ['point'];
      if (targets.includes(at)) classes.push('target');
      if (at === selected) classes.push('selected');
      if (at === hint) classes.push('suggestion');
      if (at === (chess ? state.last?.[1] : state.last)) classes.push('latest');
      if (state.line?.includes(at)) classes.push('winning');
      let token = '';
      let name = '空位';
      if (piece) {
        name = sides[piece[0]][0];
        if (chess) {
          name += figures[piece][0];
          token = `<span class="piece ${piece[0]}">${label(...figures[piece])}</span>`;
        } else {
          token = `<span class="stone ${piece}"></span>`;
        }
      }
      return `<button class="${classes.join(' ')}" data-at="${at}" aria-label="${Math.floor(at / cols) + 1} 行 ${at % cols + 1} 列 ${name}">${token}</button>`;
    }).join('');
    return `<div class="frame"><div class="board ${game}" role="group" aria-label="${games[game].name}棋盘" aria-busy="${busy}">
      ${grid(chess ? 10 : 15,cols)}
      ${chess ? `<div class="river">${label('楚河','chǔ hé')}${label('汉界','hàn jiè')}</div>` : ''}
      ${cells}</div></div>`;
  }

  // Rotate one quadrant around the centre to keep the four routes identical.
  function rotate([x,y], turns) {
    for (let i = 0; i < turns; i++) [x,y] = [100-y,x];
    return [x,y];
  }
  const quadrant = [[56,5],[62,5],[67,10],[67,16],[67,22],[67,28],[68,34],
    [74,34],[80,34],[86,34],[92,34],[95,41],[95,50]];
  const track = teams.flatMap((_,side) => quadrant.map(point => rotate(point,side)));

  function planePoint(side,id,distance) {
    if (distance === -2) return rotate([80 + id%2*11,9 + Math.floor(id/2)*11],side);
    if (distance === -1) return rotate([71,4],side);
    if (distance < 52) return track[Games.flight.trackIndex(side,distance)];
    return rotate([50,12 + 6.5*(distance-52)],side);
  }

  const plane = '<path d="M12 1Q14 1 14 6V9L22 14V17L14 14V19L17 21V23L12 22L7 23V21L10 19V14L2 17V14L10 9V6Q10 1 12 1" fill="currentColor"/>';

  function flightMap() {
    let map = '';
    teams.forEach((color,side) => {
      map += `<g transform="rotate(${90*side} 50 50)">
        <rect x="74.6" y="3.6" width="21.8" height="21.8" rx="5" fill="${color}"/>
        <circle cx="71" cy="4" r="3" fill="${color}"/>
        <path d="M50 49L44 43V12Q50 6 56 12V43Z" fill="${color}" opacity=".22"/>
        <path d="M50 5V45" stroke="${color}" stroke-width="4.6"/>
        <path d="M43 43L50 50L57 43" fill="${color}"/>
        <path d="M41 10L41 24M38 21L41 25L44 21" fill="none" stroke="${color}" stroke-width="1.3"/>
        ${Array.from({length:6},(_,i)=>`<circle cx="50" cy="${12+6.5*i}" r="2.7" fill="white" stroke="${color}" stroke-width=".8"/>`).join('')}
      </g>`;
      const [x,y] = planePoint(side,0,20);
      const [a,b] = planePoint(side,0,33);
      const angle = Math.atan2(b-y,a-x)*180/Math.PI;
      map += `<g transform="translate(${x} ${y}) rotate(${angle})">
        <path d="M0 0H35" stroke="${color}" stroke-width=".75" stroke-dasharray="1.4 1.4"/>
        <path d="M31-2L36 0L31 2Z" fill="${color}"/></g>`;
    });
    map += `<polygon points="${track.join(' ')}" fill="none" stroke="#ead3a2" stroke-width="5.6"/>`;
    track.forEach(([x,y],i) => {
      map += `<circle cx="${x}" cy="${y}" r="2.95" fill="${teams[i%4]}"/><circle cx="${x}" cy="${y}" r="1.8" fill="#fff" opacity=".8"/>`;
    });
    return svg(map, '0 0 100 100', 'grid-lines');
  }

  function flightBoard(busy) {
    const choices = busy ? [] : Games.flight.choices(state);
    const stacks = new Map();
    state.planes.forEach((planes,side) => planes.forEach((distance,id) => {
      const point = planePoint(side,id,distance);
      const key = point.join();
      if (!stacks.has(key)) stacks.set(key,[]);
      stacks.get(key).push({point,side,id,distance});
    }));
    const tokens = Array.from(stacks.values()).map(group => {
      const {point:[x,y],side,id,distance} = group[0];
      const active = side === state.turn && choices.includes(id);
      const team = sides[side][0];
      return `<button data-plane="${side}-${id}" data-distance="${distance}"
        aria-label="${team} ${id+1} 号机" class="plane ${active ? 'allowed' : ''}"
        style="--team:${teams[side]};left:${x}%;top:${y}%" ${active ? '' : 'disabled'}>
          ${svg(plane,'0 0 24 24')}${group.length > 1 ? `<b>${group.length}</b>` : ''}
        </button>`;
    }).join('');
    return `<div class="frame"><div class="board flight" role="group" aria-label="飞行棋棋盘" aria-busy="${busy}">
      ${flightMap()}${tokens}</div></div>`;
  }

  function dice(value) {
    const dots = [[5,5],[19,19],[19,5],[5,19],[5,12],[19,12]];
    const faces = dots.slice(0, value - value%2);
    if (value % 2) faces.push([12,12]);
    return svg(`<rect x="1" y="1" width="22" height="22" rx="5" fill="white" stroke="#be7344" stroke-width="1.5"/>
      ${faces.map(([x,y]) => `<circle cx="${x}" cy="${y}" r="2.3" fill="#d9533a"/>`).join('')}`,'0 0 24 24','dice');
  }

  function flightActions(busy) {
    const choices = Games.flight.choices(state);
    if (busy) return state.dice ? dice(state.dice) : icon('solo');
    if (!state.dice) return action('roll',dice(5)+label('掷骰子','zhì tóu zi'),'primary');
    if (!choices.length) return action('pass',dice(state.dice)+label('下一队','xià yí duì'));
    return dice(state.dice) + choices.map(id => `<button data-pick="${id}" style="--team:${teams[state.turn]}" aria-label="选择${id+1}号机">
      ${svg(plane,'0 0 24 24')}${id+1}</button>`).join('');
  }

  function status(busy) {
    if (state.winner === 'draw') return label('和棋啦！','hé qí la');
    if (state.winner !== null) return label(...sides[state.winner]) + label('赢啦！','yíng la');
    let text = label(...sides[state.turn]);
    if (busy) return text + label('思考中','sī kǎo zhōng');
    if (message) return text + message;
    if (game === 'flight') {
      if (!state.dice) return text + label('掷骰子吧','zhì tóu zi ba');
      return text + (Games.flight.choices(state).length ?
        label('选一架飞机','xuǎn yí jià fēi jī') : label('这轮不能飞','zhè lún bù néng fēi'));
    }
    if (game === 'xiangqi' && Games.xiangqi.inCheck(state.board,state.turn)) {
      return text + label('被将军啦！','bèi jiāng jūn la');
    }
    return text + label('轮到你啦','lún dào nǐ la');
  }

  function play() {
    clearTimeout(timer);
    const finished = state.winner !== null;
    const busy = !finished && mode === 'solo' && state.turn !== Games.human[game];
    const entry = games[game];
    let controls;
    if (finished) controls = action('result',label('看结果','kàn jié guǒ'),'primary');
    else if (game === 'flight') controls = flightActions(busy);
    else controls = level === 'hard' ? '' : action('hint',icon('hint') + label('看提示','kàn tí shì'),'hint');
    const side = state.winner ?? state.turn;
    const color = teams[side] || { b:'#423a39', w:'#fff', r:'#e35843', draw:'#39b491' }[side];
    app.innerHTML = `<section class="match ${game}">
      <header>${control('leave','home','返回选棋')}
        <h1>${label(entry.name,entry.pinyin)}</h1>${volume()}</header>
      <div class="turn" role="status">${avatar(game)}
        <span class="bubble"><i style="background:${color}"></i>${status(busy)}</span>
      </div>
      ${board(busy)}
      <div class="tools">
        <div class="actions ${busy && !finished ? 'busy' : ''}">${controls}</div>
        <div class="utility">
          ${action('rules',icon('rules') + label('怎么玩','zěn me wán'))}
          ${action('reset',icon('replay') + label('重新来','chóng xīn lái'))}
        </div>
      </div>
    </section>`;
    if (busy) {
      app.querySelector('.hint')?.setAttribute('disabled','');
      timer = setTimeout(computer, game === 'flight' ? 580 : 470);
    } else if (finished) {
      timer = setTimeout(showResult, 650);
    }
  }

  function start() {
    closeDialog();
    state = Games[game].start();
    selected = hint = null;
    message = '';
    play();
  }

  function move(...args) {
    if (!Games[game].play(state,...args)) return false;
    chime(game === 'flight' ? [523,784] : [state.turn === Games.human[game] ? 392 : 523]);
    message = '';
    selected = hint = null;
    play();
    return true;
  }

  function roll() {
    if (Games.flight.roll(state)) {
      chime([330,392,440],.045);
      play();
    }
  }

  function pass() {
    if (Games.flight.pass(state)) play();
  }

  function computer() {
    if (dialog.open || !state || state.winner !== null) return;
    if (game === 'flight') {
      if (!state.dice) return roll();
      if (!Games.flight.choices(state).length) return pass();
    }
    const next = Games[game].pick(state, level);
    if (game === 'xiangqi') move(...next);
    else move(next);
  }

  function showHint() {
    if (level === 'hard' || game === 'flight') return;
    if (game === 'gomoku') hint = Games.gomoku.pick(state, 'hard');
    else {
      const next = Games.xiangqi.pick(state, 'hard', selected) || Games.xiangqi.pick(state,'hard');
      if (next) [selected, hint] = next;
    }
    message = label('试试这里','shì shi zhè lǐ');
    play();
  }

  function tapCell(at) {
    if (game === 'gomoku') return move(at);
    if (game !== 'xiangqi') return;
    if (state.board[at]?.[0] === state.turn) {
      selected = selected === at ? null : at;
      message = '';
      hint = null;
      chime([660]);
    } else if (selected !== null) {
      if (move(selected,at)) return;
      message = label('这里不能走','zhè lǐ bù néng zǒu');
    }
    play();
  }

  function particles(mood) {
    const colors = ['#ff8370','#ffd23e','#36cfb1','#a895ff','#ff83a6','#77bdff'];
    const elements = Array.from({length:mood === 'win' ? 32 : 14},(_,i) => {
      const x = (i*37+5) % 100;
      const delay = (i%9)*.14;
      const color = mood === 'hug' ? ['#ff92b0','#fff','#fe6787'][i%3] : colors[i%6];
      const shape = mood === 'hug' ? '♥' : mood === 'draw' ? '✦' : '';
      return `<i style="left:${x}%;--drift:${(i%5-2)*14}px;--delay:${delay}s;--duration:${1.6+i%4*.34}s;color:${color}">${shape}</i>`;
    }).join('');
    return `<div class="particles" aria-hidden="true">${elements}</div>`;
  }

  function showResult() {
    const mood = Games.resultFor(game,mode,state.winner);
    const { friend, reading } = games[game];
    let title, caption;
    if (mood === 'win') {
      title = mode === 'local' ? label(...sides[state.winner]) + label('赢啦！','yíng la') : label('你赢啦！','nǐ yíng la');
      caption = label('送你一座小奖杯！','sòng nǐ yí zuò xiǎo jiǎng bēi');
      chime([523,659,784,1047,1319,1568],.115);
    } else if (mood === 'hug') {
      title = label('抱抱你！','bào bao nǐ');
      caption = label('这局电脑赢了','zhè jú diàn nǎo yíng le') + '，' + label('下局加油！','xià jú jiā yóu');
      chime([659,587,523,659,784],.17);
    } else {
      title = label('打平啦！','dǎ píng la');
      caption = label(friend,reading) + label('和你击个掌！','hé nǐ jī ge zhǎng');
      chime([523,784,659,880],.15);
    }
    openDialog(`<div data-result="${mood}">
      <div class="celebration">
        <div class="beams"></div>${particles(mood)}
        ${Art.finale(game,mood)}
      </div>
      ${control('dismiss','close','看棋盘')}
      <div class="result-text">
        <h2 id="dialog-title">${title}</h2>
        <p>${caption}</p>
        <div class="options">
          ${action('home',icon('home') + label('选棋','xuǎn qí'))}
          ${action('replay',icon('replay') + label('再来一局','zài lái yì jú'),'primary')}
        </div>
      </div>
    </div>`, 'result');
  }

  function dismiss() {
    const result = dialog.classList.contains('result');
    closeDialog();
    if (state && !result) play();
  }

  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    dismiss();
  });

  document.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || button.disabled || (dialog.open && !dialog.contains(button))) return;
    const data = button.dataset;
    if (data.action === 'sound') {
      soundOn = !soundOn;
      try { localStorage.setItem('clubSound', soundOn ? 'on' : 'off'); } catch {}
      button.outerHTML = volume();
    }
    if (soundOn && !audio) {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (Audio) audio = new Audio();
    }
    if (audio?.state === 'suspended') audio.resume();
    if (data.game) {
      game = data.game;
      mode = 'solo';
      level = 'easy';
      chime([523,784]);
      return setup();
    }
    if (data.level || data.mode) {
      mode = data.mode || mode;
      level = data.level || level;
      dialog.querySelectorAll('[data-mode],[data-level]').forEach(option => {
        const pressed = option.dataset.mode === mode || option.dataset.level === level;
        option.setAttribute('aria-pressed',String(pressed));
      });
      dialog.querySelector('.level-group').hidden = game === 'flight' && mode === 'local';
      return chime([660]);
    }
    switch (data.action) {
      case 'sound': return chime([523,784]);
      case 'dismiss': return dismiss();
      case 'home': return home();
      case 'replay':
      case 'start': chime([523,659,784]); return start();
      case 'leave': return state.winner === null ? confirmChange('home') : home();
      case 'reset': return state.winner === null ? confirmChange('replay') : start();
      case 'rules': return help();
      case 'result': return showResult();
    }
    if (!state || state.winner !== null || (mode === 'solo' && state.turn !== Games.human[game])) return;
    if (data.action === 'hint') return showHint();
    if (data.action === 'roll') return roll();
    if (data.action === 'pass') return pass();
    if (data.at != null) return tapCell(Number(data.at));
    if (data.plane) return move(Number(data.plane.split('-')[1]));
    if (data.pick != null) return move(Number(data.pick));
  });

  document.querySelector('#landscape').innerHTML = Art.landscape();
  home();
})();
