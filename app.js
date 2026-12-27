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
        ['只有一种走法时，飞机会自己飞。', 'zhǐ yǒu yì zhǒng zǒu fǎ shí, fēi jī huì zì jǐ fēi'],
        ['点飞机或号码选一架。', 'diǎn fēi jī huò hào mǎ xuǎn yí jià'],
        ['同色跳四格，同色闪电飞捷径。', 'tóng sè tiào sì gé, tóng sè shǎn diàn fēi jié jìng'],
        ['落到对手那格，送它回机场。', 'luò dào duì shǒu nà gé, sòng tā huí jī chǎng'],
        ['路过不撞，同队能叠放。', 'lù guò bú zhuàng, tóng duì néng dié fàng'],
        ['超过终点就往回走。', 'chāo guò zhōng diǎn jiù wǎng huí zǒu'],
        ['四架飞机都到终点就赢啦！', 'sì jià fēi jī dōu dào zhōng diǎn jiù yíng la'],
      ],
    },
    jungle: {
      name: '斗兽棋', pinyin: 'dòu shòu qí', friend: '小虎豆豆', reading: 'xiǎo hǔ dòu dou',
      rules: [
        ['红方先走，点动物，再点亮起的格子。', 'hóng fāng xiān zǒu, diǎn dòng wù, zài diǎn liàng qǐ de gé zi'],
        ['上下左右走一格，不能斜走。', 'shàng xià zuǒ yòu zǒu yì gé, bù néng xié zǒu'],
        ['数字大的能吃小的，同级也能吃。', 'shù zì dà de néng chī xiǎo de, tóng jí yě néng chī'],
        ['老鼠能吃大象，大象不能吃老鼠。', 'lǎo shǔ néng chī dà xiàng, dà xiàng bù néng chī lǎo shǔ'],
        ['只有老鼠会游泳，水里水外不能互吃。', 'zhǐ yǒu lǎo shǔ huì yóu yǒng, shuǐ lǐ shuǐ wài bù néng hù chī'],
        ['狮虎能直线跳河，路上有鼠就跳不过。', 'shī hǔ néng zhí xiàn tiào hé, lù shang yǒu shǔ jiù tiào bú guò'],
        ['踩上对方的网，谁都能吃你，离开就恢复。', 'cǎi shàng duì fāng de wǎng, shéi dōu néng chī nǐ, lí kāi jiù huī fù'],
        ['进对方兽穴就赢，不能进自己的。', 'jìn duì fāng shòu xué jiù yíng, bù néng jìn zì jǐ de'],
        ['对方没有棋子能走，你也赢！', 'duì fāng méi yǒu qí zǐ néng zǒu, nǐ yě yíng'],
        ['局面重复三次或六十回合没吃子，和棋。', 'jú miàn chóng fù sān cì huò liù shí huí hé méi chī zǐ, hé qí'],
      ],
    },
    reversi: {
      name: '日月翻翻棋', pinyin: 'rì yuè fān fān qí', friend: '小太阳', reading: 'xiǎo tài yáng',
      rules: [
        ['太阳先走，点星星放一颗。','tài yáng xiān zǒu, diǎn xīng xing fàng yì kē'],
        ['两头夹住对手，中间的棋子就翻面。','liǎng tóu jiā zhù duì shǒu, zhōng jiān de qí zǐ jiù fān miàn'],
        ['横着、竖着、斜着都行，中间不能空。','héng zhe, shù zhe, xié zhe dōu xíng, zhōng jiān bù néng kōng'],
        ['每次至少翻一颗。没地方下，就等一轮。','měi cì zhì shǎo fān yì kē, méi dì fang xià, jiù děng yì lún'],
        ['都不能下就数一数，谁的棋子多谁赢！','dōu bù néng xià jiù shǔ yi shǔ, shéi de qí zǐ duō shuí yíng'],
      ],
    },
    halma: {
      name: '中国跳棋', pinyin: 'zhōng guó tiào qí', friend: '小青蛙', reading: 'xiǎo qīng wā',
      rules: [
        ['绿蛙先跳。点青蛙，再点亮圈。','lǜ wā xiān tiào, diǎn qīng wā, zài diǎn liàng quān'],
        ['走到旁边的空荷叶，或跳过一只青蛙。','zǒu dào páng biān de kōng hé yè, huò tiào guò yì zhī qīng wā'],
        ['跳到正后方的空位，两队都能借力。','tiào dào zhèng hòu fāng de kōng wèi, liǎng duì dōu néng jiè lì'],
        ['数字是跳几次。点终点，连跳能转弯。','shù zì shì tiào jǐ cì, diǎn zhōng diǎn, lián tiào néng zhuǎn wān'],
        ['全队先到对面就赢。进了家只能在家里走跳。','quán duì xiān dào duì miàn jiù yíng, jìn le jiā zhǐ néng zài jiā lǐ zǒu tiào'],
        ['家里站满了，可以和堵门的对手换位。','jiā lǐ zhàn mǎn le, kě yǐ hé dǔ mén de duì shǒu huàn wèi'],
        ['同一局面轮到同一队三次，算和棋。','tóng yí jú miàn lún dào tóng yí duì sān cì, suàn hé qí'],
      ],
    },
    ice: {
      name: '冰块封路棋', pinyin: 'bīng kuài fēng lù qí', friend: '小企鹅', reading: 'xiǎo qǐ é',
      rules: [
        ['橙队先走，橙朝上，蓝朝下。','chéng duì xiān zǒu, chéng cháo shàng, lán cháo xià'],
        ['先到对面同色旗子那一排就赢！','xiān dào duì miàn tóng sè qí zi nà yì pái jiù yíng'],
        ['点金箭头，上下左右走一格。','diǎn jīn jiàn tóu, shàng xià zuǒ yòu zǒu yì gé'],
        ['紧挨对手，能跳到它身旁的空格。','jǐn āi duì shǒu, néng tiào dào tā shēn páng de kòng gé'],
        ['走之前，可以先放一块冰。','zǒu zhī qián, kě yǐ xiān fàng yí kuài bīng'],
        ['点放冰块，再点雪花。能撤回哦。','diǎn fàng bīng kuài, zài diǎn xuě huā, néng chè huí o'],
        ['旗子那排不能放冰。两队都要留条路。','qí zi nà pái bù néng fàng bīng, liǎng duì dōu yào liú tiáo lù'],
        ['同样的局面轮到同一队三次，和棋。','tóng yàng de jú miàn lún dào tóng yí duì sān cì, hé qí'],
      ],
    },
    crab: {
      name:'推推棋', pinyin:'tuī tuī qí', friend:'小螃蟹', reading:'xiǎo páng xiè',
      rules:[
        ['红队先走。点螃蟹，再点箭头。','hóng duì xiān zǒu, diǎn páng xiè, zài diǎn jiàn tóu'],
        ['朝箭头走一格，同排队友一起走。','cháo jiàn tóu zǒu yì gé, tóng pái duì yǒu yì qǐ zǒu'],
        ['两只推一只，三只还能推两只！','liǎng zhī tuī yì zhī, sān zhī hái néng tuī liǎng zhī'],
        ['人多才能推。后面被挡住也不能推。','rén duō cái néng tuī, hòu miàn bèi dǎng zhù yě bù néng tuī'],
        ['点双箭头，把对手推下海得一分。','diǎn shuāng jiàn tóu, bǎ duì shǒu tuī xià hǎi dé yì fēn'],
        ['小岛先得两分，大岛先得三分就赢。','xiǎo dǎo xiān dé liǎng fēn, dà dǎo xiān dé sān fēn jiù yíng'],
        ['涨潮比分数，相同就打平。','zhǎng cháo bǐ fēn shù, xiāng tóng jiù dǎ píng'],
        ['对手没路走也算赢。重复三次打平。','duì shǒu méi lù zǒu yě suàn yíng, chóng fù sān cì dǎ píng'],
      ],
    },
    mushroom: {
      name:'蘑菇大作战', pinyin:'mó gu dà zuò zhàn', friend:'小蘑菇', reading:'xiǎo mó gu',
      rules:[
        ['红队先走，点一只自己的蘑菇。','hóng duì xiān zǒu, diǎn yì zhī zì jǐ de mó gu'],
        ['点小芽，旁边长出一只新蘑菇。','diǎn xiǎo yá, páng biān zhǎng chū yì zhī xīn mó gu'],
        ['点弯箭头，跳两格，原地空出来。','diǎn wān jiàn tóu, tiào liǎng gé, yuán dì kòng chū lái'],
        ['落点旁边的对手变成你的队友！','luò diǎn páng biān de duì shǒu biàn chéng nǐ de duì yǒu'],
        ['斜着也算。新队友不再让别人变色。','xié zhe yě suàn, xīn duì yǒu bú zài ràng bié rén biàn sè'],
        ['没路走就等一轮，谁都走不了就数一数。','méi lù zǒu jiù děng yì lún, shéi dōu zǒu bù liǎo jiù shǔ yi shǔ'],
        ['连跳四十手也数一数。多的赢！','lián tiào sì shí shǒu yě shǔ yi shǔ, duō de yíng'],
        ['一样多或局面重复三次，打平。','yí yàng duō huò jú miàn chóng fù sān cì, dǎ píng'],
      ],
    },
    town: {
      name:'松果小富翁', pinyin:'sōng guǒ xiǎo fù wēng', friend:'小熊', reading:'xiǎo xióng',
      rules:[
        ['红帽小熊先走。点骰子，绕岛走。','hóng mào xiǎo xióng xiān zǒu, diǎn tóu zi, rào dǎo zǒu'],
        ['红旗出发，沿海岸走五十六格。','hóng qí chū fā, yán hǎi àn zǒu wǔ shí liù gé'],
        ['各有十二颗松果。经过红旗加五颗。','gè yǒu shí èr kē sōng guǒ, jīng guò hóng qí jiā wǔ kē'],
        ['空地花四颗摆摊，对手来付两颗。','kòng dì huā sì kē bǎi tān, duì shǒu lái fù liǎng kē'],
        ['掷骰前点自己的摊，花四颗盖店。','zhì tóu qián diǎn zì jǐ de tān, huā sì kē gài diàn'],
        ['每轮能盖一家。对手来付五颗。','měi lún néng gài yì jiā, duì shǒu lái fù wǔ kē'],
        ['不够就付到零。回自家加两颗。','bú gòu jiù fù dào líng, huí zì jiā jiā liǎng kē'],
        ['礼物送松果或免租券，能免一次。','lǐ wù sòng sōng guǒ huò miǎn zū quàn, néng miǎn yí cì'],
        ['风车送两颗，每块自家地再加一颗。','fēng chē sòng liǎng kē, měi kuài zì jiā dì zài jiā yì kē'],
        ['一人走一次算一轮。最后比总分。','yì rén zǒu yí cì suàn yì lún, zuì hòu bǐ zǒng fēn'],
        ['松果一颗一分，小摊三分，商店六分。','sōng guǒ yì kē yì fēn, xiǎo tān sān fēn, shāng diàn liù fēn'],
      ],
    },
  };
  const levels = {
    easy: ['新手', 'xīn shǒu'], normal: ['进阶', 'jìn jiē'], hard: ['挑战', 'tiǎo zhàn'],
  };
  const extendedLevels = { ...levels, master:['大师','dà shī'], expert:['棋圣','qí shèng'] };
  const sides = {
    red:['红队','hóng duì'],
    orange: ['橙队','chéng duì'], blue: ['蓝队','lán duì'],
    g: ['绿蛙', 'lǜ wā'], p: ['粉蛙', 'fěn wā'],
    sun: ['太阳', 'tài yáng'], moon: ['月亮', 'yuè liang'],
    r: ['红方', 'hóng fāng'], b: ['黑方', 'hēi fāng'], w: ['白方', 'bái fāng'],
    0: ['红队', 'hóng duì'], 1: ['黄队', 'huáng duì'], 2: ['蓝队', 'lán duì'], 3: ['绿队', 'lǜ duì'],
  };
  const sideName = side => game === 'town' ? townNames[side] : game === 'jungle' && side === 'b' ? ['蓝方', 'lán fāng'] : sides[side];
  const teams = ['#ed5658', '#eda31c', '#2784ed', '#19ae80'];
  let game, state, mode, level;
  let skySize = 6, flipping = false;
  let frogSize = 6, travelling = false;
  let rinkSize = 5, placing = false;
  let selected, hint, timer, message;
  let soundOn = true;
  let audio, sounds;
  try { soundOn = localStorage.getItem('clubSound') !== 'off'; } catch {}

  function playSound(event, reply = false) {
    if (soundOn) sounds?.play(game, event, reply);
  }

  function captureSound() {
    const water = game === 'jungle' && Games.jungle.water(state.last[1]);
    playSound(water ? 'splash' : 'capture');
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
    sounds?.stop();
    if (dialog.open) dialog.close();
    dialog.replaceChildren();
  }

  function home() {
    clearTimeout(timer);
    closeDialog();
    state = null;
    travelling = false;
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

  function boardSizes() {
    return `<div class="modes sizes" role="group" aria-label="棋盘大小">
      ${[6,8].map(n => `<button data-size="${n}" aria-pressed="${skySize === n}">
        <span>${n}×${n}</span>${n === 6 ? label('启蒙','qǐ méng') : label('标准','biāo zhǔn')}</button>`).join('')}
    </div>`;
  }

  function skyGuide() {
    return `<div class="sky-guide" aria-label="太阳夹住月亮，把月亮变成太阳">
      ${Art.skyFace('sun')}${Art.skyFace('moon')}${Art.skyFace('sun')}
      <b>➜</b>${Art.skyFace('sun').repeat(3)}
    </div>`;
  }

  function frogSizes() {
    return `<div class="modes sizes" role="group" aria-label="每队的青蛙数量">
      ${[6,10].map(n => `<button data-frogs="${n}" aria-pressed="${frogSize === n}">
        <span>${n} 只</span>${n === 6 ? label('小池塘','xiǎo chí táng') : label('标准盘','biāo zhǔn pán')}</button>`).join('')}
    </div>`;
  }

  function frogGuide() {
    return svg(`<path d="M50 54Q116-40 216 54" stroke-dasharray="6 7" stroke="#fffbba" stroke-width="4" fill="none"/>
      <path d="M198 54l20 2-9-16" stroke="#fff9a6" stroke-width="4" fill="none"/>
      ${[42,138,232].map(x=>`<use href="#floating-leaf" transform="translate(${x} 74) scale(.72 .48)"/>`).join('')}
      <g transform="translate(10 13) scale(.66)">${Art.frog('g')}</g>
      <g transform="translate(108 19) scale(.6)">${Art.frog('p')}</g>
      ${Art.star(232,69,.78)}`,'0 0 276 101','frog-guide');
  }

  function iceSizes() {
    return `<div class="modes sizes" role="group" aria-label="冰场大小">
      ${[5,7].map(n => `<button data-rink="${n}" aria-pressed="${rinkSize === n}">
        <span>${n}×${n}</span>${n===5 ? label('小冰湾','xiǎo bīng wān') : label('大冰原','dà bīng yuán')}</button>`).join('')}
    </div>`;
  }

  function iceGuide() {
    return svg(`<g transform="translate(7 5) scale(.6)">${Art.penguin('orange')}</g>
      <g transform="translate(76 7) scale(.6)">${Art.penguin('blue')}</g>
      <path d="M52 19Q85-15 151 37L143 20M151 37H133" stroke="#ffec7e" fill="none" stroke-width="5"/>
      ${Art.star(168,48,.91)}
      <use href="#ice-cube" transform="translate(206 7) scale(.63)"/>`,'0 -6 277 85','ice-guide');
  }

  const wildSizes = { crab:5, mushroom:5 };
  // 松果小富翁的格子从左下角出发，按顺时针编号。
  const tour = Games.town;
  let townLimit = 10;
  const townNames = { red:['小熊','xiǎo xióng'], blue:['小兔','xiǎo tù'] };
  const district = ['起点','苹果','青梨','樱桃','礼物','蛋糕','冰淇淋','甜甜圈','风车','郁金香','小雏菊','四叶草','礼物','彩球','小鸭','风筝',
    '风车','太阳','云朵','月亮','礼物','贝壳','帆船','小鱼',
    '风车','小芽','蘑菇','松树','礼物','铃铛','小鼓','音符',
    '风车','火箭','行星','星星','礼物','水母','海星','鲸鱼',
    '风车','调色盘','画笔','彩虹','礼物','足球','篮球','网球',
    '风车','魔法帽','魔法药水','魔法棒','礼物','宝石','皇冠','宝箱'];
  const streets = [
    ['水果街','shuǐ guǒ jiē'],['甜点街','tián diǎn jiē'],['花草街','huā cǎo jiē'],['玩具街','wán jù jiē'],
    ['天空街','tiān kōng jiē'],['海湾街','hǎi wān jiē'],['森林街','sēn lín jiē'],['音乐街','yīn yuè jiē'],
    ['星空街','xīng kōng jiē'],['海底街','hǎi dǐ jiē'],['彩虹街','cǎi hóng jiē'],['运动街','yùn dòng jiē'],
    ['魔法街','mó fǎ jiē'],['宝藏街','bǎo zàng jiē'],
  ];
  const townIcon = key => svg(`<use href="#tc-${key}"/>`,'0 0 100 100','tc-icon');
  const trader = side => svg(Art.townKid(side),'0 0 100 100','tc-face');
  function tourLengths() {
    return `<div class="modes sizes" role="group" aria-label="回合数">
      ${[10,16].map(n=>`<button data-length="${n}" aria-pressed="${townLimit===n}"><span>${n}</span>
        ${n===10?label('轮 · 短局','lún   duǎn jú'):label('轮 · 长局','lún   cháng jú')}</button>`).join('')}
    </div>`;
  }

  function townTurn() {
    const wallet = side=>{
      const p = state[side];
      const current = state.turn===side && !state.winner;
      return `<div class="wallet ${side}" ${current?'aria-current="true"':''} aria-label="${townNames[side][0]}，${p.cash} 颗松果，总分 ${tour.score(state,side)}">
        <div class="tc-portrait">${trader(side)}${p.shield?`<span class="tc-pass" aria-label="一张免租券">${townIcon('shield')}</span>`:''}</div>
        <div class="tc-account"><div class="purse">${townIcon('acorn')}<b>${p.cash}</b></div>
          <div class="worth">${label('总分','zǒng fēn')} <b>${tour.score(state,side)}</b></div></div>
      </div>`;
    };
    return `<div class="wallets">${wallet('red')}
      <div class="tc-round">
        <span aria-label="第 ${state.round} 轮，共 ${state.limit} 轮">${state.round} / ${state.limit} 轮</span>
        ${mode==='solo' ? `<span class="difficulty">${levels[level][0]}</span>` : ''}
      </div>${wallet('blue')}</div>`;
  }

  function townNote() {
    const a = state.last;
    if (state.phase==='walk') return label(`前进 ${state.dice} 格`,'qián jìn     gé');
    const names = {
      gate:['经过红旗','jīng guò hóng qí'], fair:['丰收节','fēng shōu jié'],
      gift:['小礼物','xiǎo lǐ wù'], shield:['拿到免租券','ná dào miǎn zū quàn'],
      free:['免租一次','miǎn zū yí cì'], rent:['付租金','fù zū jīn'],
      save:['攒松果啦','zǎn sōng guǒ la'], visit:['回自己家','huí zì jǐ jiā'],
      buy:['摆好摊啦','bǎi hǎo tān la'], build:['盖好店啦','gài hǎo diàn la'],
      skip:['下次再来','xià cì zài lái'],
    };
    if (a.type==='rent' && !a.amount) return label('这次付 0 颗','zhè cì fù líng kē');
    const num = a.type==='gate'?a.pass:a.amount;
    return label(...names[a.type])+(num?`<b>${num>0?'+':''}${num}</b>`:'');
  }

  function parkToken(token,lot) {
    token.dataset.stop = lot.dataset.lot;
    token.style.left = lot.style.left;
    token.style.top = lot.style.top;
    token.classList.toggle('north',lot.style.top==='0%');
  }

  function townPlace(i) {
    return label(...streets[Math.floor(i/4)]);
  }

  // 每次只显示当前一步。停下后用大图介绍落点，骰子在走完时收起。
  function townDock() {
    const { turn,phase,last,winner } = state;
    if (winner) return '';
    const shop = phase==='roll' && (selected!==null || Number.isInteger(hint));
    if (phase==='roll' && !shop && !state.built) {
      return !(mode==='solo' && turn==='blue') && state.lots.some((_,i)=>tour.canBuild(state,i)) ?
        `<div class="tc-note tc-upgrade">${label('点小摊盖店','diǎn xiǎo tān gài diàn')}</div>` : '';
    }
    if (phase==='walk') {
      return `<div class="tc-log">
        <span class="roll-value" aria-label="${state.dice} 点">${dieFace(state.dice)}</span>
        <div><div class="tc-place">${townPlace(state[turn].pos)}</div><div class="tc-note">${townNote()}</div></div>
      </div>`;
    }
    const focus = shop ? (selected ?? hint) : last.at;
    const pass = last?.pass && last.type!=='gate' && phase!=='roll';
    const art = phase==='roll' ?
      svg(Art.townShop(turn,state.lots[focus].level),'0 0 100 100','tc-icon') : townIcon(tour.places[focus]);
    const note = shop ? label('租金','zū jīn')+` ${tour.rent[1]} → ${tour.rent[2]}` :
      phase==='offer' ? label('收租','shōu zū')+townIcon('acorn')+tour.rent[1] : townNote();
    return `<div class="tc-log" aria-label="${district[focus]}">
      ${art}<div class="tc-detail"><div class="tc-place">${townPlace(focus)}</div>
        <div class="tc-note">${note}${pass?`<span class="tc-gate">${townIcon('gate')}+5</span>`:''}</div>
      </div>
    </div>`;
  }

  // 转屏只改布局，棋子仍停在已经走到的格子，走子时地图固定。
  function fitTown() {
    if (game!=='town') return;
    const field = app.querySelector('.board.town');
    if (!field) return;
    const {width,height} = field.getBoundingClientRect();
    if (!width || !height) return;
    const {cols,rows,cells} = tour.route(width,height);
    field.classList.remove('tracking');
    field.style.setProperty('--cw',`${100/cols}%`);
    field.style.setProperty('--ch',`${100/rows}%`);
    field.style.setProperty('--pitch',`${Math.min(width/cols,height/rows)}px`);
    const lots = field.querySelectorAll('.tc-lot');
    cells.forEach(({x,y,dir},i)=>{
      const el = lots[i];
      el.style.left = `${x*100/cols}%`;
      el.style.top = `${y*100/rows}%`;
      el.dataset.dir = dir;
      el.classList.toggle('corner',cells[(i+cells.length-1)%cells.length].dir!==dir);
    });
    for (const token of field.querySelectorAll('.tc-token')) parkToken(token,lots[token.dataset.stop]);
  }
  const townResize = new ResizeObserver(fitTown);
  townResize.observe(app);

  function townBoard(busy,header,turn,actions) {
    const cells = tour.places.map((key,i)=>{
      const lot = state.lots[i], side = lot?.side;
      const active = !busy && tour.canBuild(state,i);
      const tag = active?'button':'div';
      const cls = ['tc-lot',side||key];
      if (state.red.pos===i || state.blue.pos===i) cls.push('occupied');
      if (selected===i) cls.push('chosen');
      if (!state.winner && state.phase!=='walk' && state[state.turn].pos===i) cls.push('current');
      if (hint===i) cls.push('tc-guide');
      const title = district[i]+(lot?`，${townNames[side][0]}的${lot.level===2?'商店':'小摊'}，租金${tour.rent[lot.level]}`:'')+(active?'，可以盖店':'');
      const art = lot ? svg(Art.townShop(side,lot.level),'0 0 100 100','tc-shop') : townIcon(key);
      const badge = lot ? `<strong>${tour.rent[lot.level]}</strong>` : key==='gate'?'<strong>+5</strong>':'';
      return `<${tag} data-lot="${i}" aria-label="${title}" class="${cls.join(' ')}">
        <span class="tc-pad">${art}${badge}${active?'<i class="tc-up">↑</i>':''}</span>
        <i class="tc-way" aria-hidden="true"></i></${tag}>`;
    }).join('');
    const together = state.red.pos===state.blue.pos;
    const kids = ['red','blue'].map(side=>`<div class="tc-token stopped ${side}${state.lots[state[side].pos]?' tenant':''}${together?' pair':''}" data-stop="${state[side].pos}"
      aria-label="${townNames[side][0]}在${district[state[side].pos]}"><span>${trader(side)}</span></div>`).join('');
    const trade = !busy && (selected!==null || state.phase==='offer');
    return `<div class="frame"><div class="board town" aria-label="环岛小镇，共 ${tour.places.length} 格" role="group" aria-busy="${busy}">
      <div class="town-square"><div class="tc-inner">
        <div class="tc-stage">${Art.townIsland()}</div>
        ${header}${control('rules','rules','怎么玩')}${turn}${control('reset','replay','重新来')}
        <div class="tc-dock ${trade?'trade':''}" role="status" aria-label="${townNames[state.turn][0]}的回合">
          ${townDock()}${actions}
        </div>
      </div></div>${cells}${kids}</div></div>`;
  }

  function townActions(busy) {
    if (busy) {
      if (state.phase!=='roll' || state.built) return '';
      return `<div class="town-event">${label('小兔在想…','xiǎo tù zài xiǎng')}</div>`;
    }
    const choice = (name,text,cls='')=>action(name,text,cls+(hint===name?' tc-guide':''));
    const advice = hasHint() && (state.phase==='offer' || state.lots.some((_,i)=>tour.canBuild(state,i))) ?
      `<button class="round tc-tip" data-action="hint" aria-label="看提示">${icon('hint')}</button>` : '';
    const cost = townIcon('acorn')+tour.price;
    if (state.phase==='offer') return choice('skip',label('不买','bù mǎi'))+
      choice('buy',label('买地','mǎi dì')+cost,'primary')+advice;
    if (selected!==null) return choice('back',label('取消','qǔ xiāo'))+
      choice('build',label('盖店','gài diàn')+cost,'primary');
    const who = state.turn==='red' ? ['小熊掷骰','xiǎo xióng zhì tóu'] : ['小兔掷骰','xiǎo tù zhì tóu'];
    return choice('roll',cube(5)+label(...who),'primary')+advice;
  }

  function townWalk(animate) {
    const side = state.turn, start = state[side].pos, n = state.dice;
    const field = app.querySelector('.board.town');
    const arrive = () => {
      if (tour.land(state)) play(true);
    };
    if (!animate || lowMotion.matches) {
      playSound('select');
      timer = setTimeout(arrive,animate?280:0);
      return;
    }
    const computer = mode==='solo' && side==='blue';
    const duration = computer?510:780, step = computer?232:285;
    const token = field.querySelector('.tc-token.'+side);
    field.style.setProperty('--hop',step+'ms');
    field.classList.add('tc-rolling');
    field.querySelector('.tc-note').innerHTML = label('转呀转','zhuàn ya zhuàn');
    field.insertAdjacentHTML('beforeend',`<span class="roll-stage" style="--roll-time:${duration}ms">${cube(n)}</span>`);
    playSound('roll');
    let count = 0;
    function hop() {
      if (count===n) return arrive();
      const i = tour.advance(start,++count);
      const prev = field.querySelector('.underfoot');
      prev?.classList.remove('underfoot');
      const lot = field.querySelector(`[data-lot="${i}"]`);
      lot.classList.add('underfoot');
      const meet = state[side==='red'?'blue':'red'].pos===i;
      field.querySelectorAll('.tc-token').forEach(el=>el.classList.toggle('pair',meet));
      field.classList.add('tracking');
      parkToken(token,lot);
      field.querySelector('.tc-place').innerHTML = townPlace(i);
      token.classList.remove('trotting');
      void token.offsetWidth;
      token.classList.add('trotting');
      playSound('trot',side==='blue');
      timer = setTimeout(hop,step);
    }
    timer = setTimeout(()=>{
      field.querySelector('.roll-stage').remove();
      field.classList.remove('tc-rolling');
      field.querySelector('.tc-note').innerHTML = townNote();
      field.querySelectorAll('.tc-token').forEach(el=>el.classList.remove('pair'));
      const old = field.querySelector(`[data-lot="${start}"]`);
      if (state[side==='red'?'blue':'red'].pos!==start) old.classList.remove('occupied');
      token.classList.remove('tenant','stopped');
      token.classList.add('running');
      hop();
    },duration+166);
  }

  function townEffect() {
    const {type,amount,side,at} = state.last;
    const field = app.querySelector('.board.town');
    const pad = field.querySelector(`[data-lot="${at}"]`);
    const parcel = ['shield','gift','fair','free'].includes(type);
    const build = type==='build'||type==='buy';
    if (build) playSound('build');
    else if (parcel) playSound('parcel');
    else if (amount || type==='gate') playSound('market',amount<0);
    else playSound('move');
    if (lowMotion.matches) return;
    if (build) pad.classList.add('construct');
    if (parcel) field.querySelector('.tc-log').classList.add('tc-open');
    if (amount || state.last.pass) app.querySelector('.wallet.'+side).classList.add('counting');
    if (type==='rent') app.querySelector('.wallet:not(.'+side+')').classList.add('counting');
    if (build || parcel || amount || type==='gate') {
      const art = type==='free'||type==='shield'?'shield':'acorn';
      const count = art==='shield'?1:5;
      field.insertAdjacentHTML('beforeend',`<span class="tc-shower">${Array.from({length:count},(_,i)=>
        `<i style="--x:${(i-(count-1)/2)*86}%;--wait:${i*58}ms">${townIcon(art)}</i>`).join('')}</span>`);
    }
  }

  function runTown(busy,moved) {
    if (state.phase==='walk') return townWalk(moved);
    if (moved) townEffect();
    if (state.phase==='report') {
      const short = ['skip','save'].includes(state.last.type);
      timer = setTimeout(()=>{ if (tour.finish(state)) play(); },short?730:1360);
    } else if (busy) {
      timer = setTimeout(()=>{
        const choice = tour.pick(state,level);
        townMove(choice.action,choice.at);
      },state.phase==='offer'||state.built?880:540);
    }
  }

  function townMove(cmd,at) {
    if (cmd==='hint') {
      const suggestion = tour.pick(state,'hard');
      hint = suggestion.at ?? suggestion.action;
      playSound('select');
      return play();
    }
    hint = null;
    if (cmd==='back' || (!cmd && tour.canBuild(state,at))) {
      selected = cmd==='back'||selected===at?null:at;
      playSound('select');
      return play();
    }
    const changed = cmd==='roll'?tour.roll(state):cmd==='build'?tour.build(state,at??selected):
      (cmd==='skip'||cmd==='buy') && tour.offer(state,cmd==='buy');
    if (!changed) return;
    selected = null;
    play(true);
  }

  function townResult() {
    return `<div class="town-total" aria-label="最终总分">${trader('red')}${tour.score(state,'red')}
      <span>∶</span>${tour.score(state,'blue')}${trader('blue')}</div>`;
  }

  function wildBoards() {
    const beach = game==='crab';
    return `<div class="modes sizes" role="group" aria-label="棋盘大小">
      ${[5,7].map((n,i)=>{
        const name = beach ? [label('小岛','xiǎo dǎo'),label('大岛','dà dǎo')] :
          [label('小草坪','xiǎo cǎo píng'),label('大森林','dà sēn lín')];
        return `<button data-wild="${n}" aria-pressed="${wildSizes[game]===n}">
          <span>${beach ? (i ? '9 只':'5 只') : n+'×'+n}</span>${name[i]}</button>`;
      }).join('')}
    </div>`;
  }

  function wildGuide() {
    const beach = game==='crab';
    const row = beach ? ['red','red',null,'blue'] : ['red',null,'red','red'];
    return svg(row.map((side,i)=>{
      const kid = side ? Art.wildKid(game,side, i===3) : beach ?
        '<path d="M16 30L40 52L16 74M52 30L76 52L52 74" fill="none" stroke="#c15719" stroke-width="14"/>' :
        '<use href="#baby-leaf"/>';
      return `<g transform="translate(${10+i*69} 3) scale(.66)">${kid}</g>`;
    }).join(''),'0 0 292 75','wild-guide '+game);
  }

  function hideLevels() {
    return mode === 'local' && ['flight','reversi','halma','ice','crab','mushroom','town'].includes(game);
  }

  function setup() {
    const entry = games[game];
    const local = game === 'flight' ? label('同屏四人','tóng píng sì rén') : label('同屏两人','tóng píng liǎng rén');
    const pictures = [Art.sprout(25,40,.9), Art.flower(25,20,.94,'#ff994d'), Art.star(25,24,1.03)];
    const extended = game === 'halma' || game === 'ice' || game in wildSizes;
    if (extended) {
      pictures.push(Art.star(15,25,.7) + Art.star(35,19,.67),
        Art.star(11,29,.54) + Art.star(39,29,.54) + Art.star(25,17,.8));
    }
    const choices = Object.entries(extended ? extendedLevels : levels).map(([id, title], i) => `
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
      ${game === 'reversi' ? boardSizes() : game === 'halma' ? frogSizes() : game === 'ice' ? iceSizes() : ''}
      ${game in wildSizes ? wildBoards() : ''}
      ${game==='town' ? tourLengths() : ''}
      <div class="level-group" ${hideLevels() ? 'hidden' : ''}>
        <h3>${label('选择难度','xuǎn zé nán dù')}</h3>
        <div class="levels" role="group" aria-label="难度">${choices}</div>
      </div>
      ${action('start', icon('play') + label('开始对局','kāi shǐ duì jú'), 'primary')}
    </div>`, extended ? `setup sky-setup pond-setup ${game}-setup` : game === 'reversi' || game === 'town' ? 'setup sky-setup' : 'setup');
  }

  function help() {
    openDialog(`<div class="sheet">
      ${control('dismiss','close','关闭')}
      <h2 id="dialog-title">${label('怎么玩','zěn me wán')}</h2>
      ${game === 'jungle' ? animalGuide() : ''}
      ${game === 'reversi' ? skyGuide() : ''}
      ${game === 'halma' ? frogGuide() : ''}
      ${game === 'ice' ? iceGuide() : ''}
      ${game in wildSizes ? wildGuide() : ''}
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

  function chessPiece(piece) {
    return `<span class="piece ${piece[0]}">${label(...figures[piece])}</span>`;
  }

  function animalPiece(piece, trapped = false) {
    const [side, rank] = piece;
    return `<span class="animal ${side} ${trapped ? 'trapped' : ''}" aria-hidden="true">
      ${Art.animal(rank)}<b>${trapped ? 0 : rank}</b></span>`;
  }

  function animalGuide() {
    return `<div class="animal-guide">${Art.animals.slice(1).map(([name, sound], i) =>
      `<span>${Art.animal(i+1)}<b>${i+1}</b>${label(name,sound)}</span>`).join('')}</div>`;
  }

  function isLeap(from, to) {
    return [3, 28].includes(Math.abs(to - from));
  }

  function jungleBoard(busy) {
    const { trap, den, water, moves } = Games.jungle;
    const targets = selected === null ? [] : moves(state, selected).map(pair => pair[1]);
    const cells = state.board.map((piece, at) => {
      const home = at === den.r ? 'r' : at === den.b ? 'b' : null;
      const owner = home || trap[at];
      const trapped = piece && trap[at] && trap[at] !== piece[0];
      const classes = ['point', water(at) ? 'water' : 'grass'];
      let name = water(at) ? '河水' : '草地';
      let token = '';
      if (owner) {
        name = sideName(owner)[0] + (home ? '兽穴' : '陷阱');
        token = `<span class="terrain ${home ? 'den' : 'net'} ${owner}"></span>`;
      }
      if (piece) {
        name += ` ${sideName(piece[0])[0]}${Art.animals[piece[1]][0]} ${trapped ? '陷阱中 0' : piece[1]}级`;
        token += animalPiece(piece, trapped);
      }
      if (at === state.last?.[0]) classes.push('previous');
      if (at === state.last?.[1]) classes.push('latest');
      if (at === selected) classes.push('selected');
      if (targets.includes(at)) {
        const leap = isLeap(selected, at);
        classes.push('target');
        if (leap) {
          classes.push('across');
          const horizontal = Math.abs(selected - at) === 3;
          const angle = (horizontal ? 0 : 90) + (selected < at ? 180 : 0);
          token += `<span class="jump-path" style="width:${horizontal ? 300 : 400}%;rotate:${angle}deg"></span>`;
        }
        if (piece) classes.push('edible');
        name += (leap ? ' 可跳河' : '') + (piece ? ' 可吃' : ' 可走');
      }
      if (at === hint) classes.push('suggestion');
      return `<button class="${classes.join(' ')}" data-at="${at}" aria-label="${Math.floor(at/7)+1} 行 ${at%7+1} 列 ${name}">${token}</button>`;
    }).join('');
    return `<div class="frame"><div class="board jungle" role="group" aria-label="斗兽棋棋盘" aria-busy="${busy}">
      ${Art.pond('west')}${Art.pond('east')}${cells}</div></div>`;
  }

  function jungleTip(at) {
    const [side, rank] = state.board[at];
    const name = label(...Art.animals[rank]);
    if (Games.jungle.trap[at] && Games.jungle.trap[at] !== side) return name + label('快出网','kuài chū wǎng');
    if (rank === '1') return name + label('会游泳','huì yóu yǒng');
    if (rank === '6' || rank === '7') return name + label('会跳河','huì tiào hé');
    if (rank === '8') return name + label('怕老鼠','pà lǎo shǔ');
    return name + label(` ${rank} 级`, `${rank} jí`);
  }

  function animateMove(captured) {
    if (lowMotion.matches) {
      if (captured) captureSound();
      return;
    }
    const [from, to] = state.last;
    const source = app.querySelector(`[data-at="${from}"]`);
    const target = app.querySelector(`[data-at="${to}"]`);
    target.style.setProperty('--from-x', `${source.offsetLeft - target.offsetLeft}px`);
    target.style.setProperty('--from-y', `${source.offsetTop - target.offsetTop}px`);
    if (game === 'jungle') {
      target.classList.add(isLeap(from, to) ? 'leaping' : 'stepping');
      if (!captured) return;
    }
    const cols = game === 'jungle' ? 7 : 9;
    target.style.setProperty('--pop-x', to % cols < Math.floor(cols/2) ? '70%' : '-70%');
    target.style.setProperty('--pop-y', to < cols ? '75%' : '-85%');
    target.classList.add('taking');

    const burst = document.createElement('span');
    burst.className = 'capture-fx';
    burst.setAttribute('aria-hidden', 'true');
    const jungle = game === 'jungle';
    const token = jungle ? animalPiece(captured, Games.jungle.trap[to] === state.board[to][0]) : chessPiece(captured);
    const sparks = Art.captureSparks(jungle, jungle && Games.jungle.water(to));
    burst.innerHTML = token + svg(sparks, '-50 -50 100 100', 'capture-stars');
    burst.firstElementChild.addEventListener('animationstart', captureSound, { once:true });
    burst.querySelector('.capture-stars').addEventListener('animationend', () => burst.remove(), { once:true });
    target.append(burst);
  }

  function skyTurn(busy, active) {
    const scores = Games.reversi.count(state);
    const other = active === 'sun' ? 'moon' : 'sun';
    let prompt;
    if (flipping) {
      scores[active] -= state.flips.length + 1;
      scores[other] += state.flips.length;
      prompt = label(...sideName(active)) + label(`翻了 ${state.flips.length} 颗！`, `fān le ${state.flips.length} kē`);
    } else if (state.winner) prompt = status(false);
    else if (state.passed && hint === null) {
      prompt = label(...sideName(state.passed)) + label('停一步','tíng yí bù') +
        label(...sideName(active)) + label('再下','zài xià');
    } else if (busy) prompt = label('月亮在想啦','yuè liang zài xiǎng la');
    else if (hint !== null) {
      const count = Games.reversi.flipsAt(state, hint).length;
      prompt = label(`这里能翻 ${count} 颗`, `zhè lǐ néng fān ${count} kē`);
    } else {
      prompt = label('点星星，放','diǎn xīng xing, fàng') + label(...sideName(active));
    }
    const players = ['sun','moon'].map(side => `<div class="sky-score ${side}" ${side === active ? 'aria-current="true"' : ''}>
      ${Art.skyFace(side)}${label(...sideName(side))}<b data-count="${side}">${scores[side]}</b></div>`).join('');
    return `<div class="turn sky-turn" role="status"><div class="sky-scores">${players}</div>
      <div class="sky-prompt">${prompt}</div></div>`;
  }

  function skyCoin(side, path, drop) {
    const { duration, contact } = Art.flipTiming;
    const style = path ? `--axis:${path.axis};--wait:${path.delay}ms;--spin:${duration}ms;--land:${path.delay + duration*contact}ms` : '';
    const back = side === 'sun' ? 'moon' : 'sun';
    const edge = path ? Array.from({length:7},(_,i) => `<i style="--layer:${i-3}"></i>`).join('') : '';
    return `<span class="orb ${side} ${path ? 'turning' : drop ? 'dropping' : ''}" style="${style}">
      <span class="orb-lift"><span class="orb-disc">
        ${path ? Art.skyFace(back,'orb-back') + edge : ''}${Art.skyFace(side,'orb-front')}
      </span></span>
      ${path || drop ? `<span class="orb-impact"></span>` + svg(
        `${Art.sparkle(3,32,.94)}${Art.sparkle(90,16,1.26,'#ffef8a')}${Art.sparkle(72,96,.62)}`,
        '0 0 100 100','orb-glints') : ''}
    </span>`;
  }

  function skyBoard(busy) {
    const { size, last, flips } = state;
    const preview = hint === null ? [] : Games.reversi.flipsAt(state, hint);
    const cells = state.board.map((piece, at) => {
      const row = Math.floor(at / size), col = at % size;
      const classes = ['point'];
      if ((row+col)%2) classes.push('pale');
      let name = '空位', token = '';
      if (piece) {
        const path = flipping && flips.includes(at) ? Art.flipPath(size, last, at) : null;
        name = sideName(piece)[0];
        if (at === last) {
          name += ' 上一步';
          classes.push('latest');
        }
        if (preview.includes(at)) classes.push('will-flip');
        token = skyCoin(piece, path, flipping && at === last);
      } else if (!busy) {
        const count = Games.reversi.flipsAt(state, at).length;
        if (count) {
          name = `星星 可翻 ${count} 颗`;
          classes.push('playable');
          if (hint === at) classes.push('recommended');
          token = svg('<use href="#wish-star"/>','-22 -22 44 44','move-star');
        }
      }
      return `<button class="${classes.join(' ')}" data-at="${at}" aria-label="${row+1} 行 ${col+1} 列 ${name}">${token}</button>`;
    }).join('');
    const gems = Array.from({length:4},() => svg('<use href="#wish-star"/>','-22 -22 44 44','rim-star')).join('');
    return `<div class="frame">${gems}<div class="board reversi" style="--n:${size}" role="group"
      aria-label="${size} 乘 ${size} 日月翻翻棋棋盘" aria-busy="${busy}">${cells}</div></div>`;
  }

  function flipCoins() {
    const { size, flips, last, board } = state;
    const side = board[last];
    const waves = 1 + Math.max(...flips.map(at => Art.flipPath(size, last, at).wave));
    const { start, step, duration } = Art.flipTiming;
    playSound('flip', { moon:side === 'moon', waves, timing:Art.flipTiming });
    // 落地光圈出现时更新计分。同一排多颗棋子也只在最后一颗落稳后换手。
    const own = app.querySelector(`[data-count="${side}"]`);
    const foe = app.querySelector('.sky-score:not([aria-current]) b');
    for (const ring of app.querySelectorAll('.orb-impact')) {
      ring.addEventListener('animationstart', () => {
        own.textContent = Number(own.textContent) + 1;
        if (ring.closest('.turning')) foe.textContent = Number(foe.textContent) - 1;
      }, { once:true });
    }
    const settle = start + (waves-1)*step + duration*Art.flipTiming.contact;
    timer = setTimeout(() => play(), settle + 305);
  }

  function pondTurn(busy) {
    const scores = ['g','p'].map(side => `<div class="sky-score ${side}" ${state.turn === side && !state.winner ? 'aria-current="true"' : ''}>
      ${svg(Art.frog(side),'0 0 100 100')}${label(...sideName(side))}
      <b>${Games.halma.count(state,side)}<small>/${state.size}</small></b></div>`).join('');
    let prompt;
    if (state.winner) prompt = status(false);
    else if (busy) prompt = label('粉蛙想一想','fěn wā xiǎng yi xiǎng');
    else if (message) prompt = message;
    else if (selected !== null) prompt = label('点亮圈，跳过去','diǎn liàng quān, tiào guò qù');
    else prompt = label('点一只','diǎn yì zhī') + label(...sideName(state.turn));
    return `<div class="turn sky-turn pond-turn" role="status"><div class="sky-scores">${scores}</div>
      <div class="sky-prompt">${prompt}</div></div>`;
  }

  function pondBoard(busy) {
    const { size, board, turn, last } = state;
    const { n, points } = Games.halma.map(size);
    const w = 3*n + 1.22, h = 4*n*.866 + 1.46;
    const xy = points.map(pt => [w/2 + pt.x/2, .73 + pt.y*.866]);
    const links = [];
    const paths = selected === null ? new Map() : Games.halma.paths(state,selected);
    const trail = paths.get(hint) || [];
    const cells = points.map((pt, i) => {
      const [x,y] = xy[i];
      for (const { near } of pt.edges) {
        if (near > i) links.push(`M${x} ${y}L${xy[near].join(' ')}`);
      }
      const piece = board[i], path = paths.get(i);
      const cls = ['point','lotus-pad'];
      let value = piece ? sideName(piece)[0] : '空荷叶';
      if (pt.goal) {
        cls.push('nest-'+pt.goal);
        value += ' '+sideName(pt.goal)[0]+'终点';
      }
      if (piece === turn && !busy && !state.winner) cls.push('my-frog');
      if (i === selected) cls.push('lifted');
      if (last?.[1] === i) cls.push('arrived');
      if (last?.[0] === i) cls.push('vacated');
      if (i === hint) cls.push('guided');
      let token = piece ? svg(Art.frog(piece),'0 0 100 100','frog '+piece) : '';
      if (path) {
        const step = points[selected].edges.some(edge => edge.near === i);
        cls.push('landing');
        if (piece) cls.push('exchange');
        const hops = path.length-1;
        value += piece ? ' 可换位' : step ? ' 可走一步' : ` 可跳 ${hops} 次`;
        token += `<span class="landing-mark">${piece ? '⇄' : step ? '' : hops}</span>`;
      }
      const angle = (i*71%126) - 63;
      const enabled = !busy && !state.winner && (piece === turn || path);
      return `<button data-at="${i}" class="${cls.join(' ')}" aria-label="${pt.y+1} 排 ${pt.col+1} 号 ${value}"
        ${enabled ? '' : 'disabled'} ${piece === turn ? `aria-pressed="${i === selected}"` : ''}
        style="left:${100*x/w}%;top:${100*y/h}%;--tilt:${angle}deg"><span class="lily"></span>${token}</button>`;
    }).join('');
    const trace = trail.length ? `<polyline class="hop-trail" points="${trail.map(i=>xy[i].join(',')).join(' ')}"/>` : '';
    const net = svg(`<path fill="none" stroke="#defcd6" stroke-opacity=".56" stroke-width=".047" d="${links.join('')}"/>${trace}`,
      `0 0 ${w} ${h}`,'pond-net');
    const flags = ['g','p'].map(side => `<span class="frog-flag ${side}">${icon('home')}${sideName(side)[0]}终点</span>`).join('');
    return `<div class="frame"><div class="board halma" style="aspect-ratio:${w}/${h};--pitch:${100/w}%" role="group"
      aria-label="中国跳棋棋盘，每队 ${size} 只" aria-busy="${busy}">
      ${svg('<use href="#koi"/>','-26 -6 52 100','swimmer')}${svg('<use href="#koi"/>','-26 -6 52 100','swimmer')}
      ${Art.pondCorner().repeat(2)}${net}${flags}${cells}</div></div>`;
  }

  function tapFrog(at) {
    if (state.board[at] === state.turn) {
      hint = null;
      message = '';
      selected = at === selected ? null : at;
      if (selected !== null && !Games.halma.paths(state,at).size) {
        message = label('这只被挡住啦','zhè zhī bèi dǎng zhù la');
      }
      playSound('select');
    } else if (selected !== null) {
      if (move(selected,at)) return;
      message = label('要跳到亮圈里','yào tiào dào liàng quān lǐ');
    } else {
      message = label('请先点','qǐng xiān diǎn') + label(...sideName(state.turn));
    }
    play();
  }

  // 同一条路线驱动棋规、落点数字和逐跳动画。用百分比定位，转屏时仍对准荷叶。
  function hopFrog() {
    const { route, swapped, last, size } = state;
    const [from,to] = last;
    const side = state.board[to];
    const pond = app.querySelector('.board.halma');
    const pad = at => pond.querySelector(`[data-at="${at}"]`);
    const jump = !Games.halma.map(size).points[from].edges.some(e => e.near === to);
    const duration = jump ? Math.max(330,510 - 27*(route.length-2)) : 365;
    hop(0);

    function hop(index) {
      const start = pad(route[index]), end = pad(route[index+1]);
      const text = app.querySelector('.sky-prompt');
      if (index === 0) {
        travelling = true;
        pond.setAttribute('aria-busy','true');
        pond.classList.add('travelling');
        pond.querySelector('.hop-trail')?.remove();
        app.querySelector('.hint')?.setAttribute('disabled','');
        start.querySelector('.frog').remove();
        if (swapped) pad(to).querySelector('.frog').remove();
      }
      text.innerHTML = swapped ? label('交换位置','jiāo huàn wèi zhi') :
        route.length > 2 ? label(`连跳 ${index+1} / ${route.length-1}`,`lián tiào ${index+1} / ${route.length-1}`) :
        jump ? label('跳过去啦','tiào guò qù la') : label('走一步','zǒu yí bù');
      const travel = (a,b,team,ms,back) => {
        const actor = document.createElement('span');
        actor.className = 'pond-actor ' + (jump ? 'high' : 'low') + (back ? ' swapping' : '');
        actor.style.cssText = `--hop:${ms}ms;--x1:${a.style.left};--x2:${b.style.left};--y1:${a.style.top};--y2:${b.style.top};--lean:${parseFloat(a.style.left)<parseFloat(b.style.left)?1:-1}`;
        actor.innerHTML = svg(Art.frog(team),'0 0 100 100','frog '+team);
        pond.append(actor);
        return actor;
      };
      if (!index && swapped) travel(pad(to),start,state.board[from],duration*(route.length-1),true);
      const actor = travel(start,end,side,duration,false);
      const impact = document.createElement('span');
      impact.className = 'pond-impact';
      impact.style.cssText = `--hop:${duration}ms;left:${end.style.left};top:${end.style.top}`;
      const drops = [[-48,-50],[-76,-21],[-61,19],[45,-42],[78,-22],[61,19]].map(([x,y],i) =>
        `<g style="--dx:${x}px;--dy:${y}px;--size:${i%3===0?.92:.72}">
          <path d="M0 12Q-15-6 0-10Q15-6 0 12" fill="#84f4ff" stroke="#fff" stroke-width="2.8"/></g>`).join('');
      impact.innerHTML = svg(`<ellipse cy="12" rx="49" ry="31" stroke="#e0ffff" stroke-width="4" fill="none"/>
        ${drops}`, '-50 -50 100 100', 'wave');
      pond.append(impact);
      end.style.setProperty('--hop',`${duration}ms`);
      end.classList.add('dipped');
      playSound('pounce',{ side, index, jump, duration });
      timer = setTimeout(() => {
        actor.remove();
        if (index+2 < route.length) hop(index+1);
        else play();
      }, duration + (index+2 === route.length ? 190 : 0));
    }
  }

  const cubeIcon = () => svg('<use href="#ice-cube"/>','0 0 100 100','icon');
  function iceActions(busy) {
    const queued = selected !== null;
    const title = placing ? label('取消','qǔ xiāo') : queued ? label('撤回','chè huí') : label('放冰块','fàng bīng kuài');
    const usable = !busy && (placing || queued || Games.ice.blocks(state).length > 0);
    return `<button class="action frost" data-action="frost" ${usable?'':'disabled'} aria-pressed="${placing||queued}">
      ${queued||placing ? icon('replay') : cubeIcon()}${title}</button>` +
      (hasHint() ? action('hint',icon('hint') + label('提示','tí shì'),'hint') : '');
  }

  const iceSides = ['orange','blue'];
  function iceTurn() {
    const scores = iceSides.map(side =>
      `<div class="rink-team ${side}">
        ${svg(Art.penguin(side),'0 -2 100 112','team-face')}${label(...sideName(side))}
        <span class="bearing" aria-label="${side==='orange'?'向上':'向下'}">${side==='orange'?'↑':'↓'}</span>
        <span class="supply">${cubeIcon()}<b></b></span>
      </div>`).join('');
    return `<div class="turn sky-turn ice-turn" role="status"><div class="sky-scores">${scores}</div>
      <div class="sky-prompt"></div></div>`;
  }

  function iceBoard() {
    const { size } = state;
    const cells = state.board.map((_,at)=>`<button class="floe" data-at="${at}"></button>`).join('');
    const racers = iceSides.map(side=>`<span class="racer" data-penguin="${side}">
      <span class="skier">${svg(Art.penguin(side),'0 -2 100 112','penguin-body')}</span></span>`).join('');
    return `<div class="frame"><div class="board ice" role="group" aria-label="冰块封路棋 ${size} 行 ${size} 列"
      style="--n:${size}">${cells}${racers}</div></div>`;
  }

  // 移动、落地共用同一个坐标系，转屏时一格始终是企鹅容器自身的宽高。
  function icePosition(at) {
    return `translate3d(${at%state.size*100}%,${Math.floor(at/state.size)*100}%,0)`;
  }

  function refreshIce(busy) {
    const { size,board,turn,last,winner } = state;
    const rink = app.querySelector('.board.ice');
    rink.classList.remove('skating');
    rink.classList.toggle('choosing',placing);
    rink.setAttribute('aria-busy',String(busy));
    for (const side of iceSides) {
      const active = turn===side && !winner;
      const team = app.querySelector('.rink-team.'+side);
      if (active) team.setAttribute('aria-current','true');
      else team.removeAttribute('aria-current');
      const supply = team.querySelector('.supply');
      const remaining = state.stock[side] - (active && selected !== null ? 1 : 0);
      supply.setAttribute('aria-label',`还剩 ${remaining} 块冰`);
      supply.querySelector('b').textContent = remaining;
      const racer = rink.querySelector(`[data-penguin="${side}"]`);
      racer.style.setProperty('--spot',icePosition(board.indexOf(side)));
      racer.classList.remove('moving','vault');
      racer.classList.toggle('ready',active);
    }
    let prompt;
    if (state.winner) prompt = status(false);
    else if (busy) prompt = label('蓝队想一想','lán duì xiǎng yi xiǎng');
    else if (message) prompt = message;
    else if (placing) prompt = label('点雪花，放一块冰','diǎn xuě huā, fàng yí kuài bīng');
    else if (selected !== null) prompt = label('冰放好啦，点箭头走','bīng fàng hǎo la, diǎn jiàn tóu zǒu');
    else if (!state.last) prompt = label('点金箭头，去找橙旗','diǎn jīn jiàn tóu, qù zhǎo chéng qí');
    else prompt = label(...sideName(state.turn)) + label('点金箭头走','diǎn jīn jiàn tóu zǒu');
    app.querySelector('.ice-turn .sky-prompt').innerHTML = prompt;

    const from = board.indexOf(turn);
    const available = busy || winner ? [] : placing ? Games.ice.blocks(state) : Games.ice.moves(state,selected);
    const cells = rink.querySelectorAll('.floe');
    board.forEach((piece,at) => {
      const cls = ['floe'];
      const row = Math.floor(at/size), col = at%size;
      const goal = !row ? 'orange' : row === size-1 ? 'blue' : null;
      const enabled = available.includes(at);
      let name = `${row+1} 行 ${col+1} 列`, content = '';
      if (goal) {
        cls.push('finish',goal);
        name += ` ${sideName(goal)[0]}终点`;
        if (!piece && !enabled) content = svg(`<path d="M26 84V16" stroke="#215287" stroke-width="8"/>
          <circle cx="26" cy="14" r="7" fill="#ffe471" stroke="#9d622e" stroke-width="3"/>
          <path d="M30 22Q43 10 59 20T89 21V59Q76 67 58 58T30 60Z" fill="currentColor" stroke="#fff" stroke-width="4"/>
          <path d="M43 25V53M56 29V54" stroke="#fff" stroke-opacity=".48" stroke-width="6"/>`,'0 0 100 100','finish-flag');
      }
      if (piece === 'ice' || at === selected) {
        cls.push('frozen');
        if (at === selected) cls.push('queued');
        if (last?.block === at) cls.push('fresh');
        name += at === selected ? ' 待放冰块' : ' 冰块';
        content = cubeIcon();
      } else if (piece) {
        name += ' '+sideName(piece)[0]+'企鹅';
      } else if (enabled) {
        if (placing) {
          name += ' 可以放冰块';
          cls.push('snow-site');
          content = svg('<use href="#frost-star"/>','-26 -26 52 52','site-snow');
        } else {
          const x = col-from%size, y = row-Math.floor(from/size);
          const jump = Math.abs(x)+Math.abs(y)===2;
          let arrow = jump ? 'M-14 1L0-13L14 1M-14 15L0 1L14 15' : 'M-15-1L0-16L15-1M0-14V17';
          let aim = `rotate(${Math.atan2(y,x)*180/Math.PI+90})`;
          if (x && y) {
            // 拐弯时，箭头先朝着对手，再指向落点。
            const vertical = board[from+y*size] !== null && board[from+y*size] !== 'ice';
            arrow = 'M-17 10H-2Q8 10 8 0V-16M-3-5L8-16L19-5';
            aim = `scale(${x} ${-y})` + (vertical ? ' matrix(0 -1 -1 0 0 0)' : '');
          }
          name += jump ? ' 借力跳' : ' 走一步';
          cls.push('stride');
          content = `<span class="step-disc">${svg(`<path transform="${aim}"
            d="${arrow}" fill="none" stroke="currentColor" stroke-width="8"/>`,'-32 -32 64 64')}</span>`;
        }
      }
      if (at===hint) {
        cls.push('ice-hint');
        name += ' 推荐';
      }
      const cell = cells[at];
      cell.className = cls.join(' ');
      cell.disabled = !enabled;
      cell.setAttribute('aria-label',name);
      if (content || cell.firstChild) cell.innerHTML = content;
    });
  }

  function iceHint() {
    const planned = Games.ice.pick(state,'hard',placing ? 'ice' : selected ?? undefined);
    if (!planned) return;
    const [to,block] = planned;
    placing = block !== null && selected === null;
    hint = placing ? block : to;
    message = placing ? label('先冻住这里','xiān dòng zhù zhè lǐ') : label('试试这个箭头','shì shi zhè ge jiàn tóu');
    play();
  }

  function raiseIce(cell) {
    playSound('freeze');
    if (lowMotion.matches) return;
    cell.classList.add('icing');
    cell.insertAdjacentHTML('beforeend',svg([0,1,2,3,4,5].map(i=>`<g transform="rotate(${i*60})">
      <g class="frost-chip">${Art.sparkle(0,-27,i%2?.9:1.26)}</g></g>`).join(''),'-50 -50 100 100','burst'));
  }

  function tapIce(at) {
    if (!placing) return move(at,selected);
    if (!Games.ice.blocks(state).includes(at)) return;
    const guided = hint === at;
    placing = false;
    selected = at;
    hint = null;
    message = '';
    if (guided) iceHint();
    else play();
    raiseIce(app.querySelector(`[data-at="${at}"]`));
  }

  function skate() {
    const { size,last } = state;
    const { from,to,side,block,via } = last;
    const botIce = mode === 'solo' && side==='blue' && block !== null;
    if (lowMotion.matches) {
      if (botIce) playSound('freeze');
      playSound('move',side==='blue');
      return play();
    }
    travelling = true;
    const rink = app.querySelector('.board.ice');
    const cell = i => rink.querySelector(`[data-at="${i}"]`);
    const prompt = app.querySelector('.sky-prompt');
    rink.setAttribute('aria-busy','true');
    rink.classList.add('skating');
    rink.querySelector('.ice-hint')?.classList.remove('ice-hint');
    for (const button of app.querySelectorAll('.actions button,.floe:enabled')) button.disabled = true;
    if (botIce) {
      const placed = cell(block);
      placed.classList.add('frozen','queued');
      placed.innerHTML = cubeIcon();
      raiseIce(placed);
      app.querySelector('.rink-team.blue b').textContent = state.stock.blue;
      prompt.innerHTML = label('蓝队放冰啦','lán duì fàng bīng la');
      timer = setTimeout(go,530);
    } else go();

    function go() {
      const jump = via !== null;
      const duration = jump ? 680 : 470;
      const racer = rink.querySelector(`[data-penguin="${side}"]`);
      const lean = Math.sign(to%size-from%size) || (side==='orange' ? 1 : -1);
      racer.style.setProperty('--goal',icePosition(to));
      racer.style.setProperty('--lean',lean);
      racer.style.setProperty('--travel',duration+'ms');
      if (jump) racer.style.setProperty('--via',icePosition(via));
      racer.classList.toggle('vault',jump);
      racer.classList.add('moving');
      prompt.innerHTML = jump ? label('借力跳！','jiè lì tiào') : label('哧溜，滑过去！','chī liū, huá guò qù');
      playSound('skate',{ jump, duration, side });
      cell(to).style.setProperty('--travel',duration+'ms');
      cell(to).insertAdjacentHTML('beforeend',svg(`<ellipse class="skid" cy="32" rx="35" ry="12" stroke="white" stroke-width="4" fill="none"/>
        ${[-1,1].map(k=>`<g transform="translate(${28*k} 31) scale(${k} 1)">
          <path class="spray" fill="#fff" d="M0 0Q1-16 16-18Q18-10 0 0M5 2Q19-6 26 1Q24 7 5 2"/></g>`).join('')}`,
        '-50 -50 100 100','burst'));
      // 慢帧也等到落地再换手。弹窗、重开或退出后，旧动画不再推进棋局。
      const landed = () => {
        if (travelling && state?.last===last && !dialog.open) timer = setTimeout(play,100);
      };
      const motion = racer.getAnimations().find(a=>a.animationName===(jump?'ice-over':'ice-run'));
      if (motion) motion.finished.then(landed,landed);
      else landed();
    }
  }

  function wildTurn(busy) {
    const beach = game==='crab';
    const teams = ['red','blue'].map(side=>`<div class="wild-team ${side}" ${!state.winner && state.turn===side ? 'aria-current="true"' : ''}>
      ${svg(Art.wildKid(game,side),'0 0 100 100','wild-face')}
      ${label(...sideName(side))}<b>${state.score[side]}${beach ? `<small>/${state.goal}</small>` : ''}</b></div>`).join('');
    let prompt;
    if (state.winner) prompt = status(false);
    else if (busy) prompt = state.passed ? label('红队等一轮','hóng duì děng yì lún') : label('蓝队想一想','lán duì xiǎng yi xiǎng');
    else if (message) prompt = message;
    else if (selected!==null) {
      if (!beach) prompt = label('小芽长，箭头跳','xiǎo yá zhǎng, jiàn tóu tiào');
      else if (Games.crab.moves(state,selected).some(a=>a.push)) prompt = label('点双箭头，推！','diǎn shuāng jiàn tóu, tuī');
      else prompt = label('点箭头，排队走','diǎn jiàn tóu, pái duì zǒu');
    } else if (state.passed) prompt = label(...sideName(state.passed)) + label('等一轮，你继续','děng yì lún, nǐ jì xù');
    else prompt = label(...sideName(state.turn)) + (beach?label('点一只螃蟹','diǎn yì zhī páng xiè'):label('点一只蘑菇','diǎn yì zhī mó gu'));
    return `<div class="turn sky-turn wild-turn" role="status"><div class="sky-scores">${teams}</div>
      <div class="sky-prompt">${prompt}</div></div>`;
  }

  function wildToken(side) {
    return `<span class="wild-token">${svg(Art.wildKid(game,side),'0 0 100 100','wild-body')}</span>`;
  }

  function wildBoard(busy) {
    const { size,board,turn,winner,last } = state;
    const beach = game==='crab';
    const map = beach ? Games.crab.map(size) : null;
    const w = beach ? size+.56 : size;
    const h = beach ? (size-1)*.866+1.75 : size;
    const options = selected===null ? [] : Games[game].moves(state,selected);
    const suggestion = options.find(a=>a.to===hint);
    const cells = board.map((side,i)=>{
      const pt = map?.points[i];
      const col = beach ? pt.col : i%size, row = beach ? pt.y+map.radius : Math.floor(i/size);
      const x = beach ? w*.5 + pt.x : col+.5, y = beach ? h*.5+pt.y*.866 : row+.5;
      const action = options.find(a=>a.to===i);
      const cls = ['wild-cell'];
      if (side) cls.push('has-kid');
      if (i===selected) cls.push('picked');
      if (i===hint) cls.push('wild-hint');
      if (last?.to===i && selected===null) cls.push('just-moved');
      if (suggestion && (beach ? suggestion.chain : suggestion.changed).includes(i)) cls.push('involved');
      const value = side ? sideName(side)[0]+(beach?'螃蟹':'蘑菇') : '空格';
      let name = `${row+1} 行 ${col+1} 号 ${value}`, token = side ? wildToken(side) : '';
      if (action) {
        cls.push('wild-target');
        if (beach) {
          const { push,power,dir,out } = action;
          if (push) cls.push('shove');
          if (out) cls.push('to-sea');
          const path = push ? 'M-17-14L-4 0L-17 14M2-14L15 0L2 14' : 'M-16 0H16M2-14L16 0L2 14';
          name += push ? ` ${power} 推 ${push}${out?' 得一分':''}` : ` ${power} 只往前走`;
          token += `<span class="march">${svg(`<path d="${path}" transform="rotate(${dir*60})" stroke="currentColor"
            stroke-width="8" fill="none"/>`,'-30 -30 60 60')}</span>`;
        } else {
          name += (action.jump?' 跳两格':' 长一只')+` 变色 ${action.changed.length} 只`;
          const mirror = col<selected%size?-1:1;
          const marker = action.jump ? `<path transform="translate(50 50) scale(${mirror} 1)" d="M-30 17Q-5-54 30 4L28-16M30 4L10-1"
            stroke="currentColor" stroke-width="11" fill="none"/>` : '<use href="#baby-leaf"/>';
          token += `<span class="grow-mark ${action.jump?'jump-to':'seed-at'}">${svg(marker,'0 0 100 100')}</span>`;
        }
      }
      const enabled = !busy && !winner && (side===turn || action);
      const tile = beach ? svg('<use href="#island-hex"/>','-50 -50 100 100','sand-tile') : '<span class="moss"></span>';
      return `<button data-at="${i}" class="${cls.join(' ')}" ${enabled?'':'disabled'}
        ${side===turn ? `aria-pressed="${i===selected}"`:''} aria-label="${name}${hint===i?' 推荐':''}"
        style="left:${x/w*100}%;top:${y/h*100}%">${tile}${token}</button>`;
    }).join('');
    const details = beach ? `<span class="tide-clock" aria-label="还有 ${state.tide} 步涨潮">${label('涨潮','zhǎng cháo')} ${state.tide}</span>
      ${svg('<use href="#scallop" transform="rotate(32)"/>','-26 -26 52 52','board-shell')}
      ${svg('<use href="#shell-star" transform="rotate(22)"/>','-26 -26 52 52','board-starfish')}` : '';
    return `<div class="frame"><div class="board ${game} wild-board" role="group" aria-label="${games[game].name}棋盘"
      aria-busy="${busy}" style="aspect-ratio:${w}/${h};--pitch:${100/w}%">${details}${cells}</div></div>`;
  }

  function tapWild(at) {
    if (state.board[at]!==state.turn) return selected!==null && move(selected,at);
    selected = selected===at ? null : at;
    hint = null;
    message = '';
    if (selected!==null && !Games[game].moves(state,selected).length) {
      message = label('走不了，换一只','zǒu bù liǎo, huàn yì zhī');
    }
    playSound('select');
    play();
  }

  function wildMotion() {
    const a = state.last;
    if (lowMotion.matches) {
      playSound(game==='crab' ? (a.out?'surf':'move') : (a.changed.length?'spore':'move'),a.side==='blue');
      return play();
    }
    travelling = true;
    const field = app.querySelector('.wild-board');
    field.setAttribute('aria-busy','true');
    field.classList.add('in-motion');
    for (const el of app.querySelectorAll('.wild-cell:enabled,.hint')) el.disabled = true;
    const cell = at=>field.querySelector(`[data-at="${at}"]`);
    const prompt = app.querySelector('.sky-prompt');
    if (game==='crab') return shove(a,cell,prompt);
    bloom(a,cell,prompt);
  }

  function shove(a,cell,prompt) {
    const { power,push,chain,dir,side,out } = a;
    const dx = [1,.5,-.5,-1,-.5,.5][dir], dy = [0,1,1,0,-1,-1][dir];
    const duration = push ? 640 : 450;
    prompt.innerHTML = push ? label(`${power} 推 ${push}`,`${power} tuī ${push}`) + (out?label('得一分！','dé yì fēn'):'') :
      power>1 ? label('一起走！','yì qǐ zǒu') : label('横着走！','héng zhe zǒu');
    chain.forEach((i,j)=>{
      const pad = cell(i);
      const dive = out && j===chain.length-1;
      pad.classList.add('scuttle',j<power?'helping':'bumped');
      if (dive) {
        pad.classList.add('dives');
        const drops = [-78,-50,-25,6,36,63,85].map((angle,k)=>`<g transform="rotate(${angle})">
          <g class="spritz"><path d="M0 0Q-14-11 0-21Q11-12 0 0" fill="${k%2?'#6defff':'#defeff'}" stroke="#fff" stroke-width="2"/></g></g>`).join('');
        pad.insertAdjacentHTML('beforeend',`<span class="sea-foam">${svg(`<ellipse class="surf-ring" cy="5" rx="37" ry="19" fill="#8bfffa" stroke="white" stroke-width="5"/>${drops}`,'-50 -50 100 100')}</span>`);
      }
      pad.style.cssText += `;--sx:${dx*100}%;--sy:${dy*100}%;--lean:${Math.sign(dx)};--run:${duration}ms`;
    });
    playSound('scurry',{side,push,out,duration});
    timer = setTimeout(play,duration+(out?350:65));
  }

  function bloom(a,cell,prompt) {
    const { from,to,side,jump,changed } = a;
    const { size } = state;
    const dx = to%size-from%size, dy = Math.floor(to/size)-Math.floor(from/size);
    const start = cell(from), end = cell(to);
    const touch = jump ? 435 : 278;
    const step = 62;
    start.style.cssText += `;--sx:${dx*100}%;--sy:${dy*100}%;--lean:${Math.sign(dx)||1}`;
    start.classList.add(jump?'flying-cap':'planting');
    if (!jump) {
      start.insertAdjacentHTML('beforeend','<span class="seed-flight"><i></i></span>');
      end.classList.add('sprouting');
      end.insertAdjacentHTML('beforeend',wildToken(side));
    }
    prompt.innerHTML = (jump ? label('跳两格','tiào liǎng gé') : label('长一只','zhǎng yì zhī')) +
      (changed.length ? label(`变色 ${changed.length} 只`,`biàn sè ${changed.length} zhī`) : '');
    end.style.setProperty('--touch',touch+'ms');
    const sparks = Array.from({length:8},(_,i)=>`<g transform="rotate(${i*45})"><g class="dust">
      ${Art.sparkle(0,-28,i%2?.76:1.04,i%2?'#fff':'#ffdf44')}</g></g>`).join('');
    end.insertAdjacentHTML('beforeend',svg(`<circle class="spore-ring" r="41" stroke-width="4" fill="none" stroke="#fff9ab"/>${sparks}`,'-50 -50 100 100','spores'));
    // 先按与来路的夹角排序，再逐只弹起、转身换色。试算和重绘都不改变原棋局。
    const angle = i => Math.atan2(Math.floor(i/size)-Math.floor(to/size),i%size-to%size);
    const order = i => (angle(i)-angle(from)+Math.PI*2)%(Math.PI*2);
    [...changed].sort((i,j)=>order(i)-order(j)).forEach((at,i)=>{
      const pad = cell(at);
      pad.classList.add('changing');
      pad.style.setProperty('--wait',`${touch+80+i*step}ms`);
      pad.insertAdjacentHTML('beforeend',wildToken(side));
    });
    playSound('bloom',{side,jump,touch,step,count:changed.length});
    timer = setTimeout(play,touch+Math.max(jump?310:475,changed.length*step+495));
  }

  function board(busy) {
    if (game in wildSizes) return wildBoard(busy);
    if (game === 'ice') return iceBoard();
    if (game === 'halma') return pondBoard(busy);
    if (game === 'reversi') return skyBoard(busy);
    if (game === 'flight') return flightBoard(busy);
    if (game === 'jungle') return jungleBoard(busy);
    const chess = game === 'xiangqi';
    const cols = chess ? 9 : 15;
    const targets = chess && selected !== null && level === 'easy' ?
      Games.xiangqi.moves(state, selected).map(pair => pair[1]) : [];
    const cells = state.board.map((piece, at) => {
      const classes = ['point'];
      if (targets.includes(at)) classes.push('target');
      if (at === selected) classes.push('selected');
      if (at === hint) classes.push('suggestion');
      const latest = at === (chess ? state.last?.[1] : state.last);
      const winning = state.line?.includes(at);
      if (latest) classes.push('latest');
      if (winning) classes.push('winning');
      let token = '';
      let name = '空位';
      if (piece) {
        name = sides[piece[0]][0];
        if (chess) {
          name += figures[piece][0];
          token = chessPiece(piece);
        } else {
          const face = latest || winning ? Art.stoneFace(winning) : '';
          token = `<span class="stone ${piece}">${face}</span>`;
        }
      }
      return `<button class="${classes.join(' ')}" data-at="${at}" aria-label="${Math.floor(at / cols) + 1} 行 ${at % cols + 1} 列 ${name}">${token}</button>`;
    }).join('');
    return `<div class="frame"><div class="board ${game}" role="group" aria-label="${games[game].name}棋盘" aria-busy="${busy}">
      ${grid(chess ? 10 : 15,cols)}
      ${chess ? `<div class="river">${label('楚河','chǔ hé')}${label('汉界','hàn jiè')}</div>` : ''}
      ${cells}</div></div>`;
  }

  // 13 个位置旋转四次构成外圈。每个机场的起飞点挨着该队的第一格。
  function rotate([x, y], turns) {
    for (let i = 0; i < turns; i++) [x, y] = [100 - y, x];
    return [x, y];
  }

  const quadrant = [
    [56.4, 4.4], [62.8, 4.4], [67.35, 8.95], [67.35, 15.35], [67.35, 21.75], [67.35, 28.15],
    [71.85, 32.65], [78.25, 32.65], [84.65, 32.65], [91.05, 32.65], [95.6, 37.2], [95.6, 43.6], [95.6, 50],
  ];
  const track = teams.flatMap((_, side) => quadrant.map(point => rotate(point, side)));

  function planePoint(side, id, distance) {
    if (distance === -2) return rotate([78.8 + id % 2 * 12.2, 9 + Math.floor(id / 2) * 12.2], side);
    if (distance === -1) return rotate([58, 12.4], side);
    if (distance < 52) return track[Games.flight.trackIndex(side, distance)];
    return rotate([50, 10.8 + 6.4 * (distance - 52)], side);
  }

  function airport(side, active) {
    const color = teams[side];
    const berths = state.planes[side].map((distance, id) => {
      const [x, y] = planePoint(0, id, -2);
      return `<g transform="translate(${x} ${y})">
        <circle r="5.03" fill="#fff" opacity="${distance === -2 ? 1 : .55}"/>
        ${distance === 57 ? Art.star(0, 0, .195) : ''}
      </g>`;
    }).join('');
    return `<g transform="rotate(${side * 90} 50 50)">
      <rect x="71.8" y="2" width="26.2" height="26.2" rx="5" fill="${color}"
        fill-opacity="${active ? .28 : .12}" stroke="${color}" stroke-opacity="${active ? 1 : .35}"
        stroke-width="${active ? .88 : .38}"/>
      ${berths}
      <path d="M58 12L56.4 4.4" stroke="${color}" stroke-width=".7" stroke-dasharray=".6 1.25"/>
      <circle cx="58" cy="12.4" r="3.4" fill="${color}" opacity=".18"/>
      <path d="M56.4 13.3L57.8 11.2L59.6 12.8" stroke="${color}" fill="none" stroke-width="1"/>
      <rect x="47" y="7.8" width="6" height="38.8" rx="3" fill="${color}" opacity=".15"/>
      ${Array.from({ length: 6 }, (_, i) => `<g transform="translate(50 ${10.8 + i * 6.4})">
        <circle r="2.6" fill="${color}" opacity=".8"/>
        <path d="M-1.12-.45L0 .65L1.12-.45" stroke="white" stroke-width=".76" fill="none"/>
      </g>`).join('')}
    </g>`;
  }

  function flightMap() {
    const airports = teams.map((_, side) => airport(side, state.turn === side)).join('');
    const runway = track.map(([x, y], index) => {
      const side = index % 4;
      const shortcut = index === Games.flight.trackIndex(side, 20);
      return `<g transform="translate(${x} ${y})">
        <circle r="2.76" fill="${teams[side]}" opacity="${shortcut ? 1 : .68}"/>
        ${shortcut ? '<path d="M.75-2L-1.55.25H-.22L-.77 2L1.55-.42H.22Z" fill="white"/>' : ''}
      </g>`;
    }).join('');
    return svg(`${airports}
      <polygon points="${track.join(' ')}" fill="none" stroke="#deeaf1" stroke-width="6.2"/>
      ${runway}<circle cx="50" cy="50" r="5.5" fill="#fff" stroke="#ffe1a0" stroke-width=".44"/>
      ${Art.star(50,50,.233)}
      <path d="M48.95 49.85v.52M51.05 49.85v.52M49.4 51.1q.6 .74 1.2 0" stroke="#844622" stroke-width=".42" fill="none"/>`,
    '0 0 100 100', 'grid-lines');
  }

  function flightBoard(busy) {
    const options = busy ? [] : Games.flight.options(state);
    const choosing = options.length > 1;
    const centers = state.planes.map((team, side) => team.map((distance, id) =>
      distance === 57 ? null : planePoint(side, id, distance)));
    const occupied = centers.flat().filter(Boolean);

    function badgeStyle(center, kind) {
      const point = Art.badgePosition(center, occupied, kind === 'stack');
      occupied.push(point);
      const [x, y] = point.map((value, axis) => (value - center[axis]).toFixed(1));
      return `--${kind}-x:${x};--${kind}-y:${y};`;
    }

    const tokens = state.planes.map((team, side) => team.map((distance, id) => {
      const parked = distance === -2;
      if (distance === 57 || (!parked && team.indexOf(distance) !== id)) return '';
      const count = parked ? 1 : team.filter(position => position === distance).length;
      const center = centers[side][id];
      const [x, y] = center;
      const active = side === state.turn && choosing && (parked ? state.dice === 6 : options.includes(id));
      let badges = count > 1 ? badgeStyle(center, 'stack') : '';
      if (active && !parked) badges += badgeStyle(center, 'number');
      const stack = count > 1 ? `，共 ${count} 架` : '';
      const title = `${sides[side][0]} ${id + 1} 号机${parked ? ' 起飞' : stack}`;
      return `<button data-plane="${side}-${id}" data-distance="${distance}"
        class="plane ${parked ? 'parked' : ''} ${active ? 'allowed' : ''}"
        style="--team:${teams[side]};left:${x}%;top:${y}%;${badges}" ${active ? '' : 'disabled'} aria-label="${title}">
        ${Art.planeToken(side, active && !parked ? id + 1 : null, count)}
      </button>`;
    }).join('')).join('');
    return `<div class="frame"><div class="board flight" role="group" aria-label="飞行棋棋盘" aria-busy="${busy}">
      ${flightMap()}${tokens}</div></div>`;
  }

  // 先为骰子确定点数，最后正对玩家的那一面与棋局使用同一个值。
  const faces = [
    [0, 0, [4]], [0, 90, [0, 8]], [-90, 0, [0, 4, 8]],
    [90, 0, [0, 2, 6, 8]], [0, -90, [0, 2, 4, 6, 8]], [0, 180, [0, 2, 3, 5, 6, 8]],
  ];
  function dieFace(value) {
    const [x, y, dots] = faces[value - 1];
    return `<span class="die-face" data-value="${value}" style="--x:${x}deg;--y:${y}deg">
      ${dots.map(dot => `<i style="grid-area:${1 + Math.floor(dot / 3)}/${1 + dot % 3}"></i>`).join('')}
    </span>`;
  }

  function cube(value) {
    const [x, y] = faces[value - 1];
    return `<span class="die-view" aria-hidden="true">
      <span class="die-cube" style="--rx:${-x}deg;--ry:${-y}deg">
        ${faces.map((_, i) => dieFace(i + 1)).join('')}
      </span>
    </span>`;
  }

  function flightActions(busy) {
    if (!state.dice) {
      if (busy) return '';
      return action('roll', cube(5) + label('掷骰子','zhì tóu zi'), 'primary');
    }
    const result = `<span class="roll-value" aria-label="${state.dice} 点">${dieFace(state.dice)}</span>`;
    const options = Games.flight.options(state);
    if (busy || options.length <= 1) {
      let next = label('向前飞','xiàng qián fēi');
      if (options.length === 0) next = label('下次再飞','xià cì zài fēi');
      else if (options.length === 1 && state.planes[state.turn][options[0]] === -2) next = label('起飞啦！','qǐ fēi la');
      else if (busy) next = label('选飞机','xuǎn fēi jī');
      return `<span class="flight-info">${result}${next}</span>`;
    }
    const buttons = options.map(id => {
      const parked = state.planes[state.turn][id] === -2;
      const title = parked ? '起飞' : `选择${id + 1}号机`;
      return `<button data-pick="${id}" aria-label="${title}" style="--team:${teams[state.turn]}">
        ${parked ? label('起飞', 'qǐ fēi') : `<strong>${id + 1}</strong>`}
      </button>`;
    });
    return result + buttons.join('');
  }

  function flightStatus(busy) {
    if (busy) return label('电脑回合','diàn nǎo huí hé');
    if (state.dice) {
      const count = Games.flight.options(state).length;
      if (count > 1) return label('选一架飞机','xuǎn yí jià fēi jī');
      if (!count) return label('要掷到 6 哦','yào zhì dào liù o');
      return label(`掷到 ${state.dice} 点`, `zhì dào ${state.dice} diǎn`);
    }
    if (state.last?.turn === state.turn) return label('再掷一次','zài zhì yí cì');
    const waiting = state.planes[state.turn].every(p => p === -2 || p === 57);
    if (waiting) return label('掷 6 起飞','zhì liù qǐ fēi');
    return label('轮到你啦','lún dào nǐ la');
  }

  function status(busy) {
    if (state.winner === 'draw') return label('和棋啦！','hé qí la');
    if (state.winner !== null) return label(...sideName(state.winner)) + label('赢啦！','yíng la');
    const text = label(...sideName(state.turn));
    if (game === 'flight') return text + `<span class="flight-message">${flightStatus(busy)}</span>`;
    if (busy) return text + label('思考中','sī kǎo zhōng');
    if (message) return text + message;
    if (game === 'jungle' && selected !== null) return text + jungleTip(selected);
    if (game === 'xiangqi' && Games.xiangqi.inCheck(state.board,state.turn)) {
      return text + label('被将军啦！','bèi jiāng jūn la');
    }
    return text + label('轮到你啦','lún dào nǐ la');
  }

  function hasHint() {
    return level === 'easy' || level === 'normal';
  }

  function play(moved = false) {
    clearTimeout(timer);
    travelling = false;
    const finished = state.winner !== null;
    flipping = moved && game === 'reversi' && !lowMotion.matches;
    const busy = flipping || (game==='town' && ['walk','report'].includes(state.phase)) || (!finished && mode === 'solo' && state.turn !== Games.human[game]);
    const entry = games[game];
    let controls;
    if (finished && !flipping) controls = action('result',label('看结果','kàn jié guǒ'),'primary');
    else if (game==='town') controls = townActions(busy);
    else if (game === 'flight') controls = flightActions(busy);
    else if (game === 'ice') controls = iceActions(busy);
    else controls = hasHint() ? action('hint',icon('hint') + label('看提示','kàn tí shì'),'hint') : '';
    const side = flipping ? state.board[state.last] : state.winner ?? state.turn;
    const color = teams[side] || { b:game === 'jungle' ? '#2784ed' : '#423a39', w:'#fff', r:'#e35843', draw:'#39b491' }[side];
    const portrait = game === 'jungle' && selected !== null ? Art.animal(state.board[selected][1], 'avatar') : avatar(game);
    const badge = mode==='solo' && game!=='town' ?
      `<span class="difficulty ${level}">${label(...extendedLevels[level])}</span>` : '';
    const header = `<header>${control('leave','home','返回选棋')}
      <div class="match-title"><h1>${label(entry.name,entry.pinyin)}</h1>${badge}</div>${volume()}</header>`;
    const actions = `<div class="actions ${busy && !finished ? 'busy' : ''}">${controls}</div>`;
    const tools = `<div class="tools">
      ${actions}
      <div class="utility">
        ${action('rules',icon('rules') + label('怎么玩','zěn me wán'))}
        ${action('reset',icon('replay') + label('重新来','chóng xīn lái'))}
      </div>
    </div>`;
    // 冰场换手时保留两只企鹅和队伍头像，避免重建 SVG、重置眨眼动画。
    const iceMatch = game==='ice' && app.querySelector('.match.ice');
    if (iceMatch) {
      iceMatch.dataset.turn = side;
      iceMatch.querySelector('.actions').outerHTML = actions;
    } else {
      const turn = game==='town' ? townTurn() : game in wildSizes ? wildTurn(busy) : game === 'ice' ? iceTurn() :
        game === 'halma' ? pondTurn(busy) : game === 'reversi' ? skyTurn(busy,side) :
        `<div class="turn" role="status">${portrait}
          <span class="bubble"><i style="background:${color}"></i>${status(busy)}</span>
        </div>`;
      app.innerHTML = `<section class="match ${game}" data-turn="${side}">
        ${game==='town' ? townBoard(busy,header,turn,actions) : header+turn+board(busy)+tools}
      </section>`;
    }
    if (game==='ice') refreshIce(busy);
    if (game==='town') fitTown();
    if (busy) app.querySelector('.hint')?.setAttribute('disabled','');
    if (game==='town' && !finished) return runTown(busy,moved);
    if (flipping) return flipCoins();
    const captured = moved && state.captured;
    const leap = moved && game === 'jungle' && isLeap(...state.last);
    if (captured || moved && game === 'jungle') animateMove(captured);
    const pause = leap && !lowMotion.matches ? 850 : 650;
    if (finished) {
      timer = setTimeout(showResult, pause);
    } else if (game === 'flight') {
      scheduleFlight(busy);
    } else if (busy) {
      const passed = (game === 'reversi' || game === 'mushroom') && state.passed;
      timer = setTimeout(computer, passed ? 1200 : (captured || leap) && !lowMotion.matches ? pause : 470);
    }
  }

  function start() {
    closeDialog();
    if (hideLevels()) level = 'easy';
    placing = false;
    const size = game === 'reversi' ? skySize : game === 'halma' ? frogSize : game === 'ice' ? rinkSize : wildSizes[game];
    state = Games[game].start(game==='town'?townLimit:size);
    selected = hint = null;
    message = '';
    play();
  }

  function move(...args) {
    if (!Games[game].play(state,...args)) return false;
    if (game === 'ice' || game in wildSizes) {
      selected = hint = null;
      message = '';
      if (game==='ice') skate();
      else wildMotion();
      return true;
    }
    if (game === 'halma' && !lowMotion.matches) {
      message = '';
      selected = hint = null;
      hopFrog();
      return true;
    }
    if (game === 'jungle' && isLeap(...state.last)) {
      if (!state.captured || !lowMotion.matches) playSound('jump');
    } else if (game === 'reversi') {
      if (lowMotion.matches) playSound('move', state.board[state.last] === 'moon');
    } else if (!state.captured) playSound('move', state.turn === Games.human[game]);
    message = '';
    selected = hint = null;
    play(true);
    return true;
  }

  const lowMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function scheduleFlight(busy) {
    if (!state.dice) {
      if (busy) roll();
      return;
    }
    const options = Games.flight.options(state);
    if (!options.length) {
      timer = setTimeout(() => {
        Games.flight.pass(state);
        play();
      }, busy ? 320 : 670);
    } else if (busy) {
      timer = setTimeout(() => movePlane(Games.flight.pick(state, level)), 210);
    } else if (options.length === 1) {
      timer = setTimeout(() => movePlane(options[0]), 320);
    }
  }

  function setFlightActivity(text, controls) {
    clearTimeout(timer);
    const board = app.querySelector('.board');
    board.setAttribute('aria-busy', 'true');
    for (const button of board.querySelectorAll('.allowed')) {
      button.disabled = true;
      button.classList.remove('allowed');
      button.querySelector('strong')?.remove();
    }
    app.querySelector('.flight-message').innerHTML = text;
    app.querySelector('.actions').innerHTML = `<span class="flight-info">${controls}</span>`;
    return board;
  }

  function roll() {
    if (!Games.flight.roll(state)) return;
    const busy = mode === 'solo' && state.turn !== Games.human.flight;
    const duration = busy ? 350 : 790;
    const stage = `<span class="roll-stage" style="--roll-time:${duration}ms">${cube(state.dice)}</span>`;
    const board = setFlightActivity(busy ? flightStatus(true) : label('掷骰子啦','zhì tóu zi la'),
      busy ? stage : label('转呀转…','zhuàn ya zhuàn'));
    if (!busy) {
      board.insertAdjacentHTML('beforeend', stage);
      if (!lowMotion.matches) playSound('roll');
    }
    timer = setTimeout(() => {
      if (!busy) playSound(state.dice === 6 ? 'six' : 'select');
      play();
    }, lowMotion.matches ? 160 : duration + (busy ? 60 : 210));
  }

  function flyingToken(board, side) {
    const token = document.createElement('span');
    token.className = 'plane flying';
    token.style.setProperty('--team', teams[side]);
    token.innerHTML = Art.planeToken(side);
    board.append(token);
    return token;
  }

  function animatePlane(token, side, id, from, steps, busy) {
    // 路径用棋盘百分比表示，转动屏幕时仍然对准格子。
    const frames = [];
    let elapsed = 0;
    function point(x, y, scale, time, bank = 0) {
      const transform = `scale(${scale}) rotate(${bank}deg)`;
      frames.push({ left: `${x}%`, top: `${y}%`, transform, offset: time });
    }
    let [x, y] = planePoint(side, id, from);
    // 以腾空时的最大尺寸渲染，落地时缩到格子大小，避免起飞放大时发糊。
    const onTrack = .43;
    point(x, y, from === -2 ? .70 : onTrack, 0);
    for (const distance of steps) {
      const [nextX, nextY] = planePoint(side, id, distance);
      const leap = from === -2 || distance - from > 1;
      const duration = leap ? (busy ? 240 : 470) : (busy ? 78 : 145);
      point((x + nextX) / 2, (y + nextY) / 2 - (leap ? 7 : 1.3),
        leap ? 1 : .66, elapsed + duration / 2, Math.sign(nextX - x) * (leap ? 12 : 5));
      elapsed += duration;
      point(nextX, nextY, onTrack, elapsed);
      x = nextX;
      y = nextY;
      from = distance;
    }
    for (const frame of frames) frame.offset /= elapsed;
    token.animate(frames, { duration: elapsed, fill: 'both' });
    return elapsed;
  }

  function announceHit(targets) {
    const [name, reading] = sides[targets[0].side];
    app.querySelector('.flight-message').innerHTML = label('撞机啦！','zhuàng jī la');
    const sameTeam = targets.every(hit => hit.side === targets[0].side);
    app.querySelector('.flight-info ruby').outerHTML = sameTeam
      ? label(`${name}回机场`, `${reading} huí jī chǎng`)
      : label('对手回机场','duì shǒu huí jī chǎng');
    playSound('hit');
  }

  function returnToAirport(board, turn, targets, busy) {
    const [x, y] = planePoint(turn, 0, targets[0].at);
    const duration = busy ? 470 : 650;
    const sparks = Art.sparkle(-13, -9, .65) + Art.star(8, -14, .48) + Art.sparkle(13, 8, .58);
    const burst = document.createElement('span');
    burst.className = 'flight-burst';
    burst.style.left = `${x}%`;
    burst.style.top = `${y}%`;
    burst.innerHTML = svg(sparks, '-25 -25 50 50');
    board.append(burst);
    const first = planePoint(targets[0].side, 0, -2);
    const last = planePoint(targets[0].side, 3, -2);
    const [homeX, homeY] = first.map((value, i) => (value + last[i]) / 2);
    const inGroup = targets.length > 1;
    targets.forEach(({ side, id }) => {
      // 同格的飞机共用一枚棋子，撞开后分别飞回自己的停机位。
      board.querySelector(`[data-plane="${side}-${id}"]`)?.remove();
      const token = flyingToken(board, side);
      token.classList.add('returning');
      const [endX, endY] = planePoint(side, id, -2);
      // 到达弧顶时按停机位排开，靠近边缘时给机翼留出空间。
      const midX = inGroup ? Math.max(14, Math.min(86, (x + homeX) / 2)) + endX - homeX : (x + endX) / 2;
      const midY = inGroup ? Math.max(14, (y + homeY) / 2 - 10) + endY - homeY : Math.max(8, (y + endY) / 2 - 10);
      const frames = Array.from({ length: 9 }, (_, frame) => {
        const t = frame / 8;
        const lift = 4 * t * (1 - t);
        const arc = (a, mid, b) => a + (b - a) * t + (mid - (a + b) / 2) * lift;
        const scale = arc(.43, inGroup ? .7 : .9, .7);
        const tilt = (endX > x ? 22 : -22) * lift;
        return { left:`${arc(x, midX, endX)}%`, top:`${arc(y, midY, endY)}%`,
          transform:`scale(${scale}) rotate(${tilt}deg)` };
      });
      token.animate(frames, { duration, easing:'ease-in-out', fill:'both' });
    });
    return duration;
  }

  function movePlane(id) {
    const { turn, dice, planes } = state;
    const from = planes[turn][id];
    const busy = mode === 'solo' && turn !== Games.human.flight;
    const representative = from === -2 ? id : planes[turn].indexOf(from);
    if (!Games.flight.play(state, id)) return;
    const { steps, next, hits } = state.last;
    let text = label(`前进 ${dice} 格`, `qián jìn ${dice} gé`);
    if (from === -2) text = label('起飞啦！','qǐ fēi la');
    else if (next === 57) text = label('到家啦！','dào jiā la');
    else if (steps.length > dice) {
      text = next === 33 ? label('飞捷径！','fēi jié jìng') : label('跳四格！','tiào sì gé');
    } else if (from + dice > 57) text = label('往回飞','wǎng huí fēi');

    const result = `<span class="roll-value" aria-label="${dice} 点">${dieFace(dice)}</span>`;
    const controls = result + label('飞行中','fēi xíng zhōng');
    const board = setFlightActivity(text, controls);
    const origin = board.querySelector(`[data-plane="${turn}-${representative}"]`);
    const remaining = planes[turn].filter((pos, other) => other !== id && pos === from).length;
    if (from === -2 || !remaining) origin.remove();
    else origin.innerHTML = Art.planeToken(turn, null, remaining);
    if (!busy) playSound('move');
    function finish() {
      if (next === 57) playSound('land');
      play();
    }
    if (lowMotion.matches || !board.animate) {
      if (!hits.length) return finish();
      board.parentElement.outerHTML = flightBoard(true);
      announceHit(hits);
      timer = setTimeout(finish, 480);
      return;
    }

    // 撞机时在落点停一下，等对手回到机场再继续跳。整段走棋只用一个可取消的计时器。
    const token = flyingToken(board, turn);
    function advance(start) {
      let end = start;
      let targets;
      do {
        const at = steps[end++];
        targets = hits.filter(hit => hit.at === at);
      } while (!targets.length && end < steps.length);
      if (start > 0) {
        app.querySelector('.flight-message').innerHTML = text;
        app.querySelector('.flight-info').innerHTML = controls;
      }
      const duration = animatePlane(token, turn, id, steps[start - 1] ?? from, steps.slice(start, end), busy);
      timer = setTimeout(() => {
        if (!targets.length) return finish();
        announceHit(targets);
        const pause = returnToAirport(board, turn, targets, busy);
        timer = setTimeout(() => end < steps.length ? advance(end) : finish(), pause);
      }, duration);
    }
    advance(0);
  }

  function computer() {
    if (dialog.open || !state || state.winner !== null) return;
    const next = Games[game].pick(state, level);
    if (Array.isArray(next)) move(...next);
    else move(next);
  }

  function showHint() {
    if (!hasHint() || game === 'flight') return;
    if (game === 'ice') return iceHint();
    if (game === 'gomoku' || game === 'reversi') hint = Games[game].pick(state, 'hard');
    else {
      const next = Games[game].pick(state, 'hard', selected) || Games[game].pick(state,'hard');
      if (next) [selected, hint] = next;
    }
    message = label('试试这里','shì shi zhè lǐ');
    play();
  }

  function tapCell(at) {
    if (game in wildSizes) return tapWild(at);
    if (game === 'ice') return tapIce(at);
    if (game === 'halma') return tapFrog(at);
    if (game === 'gomoku') return move(at);
    if (game === 'reversi') {
      if (!move(at) && !lowMotion.matches) {
        for (const star of app.querySelectorAll('.move-star')) {
          star.animate?.([{ scale:1 },{ scale:1.42 },{ scale:1 }], { duration:380, iterations:2 });
        }
      }
      return;
    }
    if (game !== 'xiangqi' && game !== 'jungle') return;
    if (state.board[at]?.[0] === state.turn) {
      selected = selected === at ? null : at;
      message = '';
      hint = null;
      playSound('select');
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

  function skyResult() {
    const { sun, moon } = Games.reversi.count(state);
    return `<div class="sky-result" aria-label="太阳 ${sun} 颗 月亮 ${moon} 颗">
      ${Art.skyFace('sun')}${sun}<span>∶</span>${moon}${Art.skyFace('moon')}</div>`;
  }

  function showResult() {
    const mood = Games.resultFor(game,mode,state.winner);
    const { friend, reading } = games[game];
    const rank = game === 'jungle' && state.last ? Number(state.board[state.last[1]][1]) : 6;
    let title, caption;
    if (mood === 'win') {
      title = mode === 'local' ? label(...sideName(state.winner)) + label('赢啦！','yíng la') : label('你赢啦！','nǐ yíng la');
      if (game === 'gomoku') caption = label('五子连珠，星星亮啦！','wǔ zǐ lián zhū, xīng xing liàng la');
      if (game === 'xiangqi') caption = label('咚咚锵，棋王登场！','dōng dōng qiāng, qí wáng dēng chǎng');
      if (game === 'flight') caption = label('四架飞机都到家啦！','sì jià fēi jī dōu dào jiā la');
      if (game === 'halma') caption = label('呱呱，全队过河啦！','guā guā, quán duì guò hé la');
      if (game === 'ice') caption = label('冲线啦！金鱼奖章送给你！','chōng xiàn la, jīn yú jiǎng zhāng sòng gěi nǐ');
      if (game === 'town') caption = label('金松果奖杯送给你！','jīn sōng guǒ jiǎng bēi sòng gěi nǐ');
      if (game === 'crab') caption = label('贝壳送来星星珍珠！','bèi ké sòng lái xīng xing zhēn zhū');
      if (game === 'mushroom') caption = label('蘑菇王长出来啦！','mó gu wáng zhǎng chū lái la');
      if (game === 'jungle') caption = label(...Art.animals[rank]) + label('戴上皇冠啦！','dài shàng huáng guān la');
      if (game === 'reversi') caption = state.winner === 'sun' ? label('太阳跳起彩虹舞！','tài yáng tiào qǐ cǎi hóng wǔ') :
        label('月亮戴上星星皇冠！','yuè liang dài shàng xīng xing huáng guān');
    } else if (mood === 'hug') {
      title = label('抱抱你！','bào bao nǐ');
      caption = label('这局电脑赢了','zhè jú diàn nǎo yíng le') + '，' + label('下局加油！','xià jú jiā yóu');
    } else {
      title = label('打平啦！','dǎ píng la');
      caption = label(friend,reading) + label('和你击个掌！','hé nǐ jī ge zhǎng');
    }
    openDialog(`<div data-result="${mood}" data-scene="${game}">
      <div class="celebration">
        ${mood !== 'win' || game === 'xiangqi' ? '<div class="beams"></div>' + particles(mood) : ''}
        ${Art.finale(game, mood, state.winner, rank)}
      </div>
      ${control('dismiss','close','看棋盘')}
      <div class="result-text">
        <h2 id="dialog-title">${title}</h2>
        ${game === 'reversi' && state.board ? skyResult() : ''}
        ${game==='town' && state.lots ? townResult() : ''}
        <p>${caption}</p>
        <div class="options">
          ${action('home',icon('home') + label('选棋','xuǎn qí'))}
          ${action('replay',icon('replay') + label('再来一局','zài lái yì jú'),'primary')}
        </div>
      </div>
    </div>`, 'result');
    playSound(mood);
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
      if (!soundOn) sounds?.stop();
      try { localStorage.setItem('clubSound', soundOn ? 'on' : 'off'); } catch {}
      button.outerHTML = volume();
    }
    if (soundOn && !audio) {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (Audio) {
        audio = new Audio();
        sounds = createSounds(audio, Art.winBeats);
      }
    }
    if (soundOn && audio?.state === 'suspended') audio.resume();
    if (data.game) {
      game = data.game;
      mode = 'solo';
      level = 'easy';
      playSound('enter');
      return setup();
    }
    if (data.level || data.mode || data.size || data.frogs || data.rink || data.wild || data.length) {
      if (data.length) townLimit = Number(data.length);
      if (data.wild) wildSizes[game] = Number(data.wild);
      if (data.rink) rinkSize = Number(data.rink);
      if (data.frogs) frogSize = Number(data.frogs);
      if (data.size) skySize = Number(data.size);
      mode = data.mode || mode;
      level = data.level || level;
      dialog.querySelectorAll('[data-mode],[data-level],[data-size],[data-frogs],[data-rink],[data-wild],[data-length]').forEach(option => {
        const pressed = option.dataset.mode === mode || option.dataset.level === level ||
          Number(option.dataset.size) === skySize || Number(option.dataset.frogs) === frogSize ||
          Number(option.dataset.length) === townLimit || Number(option.dataset.rink) === rinkSize || Number(option.dataset.wild) === wildSizes[game];
        option.setAttribute('aria-pressed',String(pressed));
      });
      dialog.querySelector('.level-group').hidden = hideLevels();
      return playSound('select');
    }
    switch (data.action) {
      case 'sound': return playSound('enter');
      case 'dismiss': return dismiss();
      case 'home': return home();
      case 'replay':
      case 'start': start(); return playSound('start');
      case 'leave': return state.winner === null ? confirmChange('home') : home();
      case 'reset': return state.winner === null ? confirmChange('replay') : start();
      case 'rules': return help();
      case 'result': return showResult();
    }
    if (!state || flipping || travelling || state.winner !== null || (mode === 'solo' && state.turn !== Games.human[game])) return;
    if (game==='town') return townMove(data.action,data.lot===undefined?null:Number(data.lot));
    if (data.action === 'frost') {
      placing = !placing && selected === null;
      hint = selected = null;
      message = '';
      playSound('select');
      return play();
    }
    if (data.action === 'hint') return showHint();
    if (data.action === 'roll') return roll();
    if (data.at != null) return tapCell(Number(data.at));
    if (data.plane) return movePlane(Number(data.plane.split('-')[1]));
    if (data.pick != null) return movePlane(Number(data.pick));
  });

  document.querySelector('#landscape').innerHTML = Art.skyKit() + Art.frogKit() + Art.iceKit() +
    Art.wildKit() + Art.townKit() + Art.skyWorld() + Art.lilyPond() + Art.iceWorld() + Art.wildWorld('crab') + Art.wildWorld('mushroom') + Art.landscape();
  home();
})();
