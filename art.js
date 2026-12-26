const Art = (() => {
  // A 240 × 222 stage is shared by the tiles, players and closing scenes.
  const ink = '#603b2b';
  const figures = {
    rr: ['车', 'jū'], rn: ['马', 'mǎ'], re: ['相', 'xiàng'], ra: ['仕', 'shì'],
    rk: ['帅', 'shuài'], rc: ['炮', 'pào'], rp: ['兵', 'bīng'],
    br: ['車', 'jū'], bn: ['馬', 'mǎ'], be: ['象', 'xiàng'], ba: ['士', 'shì'],
    bk: ['將', 'jiàng'], bc: ['砲', 'pào'], bp: ['卒', 'zú'],
  };
  const buddyColors = { gomoku: '#ffb44b', xiangqi: '#45404a', flight: '#fffaf3', jungle: '#ffac38' };
  const facePath = 'M40 120C40 70 73 51 120 51S200 70 200 120Q210 181 120 181T40 120Z';

  function svg(body, viewBox = '0 0 240 222', cls = '') {
    return `<svg class="${cls}" viewBox="${viewBox}" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"
      stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
  }

  function sparkle(x, y, size = 1, color = '#fff') {
    return `<path class="sparkle" transform="translate(${x} ${y}) scale(${size})" fill="${color}"
      d="M0 -10Q2 -2 9 0Q2 2 0 10Q-2 2 -9 0Q-2 -2 0 -10"/>`;
  }

  function star(x, y, size, color = '#ffcf39') {
    return `<g transform="translate(${x} ${y}) scale(${size})">
      <path fill="${color}" stroke="#b66b24" stroke-width="2.2"
        d="M-4-14Q0-23 4-14L8-7L15-6Q24-5 17 2L12 7L13 14Q14 21 7 18L0 14L-7 18Q-14 21-13 14L-12 7L-17 2Q-24-5-15-6L-8-7Z"/>
      <path d="M-5-6L-1-12" stroke="#fff89d" stroke-width="3"/></g>`;
  }

  function captureSparks(jungle, water) {
    const gold = star(-33,-16,.54) + star(30,-23,.46,'#ffac48') + star(14,32,.38);
    const flash = sparkle(-23,24,.86) + sparkle(-4,-36,.95) + sparkle(35,7,.8);
    if (!jungle) return gold + flash;
    const spray = [0, 60, 120, 180, 240, 300].map(angle =>
      `<g transform="rotate(${angle}) translate(0 -34)">
        ${water ? `<path d="M0 7Q-9-6 0-7Q9-6 0 7" fill="#5ce5ff" stroke="#fff" stroke-width="1.6"/>
          <circle cx="6" cy="-8" r="2" fill="#fff"/>` :
        `<path d="M0 6Q-10-5 6-9Q10 3 0 6" fill="#a6ed4e" stroke="#4f9227" stroke-width="1.3"/>
          <path d="M0 6L3-3" stroke="#f5ff93" stroke-width="1.5"/>`}
      </g>`).join('');
    return `<g transform="rotate(12)">${spray}</g>` + (water ? flash : gold);
  }

  function sprout(x, y, scale = 1) {
    return `<g transform="translate(${x} ${y}) scale(${scale})" stroke="#386540" stroke-width="3.5">
      <path fill="#91d849" d="M0 0Q-29 0-31-21Q-5-28 0 0"/>
      <path fill="#69c551" d="M0 0Q0-27 32-27Q30-4 0 0"/>
      <path stroke="#d2f989" stroke-width="4" fill="none" d="M-23-17L-17-15M12-14L19-18"/></g>`;
  }

  function cloud(x, y, size, fill = '#fff') {
    return `<path transform="translate(${x} ${y}) scale(${size})" fill="${fill}"
      d="M2 26Q0 15 16 16C16-4 46-9 53 10Q70 0 76 18Q93 16 93 28Q93 33 84 33H11Q1 33 2 26Z"/>`;
  }

  const symbols = {
    play: '<path d="M9 5Q6 3 6 7V25Q6 29 10 27L26 18Q29 16 26 14Z" fill="currentColor" stroke="none"/>',
    home: '<path d="M3 15 16 4l13 11m-23-2v12q0 3 3 3h4v-9h6v9h4q3 0 3-3V13"/>',
    sound: '<path d="M4 12h5l7-6v20l-7-6H4z" fill="currentColor"/><path d="M21 11q5 5 0 10m4-15q9 10 0 20"/>',
    quiet: '<path d="M4 12h5l7-6v20l-7-6H4Z" fill="currentColor"/><path d="m22 12 7 8m-7 0 7-8"/>',
    close: '<path d="m8 8 16 16m0-16L8 24" stroke-width="4"/>',
    rules: '<path d="M16 9Q10 4 3 7v18q7-3 13 2 6-5 13-2V7q-7-3-13 2v18"/>',
    hint: '<path d="M12 21c0-4-5-5-5-10a9 9 0 1 1 18 0c0 5-5 6-5 10Z" fill="#ffe66b"/><path d="M13 25h6m-5 4h4"/>',
    replay: '<path d="M7 10a11 11 0 1 1-1 11M6 4v8h8"/>',
    check: '<path d="M5 16l7 7L27 8" stroke-width="4"/>',
    solo: '<rect x="4" y="9" width="24" height="18" rx="6"/><path d="M16 4v5m-2-5h4M11 16v2m10-2v2m-7 4h4"/>',
    local: '<circle cx="11" cy="11" r="5"/><path d="M2 27v-2a9 7 0 0 1 18 0v2m0-20a5 5 0 0 1 0 9m4 3q6 1 6 8"/>',
  };

  function icon(name) {
    return svg(`<g fill="none" stroke="currentColor" stroke-width="2.8">${symbols[name]}</g>`, '0 0 32 32', 'icon');
  }

  function ears(game) {
    const shapes = {
      gomoku: `<path d="M46 100Q33 23 53 25Q76 30 99 61" fill="#ffb44b"/>
        <path d="M54 77Q49 33 59 42L81 65" stroke="#da7636" stroke-width="3" fill="#ff9293"/>`,
      jungle: `<circle cx="58" cy="63" r="30" fill="#ffac38"/>
        <circle cx="58" cy="63" r="18" fill="#fc9876" stroke="#ce632f"/>`,
      xiangqi: `<circle cx="59" cy="69" r="32" fill="#484049"/>
        <path d="M37 65Q43 43 65 46" fill="none" stroke="#726471"/>`,
      flight: `<path d="M72 83C40 57 42-4 68 5Q91 9 100 61" fill="#fffaf3"/>
        <path d="M74 63C58 36 59 14 69 20Q80 25 86 61" fill="#ffafb5" stroke="none"/>`,
    };
    return [0, 1].map(side => `<g transform="${side ? 'translate(240 0) scale(-1 1)' : ''}">
      <g class="ear">${shapes[game]}</g></g>`).join('');
  }

  function markings(game) {
    if (game === 'jungle') {
      return `<path fill="#fff4d8" d="M40 132Q60 113 88 125Q120 98 152 125Q180 113 200 132Q188 183 120 181Q52 183 40 132"/>
        <path fill="#613323" d="M81 57Q110 97 99 52M111 51Q120 110 129 51M141 52Q130 97 159 57M42 92Q91 103 40 106M40 115Q78 117 41 127M198 92Q149 103 200 106M200 115Q162 117 199 127"/>`;
    }
    if (game === 'gomoku') {
      return `<path fill="#fff4d8" d="M41 129Q54 121 72 126Q97 131 108 116Q120 99 132 116Q143 131 168 126Q186 121 199 129Q199 181 120 181Q41 181 41 129"/>
        <path fill="#db7033" d="M91 55Q106 89 105 53 M113 52Q120 102 127 52M135 53Q134 89 149 55M43 100Q72 101 41 111M40 116Q66 118 40 126M197 100Q168 101 199 111M200 116Q174 118 200 126"/>
        <path stroke="#ffe69d" stroke-width="6" fill="none" d="M63 75Q72 66 83 63"/>`;
    }
    if (game === 'xiangqi') {
      return [0, 1].map(side => `<g transform="${side ? 'translate(240 0) scale(-1 1)' : ''}">
        <ellipse fill="#484049" transform="rotate(33 83 115)" cx="83" cy="115" rx="21" ry="25"/>
        <path d="M70 106Q78 94 88 96" stroke="#645c62" fill="none" stroke-width="4"/></g>`).join('');
    }
    return `<g stroke="${ink}" stroke-width="3.5">
      <path fill="#ec6350" d="M43 99Q49 74 66 68L173 68Q195 79 197 99L173 87H71Z"/>
      <path d="M52 69Q56 45 81 47L105 53Q120 61 135 53L159 47Q184 45 188 69Q192 96 160 95Q138 97 127 80Q120 73 113 80Q102 97 80 95Q48 96 52 69Z" fill="#ffb844"/>
      ${[83, 157].map(x => `<g transform="translate(${x} 71) rotate(${x < 120 ? 8 : -8})">
        <ellipse rx="22" ry="16" fill="#559bbf"/>
        <path d="M-16 0Q-13-12 0-10M6-9L8-8" stroke="#d4faff" fill="none" stroke-width="5"/></g>`).join('')}
      </g>`;
  }

  function face(game, mood) {
    const panda = game === 'xiangqi';
    const eyes = [0, 1].map(side => {
      const closed = mood === 'win' || mood === 'hug' || (mood === 'draw' && side);
      let eye;
      if (closed) {
        const curve = mood === 'hug' ? 9 : -12;
        eye = `<path d="M-9 1Q0 ${curve} 9 1" fill="none" stroke="${panda ? '#fffbec' : '#482c28'}" stroke-width="5"/>`;
      } else {
        eye = `<g class="blink"><ellipse rx="9.5" ry="12" fill="#3a2523" stroke="${panda ? '#fff' : '#503027'}" stroke-width="${panda ? 2.6 : 1}"/>
          <circle cx="-3" cy="-5" r="3.7" fill="white"/><circle cx="3" cy="4.5" r="1.8" fill="#ffe6a5"/></g>`;
      }
      return `<g transform="translate(${side ? 155 : 85} 117)">${eye}</g>`;
    }).join('');
    const smile = mood === 'hug' || game === 'flight' && !mood ?
      `<path d="M109 136Q111 143 120 136Q129 143 131 136" fill="none"/>` :
      `<path d="M108 135Q120 139 132 135Q130 154 120 154T108 135Z" fill="#8b3841"/>
        <path d="M112 147Q120 140 128 147Q120 157 112 147" fill="#ff9392" stroke="none"/>`;
    return `<g class="head">
      <g stroke="${ink}" stroke-width="4.5">${ears(game)}</g>
      <path fill="${panda ? '#fffaf3' : buddyColors[game]}" d="${facePath}"/>
      <path fill="#bf603a" opacity=".14" d="M41 135Q65 188 167 163Q195 155 199 133Q194 181 120 181Q47 181 41 135"/>
      ${markings(game)}
      <path fill="none" stroke="${ink}" stroke-width="4.5" d="${facePath}"/>
      ${game === 'xiangqi' ? sprout(120, 54, 1.05) : ''}
      ${eyes}
      <g fill="#ff9391"><ellipse cx="65" cy="137" rx="13" ry="7"/><ellipse cx="175" cy="137" rx="13" ry="7"/></g>
      <path stroke="#ffd7bc" stroke-width="2.5" d="M62 135l-2 4m8-4-2 4m106-4-2 4m8-4-2 4"/>
      <path d="M114 126Q120 123 126 126Q127 131 120 133Q113 131 114 126" fill="${game === 'flight' ? '#da6a65' : '#482c28'}"/>
      <g stroke="#512e26" stroke-width="3">${smile}</g>
      ${game === 'gomoku' ? '<path d="M47 131L28 126M46 141L29 145M193 131L212 126M194 141L211 145" stroke="#693621" stroke-width="3.5"/>' : ''}
    </g>`;
  }

  function paw(x, y, color, angle = 0) {
    return `<g transform="translate(${x} ${y}) rotate(${angle})">
      <g class="paw">
        <ellipse rx="19" ry="15" fill="${color}" stroke="${ink}" stroke-width="4"/>
        <path stroke="${ink}" opacity=".5" stroke-width="2.5" d="M-5 14L-5 10M5 14L5 10"/>
      </g></g>`;
  }

  function buddy(game, mood = '') {
    const color = buddyColors[game];
    return `<g class="buddy">
      <path d="M60 183Q55 147 120 150Q185 147 180 183Q120 240 60 183Z" fill="${color}" stroke="${ink}" stroke-width="4.5"/>
      <path d="M66 166L118 200L174 166" stroke="${ink}" stroke-width="4" fill="${game === 'xiangqi' ? '#74c558' : '#f55f4e'}"/>
      ${face(game, mood)}
    </g>`;
  }

  function table() {
    const stones = [[71, 176], [98, 183], [119, 172], [142, 194], [121, 202], [165, 180], [67, 198]];
    return `<g stroke="${ink}" stroke-width="4">
      <path d="M22 201L218 201V217Q217 222 210 222H30Q22 222 22 217Z" fill="#bf7040"/>
      <path d="M39 168Q41 162 49 162H191Q199 162 201 168L218 203Q220 210 211 210H29Q20 210 22 203Z" fill="#ffce77"/>
      <path d="M37 202H203M42 191H198M47 181H193M51 171H189M52 171L37 202M74 171L64 202M97 171L92 202M120 171V202M143 171L148 202M166 171L176 202M188 171L203 202"
        stroke="#bc7635" stroke-width="1.5" fill="none"/></g>
      ${stones.map(([x,y], i) => `<g transform="translate(${x} ${y})">
        <ellipse cy="3" rx="12" ry="8" fill="${i%2 ? '#a9886b' : '#332629'}"/>
        <ellipse rx="11" ry="8" fill="${i%2 ? '#fffaf0' : '#443c42'}" stroke="${i%2 ? '#c9945a' : '#332629'}" stroke-width="1.5"/>
        <path d="M-6-2Q-4-5 0-5" stroke="${i%2 ? 'white' : '#878392'}" stroke-width="3" fill="none"/></g>`).join('')}
      ${paw(48, 164, '#fff3de', 10)}${paw(190, 164, '#fff3de', -10)}`;
  }

  function pieces() {
    return [[154, 180, 14, figures.bk[0], '#45404a'], [87, 181, -12, figures.rk[0], '#d53c24']].map(
      ([x, y, angle, letter, color]) => `<g transform="translate(${x} ${y}) rotate(${angle})">
        <circle cy="5" r="39" fill="#c67b38" stroke="${ink}" stroke-width="4"/>
        <circle cy="-2" r="39" fill="#ffcf7b" stroke="${ink}" stroke-width="4"/>
        <circle cy="-2" r="32" fill="#ffe5a4" stroke="${color}" stroke-width="2.8"/>
        <path d="M-32-18Q-26-31-11-35" stroke="#fff3c5" stroke-width="4" fill="none"/>
        <text y="14" text-anchor="middle" font-weight="1000" font-size="43" fill="${color}">${letter}</text></g>`
    ).join('') + paw(49,180,'#45404a',-30) + paw(191,179,'#45404a',30);
  }

  // 贴图从左到右依次为红、黄、蓝、绿。编号和叠放数量独立于机身显示。
  function planeToken(side, number = null, count = 1) {
    const plane = `<span class="toy-plane" style="--side:${side}" aria-hidden="true"></span>`;
    const badge = number === null ? '' : `<strong>${number}</strong>`;
    return plane + badge + (count > 1 ? `<b>×${count}</b>` : '');
  }

  // 坐标以棋盘百分比表示。优先用对角的空位，转弯处也可以把标记放到正上、下、左、右。
  function badgePosition([x, y], occupied, stack) {
    const offsets = [[2.7, 2.7], [-2.7, -2.7], [2.7, -2.7], [-2.7, 2.7],
      [3.8, 0], [-3.8, 0], [0, 3.8], [0, -3.8]];
    let best;
    let clearance = -1;
    for (const [dx, dy] of offsets) {
      const u = Math.max(2.6, Math.min(97.4, x + (stack ? -dx : dx)));
      const v = Math.max(2.6, Math.min(97.4, y + (stack ? -dy : dy)));
      if (Math.hypot(u - x, v - y) < 3) continue;
      // 留够一架飞机和一枚标记的半径后，保留优先位置。
      let space = 5.5;
      for (const [a, b] of occupied) {
        if (x !== a || y !== b) space = Math.min(space, Math.hypot(u - a, v - b));
      }
      if (space > clearance) {
        best = [u, v];
        clearance = space;
      }
    }
    return best;
  }

  function stoneFace(winning) {
    const eyes = winning ? 'M17 31Q23 20 29 31M51 31Q57 20 63 31' : 'M24 26V32M56 26V32';
    return svg(`<path d="${eyes}" fill="none" stroke="currentColor" stroke-width="6"/>
      <path d="M32 36Q40 48 48 36" fill="none" stroke="currentColor" stroke-width="4.5"/>
      <path d="M12 40H18M62 40H68" stroke="#ff8893" stroke-width="6"/>`, '0 0 80 60');
  }

  function aircraft(wing = '#f4604b') {
    return `<g stroke="${ink}" stroke-width="4">
      <path d="M88 177Q-2 153 5 176Q16 198 82 198M152 177Q242 153 235 176Q224 198 158 198" fill="${wing}"/>
      <path d="M13 172L26 173M227 172L214 173" stroke="#ffb79a" stroke-width="5"/>
      <path d="M60 173Q61 166 76 165Q120 159 164 165Q179 166 180 173L159 206Q154 220 120 220T81 206Z" fill="#ffb832"/>
      <path d="M75 171Q120 165 165 171" fill="none" stroke="#ffe894" stroke-width="6"/>
      <circle cx="120" cy="192" r="28" fill="#fff6d4"/><circle cx="120" cy="192" r="20" fill="#8595a6"/>
      <g transform="translate(120 192)"><g class="propeller">
        <path d="M0 0Q-36-18-36 0Q-36 18 0 0Q36-18 36 0Q36 18 0 0" fill="#6a584d"/>
        <circle r="12" fill="#ff6350"/><path d="M-5-4L-3-6" stroke="#ffcead"/></g></g></g>
      ${paw(60,165,'#fffaf3',10)}${paw(180,165,'#fffaf3',-10)}
      <g transform="translate(21 119) rotate(-22)"><rect x="-17" y="-15" width="34" height="34" rx="7" stroke="${ink}" stroke-width="3" fill="#ebd2b7"/>
        <rect x="-17" y="-19" width="34" height="32" rx="7" stroke="${ink}" stroke-width="3" fill="#fffdf6"/>
        <path stroke="#fa6654" stroke-width="6" d="M-8-10h.1M8-10h.1M-8 4h.1M8 4h.1M0-3h.1"/></g>`;
  }

  const animals = [null, ['老鼠','lǎo shǔ'], ['小猫','xiǎo māo'], ['小狗','xiǎo gǒu'], ['狼','láng'],
    ['豹子','bào zi'], ['老虎','lǎo hǔ'], ['狮子','shī zi'], ['大象','dà xiàng']];

  function animal(rank, cls = '') {
    const x = (rank - 1) % 4 * 100 / 3;
    return `<span class="animal-art ${cls}" style="background-position:${x}% ${rank > 4 ? 100 : 0}%" aria-hidden="true"></span>`;
  }

  function pond(side) {
    const lily = (x, y, size) => `<g transform="translate(${x} ${y}) scale(${size})">
      <path d="M0 0L21-9A24 18 0 1 0 23 4Z" fill="#29835c" transform="translate(0 4)"/>
      <path d="M0 0L21-9A24 18 0 1 0 23 4Z" fill="#90d848" stroke="#beec65" stroke-width="2"/>
      <path d="M-16-8Q-11-13-4-12" fill="none" stroke="#ebff9d" stroke-width="3"/></g>`;
    const ripples = `<path class="ripples" d="M81 56q9 6 19 0t19 0M126 186q8 5 16 0t16 0M25 137q11 7 22 0t22 0M53 270q9 6 18 0"
      stroke="white" stroke-width="4" opacity=".75" fill="none"/>`;
    return svg(`<path d="M9 106Q120 45 191 108V32Q195 5 170 8H30Q6 7 9 34ZM9 218Q129 151 191 206V256Q60 298 9 269Z" fill="#edffff" opacity=".18"/>
      <path d="M100 4V296M4 100H196M4 200H196" stroke="#1377a7" stroke-opacity=".36" stroke-width="2.6" stroke-dasharray="7 7"/>
      ${ripples}${lily(160,37,.9)}${lily(133,59,.46)}${lily(39,240,.84)}
      ${flower(158,32,.77,'#ffcae3')}
      <path d="M36 64q-18 5-17 28m122 190q35 4 36-28" fill="none" stroke="#c4ffff" stroke-width="5"/>`,
    '0 0 200 300', 'pond ' + side);
  }

  // 棋盘、计分牌和剧场共用同一对小伙伴。每个棋子只引用一次图形。
  function skyKit() {
    const eyes = (x, y) => `<g transform="translate(${x} ${y})">
      <ellipse rx="4.9" ry="6.4" fill="#542845"/><ellipse cy="2.5" rx="3.4" ry="2.4" fill="#87415a"/>
      <circle cx="-1.6" cy="-2.5" r="2" fill="#fff"/><circle cx="1.4" cy="2" r=".95" fill="#fff8c7"/></g>`;
    const smile = `<g fill="#ff746c"><ellipse cx="27" cy="58" rx="6.8" ry="4"/><ellipse cx="73" cy="58" rx="6.8" ry="4"/></g>
      ${eyes(32.5,49.5)}${eyes(67.5,49.5)}
      <path fill="#6b2c33" stroke="#783124" stroke-width="2.5" d="M42 57Q50 60 58 57C56 70 44 70 42 57Z"/>
      <path d="M45 63Q50 59 55 63Q50 70 45 63" fill="#ff8a80"/>`;
    const rays = Array.from({length:12},(_,i) => `<path transform="rotate(${i*30} 50 50)" d="M39 17 45 7Q50 -1 55 7L61 17 50 25Z" fill="url(#amber-ray)" stroke="#df6411" stroke-width="2"/>`).join('');
    const starlet = (x,y,k) => `<g transform="translate(${x} ${y}) scale(${k})">
      <path fill="url(#aurora-gold)" stroke="#e88721" stroke-width="2.6" d="M-4-14Q0-23 4-14L8-7L15-6Q24-5 17 2L12 7L13 14Q14 21 7 18L0 14L-7 18Q-14 21-13 14L-12 7L-17 2Q-24-5-15-6L-8-7Z"/>
      <path d="M-6-5L-2-12" stroke="#ffffe2" stroke-width="4"/></g>`;
    return `<svg width="0" height="0" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><defs>
      <linearGradient id="amber-ray" x2=".2" y2="1">
        <stop stop-color="#fff79b"/><stop offset=".43" stop-color="#ffb421"/><stop offset="1" stop-color="#fb6221"/></linearGradient>
      <radialGradient id="aurora-gold" cx=".45" cy=".27" r=".71">
        <stop stop-color="#fff999"/><stop offset=".55" stop-color="#ffda37"/><stop offset=".84" stop-color="#ffac23"/><stop offset="1" stop-color="#ff8727"/></radialGradient>
      <radialGradient id="lunar-sky" cx=".44" cy=".24" r=".77">
        <stop stop-color="#b699ff"/><stop offset=".6" stop-color="#7264ee"/><stop offset="1" stop-color="#463ead"/></radialGradient>
      <radialGradient id="moonlight" cx=".32" cy=".33" r=".7">
        <stop stop-color="#ffffff"/><stop offset=".63" stop-color="#d5fbff"/><stop offset="1" stop-color="#86ccff"/></radialGradient>
      <linearGradient id="cotton" x2="0" y2="1">
        <stop stop-color="#fff"/><stop offset=".44" stop-color="#fff7fc"/><stop offset="1" stop-color="#c9c9ff"/></linearGradient>
      <g id="sky-sun">
        <circle cx="50" cy="50" r="48" fill="#ffd06a" stroke="#fffcdf" stroke-width="3"/>
        ${rays}<circle cx="50" cy="50" r="36" fill="url(#aurora-gold)" stroke="#df6617" stroke-width="2.3"/>
        <path d="M20 38C25 23 39 17 52 18" stroke="#fffbba" stroke-width="4.5" fill="none"/>
        <ellipse transform="rotate(-27 34 27)" cx="34" cy="27" rx="7" ry="3.4" fill="white" opacity=".86"/>
        <circle cx="45" cy="23" r="2.1" fill="#fffef2"/>${smile}
      </g>
      <g id="sky-moon">
        <circle cx="50" cy="50" r="48" fill="#a6baff" stroke="#f2f9ff" stroke-width="3"/>
        <circle cx="50" cy="50" r="44" fill="url(#lunar-sky)" stroke="#5345bc" stroke-width="2.6"/>
        <path fill="#40308f" d="M49 15A38 38 0 1 0 87 60Q87 55 82 57C53 74 30 42 52 21Q56 15 49 15Z"/>
        <path fill="url(#moonlight)" stroke="#4644ae" stroke-width="2" d="M49 12A38 38 0 1 0 87 57Q87 52 83 54C54 69 31 39 52 18Q56 12 49 12Z"/>
        <path fill="none" stroke="#fff" stroke-width="4" d="M18 46Q20 24 41 18"/>
        <g transform="translate(4 24) scale(.72 .69)">${smile}</g>
        <g transform="rotate(12 67 32)">${starlet(67,32,.68)}</g>
        <path d="M51 30l2 4 3 1-3 1-2 4-1-4-3-1 3-1ZM83 40l1.3 3.4 3.5 1.6-3.5 1L83 49l-1-3-3-1 3-1.6Z" fill="#fffde3"/>
        <circle cx="58" cy="48" r="2.5" fill="#fff"/>
      </g>
      <g id="wish-star">${starlet(0,0,1)}</g>
    </defs></svg>`;
  }

  const skyFace = (side, cls = '') => svg(`<use href="#sky-${side}"/>`, '0 0 100 100', cls);

  function rainbow() {
    return ['#ff7797','#ffac67','#ffe55b','#76e8b5','#66c6ff','#aa92ff'].map((color, i) =>
      `<path class="dream-band" stroke="${color}" fill="none" stroke-width="11" pathLength="1"
        d="M${15+i*10} 164a${145-i*10} ${145-i*10} 0 0 1 ${290-20*i} 0"/>`).join('');
  }

  function skyPair() {
    return `<g opacity=".92" transform="translate(4 5) scale(.77)">${rainbow()}</g>
      <g transform="translate(119 22) rotate(11 55 55) scale(1.17)"><use href="#sky-moon"/></g>
      <g transform="translate(7 49) rotate(-12 66 66) scale(1.36)"><use href="#sky-sun"/></g>
      ${cloud(100,151,1.52,'url(#cotton)')}${cloud(1,174,1.11,'url(#cotton)')}
      ${star(114,176,.8)}${sparkle(16,45,1.7)}${sparkle(209,155,1.35)}`;
  }

  function skyWorld() {
    const glints = Array.from({ length:44 }, (_,i) => {
      const x = i * 37 % 101, y = i * 43 % 89;
      return `<i style="left:${x}%;top:${y}%;--k:${i%4};animation-delay:-${i%9*.53}s"></i>`;
    }).join('');
    const bank = (offset, base, color) => `<path transform="translate(${offset} ${base})" fill="${color}"
      d="M-120 190V0q12-42 53-39Q-23-96 22-35q56-24 69 24Q132-27 146 1q36-79 106-35
        q43-30 62 8q35-2 43 33q43-34 69-8q11-59 69-41q52-95 134-4q55-14 73 43
        q23-23 58-6q27-56 79-36q67-79 124 6q44-14 69 35V190Z"/>`;
    const balloon = `<path d="M34 90l8 32h18l7-32" stroke="#96537b" fill="none" stroke-width="3"/>
      <path d="M31 95C-11 53 -2 4 50 4S111 53 69 95L62 102H38Z" fill="#ff7987" stroke="#fff4da" stroke-width="3"/>
      <path d="M39 101C5 47 19 4 50 4S95 47 61 101Z" fill="#fff6d2"/>
      <path d="M46 101Q32 10 50 4Q68 10 54 101" fill="#ffae43"/>
      <path d="M7 58Q51 94 93 58L85 73Q51 98 15 73Z" fill="#ffb24a"/>
      ${star(50,71,.87)}<rect x="36" y="116" width="28" height="20" rx="6" fill="#cb734c"/>
      <rect x="33" y="113" width="34" height="8" rx="4" fill="#ffd48e"/>`;
    const planet = `<g transform="rotate(-26 64 51)"><circle cx="64" cy="51" r="37" fill="url(#lunar-sky)" stroke="#fff" stroke-width="3"/>
      <path d="M34 64Q64 74 94 64" stroke="#ffa4da" stroke-width="9" fill="none"/>
      <path d="M26 43C-54 69 182 69 102 43" stroke="#ffe599" fill="none" stroke-width="8"/>
      ${sparkle(50,31,1.05)}${sparkle(97,13,1.34)}</g>`;
    return `<div class="cloud-sea">${glints}
      ${svg(rainbow(),'0 0 320 170','edge-rainbow')}
      ${svg(balloon,'0 0 100 140','balloon')}
      ${svg(planet,'0 0 128 100','saturn')}
      ${svg(`${bank(36,111,'#fff7f59c')}${bank(-85,141,'url(#cotton)')}${bank(-6,204,'#fffdfa')}`,
        '0 0 900 233','cloud-bank')}
      ${svg(`${cloud(0,10,1.4,'url(#cotton)')}${cloud(119,43,.86,'url(#cotton)')}`,'0 0 200 80','wisps')}
    </div>`;
  }

  // 对角线和直线都按离落点的格数排节拍，同一圈同拍落下。
  const flipTiming = { start:180, step:105, duration:540, contact:.74 };
  function flipPath(size, from, to) {
    const dx = to%size - from%size;
    const dy = Math.floor(to/size) - Math.floor(from/size);
    const wave = Math.max(Math.abs(dx), Math.abs(dy)) - 1;
    return { axis:`${-Math.sign(dy)},${Math.sign(dx)},0`, wave, delay:flipTiming.start + wave*flipTiming.step };
  }

  // 分开画腿、躯干和眼睛，棋子起跳时可以独立蹬腿、收脚。
  function frogKit() {
    const skin = (side, light, mid, dark, ink) => `
      <radialGradient id="gum-${side}" cx=".39" cy=".22" r=".78">
        <stop stop-color="${light}"/><stop offset=".62" stop-color="${mid}"/><stop offset="1" stop-color="${dark}"/>
      </radialGradient>
      <g id="foot-${side}" stroke="${ink}" stroke-width="2.6" fill="url(#gum-${side})">
        <path d="M31 60C9 51 -1 64 14 78Q9 83 7 87Q8 92 16 88Q19 95 24 88Q31 91 32 82L29 77Q44 68 31 60Z"/>
        <path d="M13 67Q16 62 21 63" stroke="${light}" fill="none" stroke-width="3"/>
      </g>
      <g id="torso-${side}" stroke="${ink}" stroke-width="2.6" fill="url(#gum-${side})">
        <ellipse cx="50" cy="69" rx="31" ry="23"/>
        <ellipse cx="50" cy="73" rx="23" ry="16" fill="#fff4bf" stroke="none"/>
        <path id="mitt-${side}" d="M27 64Q20 82 29 89Q34 93 36 87Q44 91 43 82L39 69Z"/>
        <use href="#mitt-${side}" transform="translate(100 0) scale(-1 1)"/>
      </g>
      <g id="face-${side}">
        <path d="M9 39C3 13 26 1 41 17Q50 15 59 17C77 0 98 15 91 39C113 78 -13 78 9 39Z"
          fill="url(#gum-${side})" stroke="${ink}" stroke-width="3.1"/>
        <path d="M15 56Q26 46 50 47T85 56Q75 66 50 66T15 56" fill="#fff8db"/>
        <path d="M13 26Q16 15 26 15M63 21Q73 10 83 19" fill="none" stroke="#ffffec" stroke-width="3" opacity=".88"/>
        <g fill="${side === 'g' ? '#ff8b81' : '#ff6685'}">
          <ellipse cx="20" cy="48" rx="8" ry="5"/><ellipse cx="80" cy="48" rx="8" ry="5"/>
        </g>
        <path d="M38 49Q50 55 62 49C60 65 40 65 38 49Z" fill="#70283b" stroke="#592135" stroke-width="2"/>
        <path d="M42 57Q50 53 58 57Q50 65 42 57" fill="#ff8d8e"/>
        <path stroke="${ink}" stroke-width="2.6" d="M46 42h.3M54 42h.3"/>
        ${side === 'p' ? flower(88,18,.64,'#fff8b9') : `<path d="M50 18Q34 17 37 6Q49 5 50 15Q54 2 66 5Q64 18 50 18Z"
          fill="#8fe33c" stroke="#2a8642" stroke-width="2"/><path d="M50 19L58 11" stroke="#338a3c" stroke-width="2"/>`}
      </g>`;
    const petal = `<path d="M0 2Q-21-14 0-41Q22-14 0 2Z" fill="url(#pink-petal)" stroke="#f89ca3" stroke-width="1.7"/>`;
    return `<svg width="0" height="0" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><defs>
      ${skin('g','#efff91','#acdf33','#50b437','#226334')}
      ${skin('p','#ffe0e3','#ff92a8','#ef5483','#9f3458')}
      <g id="frog-eyes">${[28,72].map(x=>`<g transform="translate(${x} 33)">
        <circle r="13.2" fill="#fffef5"/><circle cy=".7" r="10.8" fill="#3a2331"/>
        <path d="M-7 4Q0 9 7 4Q1 14-7 4Z" fill="#834551"/>
        <circle cx="-3.4" cy="-3.8" r="4" fill="white"/><circle cx="4.2" cy="3" r="1.9" fill="#fffad1"/>
      </g>`).join('')}</g>
      <linearGradient id="pink-petal" x2="0" y2="1"><stop stop-color="#fff6ee"/><stop offset=".48" stop-color="#ffabc0"/><stop offset="1" stop-color="#f75591"/></linearGradient>
      <g id="pink-lotus">
        <ellipse rx="49" ry="13" cy="9" fill="#12685c" opacity=".22"/>
        ${[-76,76,-41,41,0].map(a=>`<g transform="rotate(${a})">${petal}</g>`).join('')}
        <ellipse rx="15" ry="9" fill="#ffbd2c" stroke="#ffefa3" stroke-width="3"/>
        ${[-112,112,-157,157].map(a=>`<g transform="rotate(${a}) scale(.63 .72)">${petal}</g>`).join('')}
        <path d="M-25 4Q0 36 25 4Q0 14-25 4Z" fill="#fff1ef" stroke="#ff96a6" stroke-width="1.8"/>
      </g>
      <linearGradient id="lotus-green" x2=".27" y2="1"><stop stop-color="#e0fb74"/><stop offset=".48" stop-color="#84da44"/><stop offset="1" stop-color="#22af72"/></linearGradient>
      <g id="floating-leaf">
        <ellipse cy="7" rx="48" ry="38" fill="#035e6f" opacity=".25"/>
        <path d="M-35-27A47 38 0 1 0-12-37L-6-1Z" fill="url(#lotus-green)" stroke="#288f5b" stroke-width="2.6"/>
        <path d="M-39-14Q-46 5-30 20M-6-33Q19-37 32-21" fill="none" stroke="#ecffb1" stroke-width="3"/>
        <path d="M0 0l30-14M0 0l-5 31M0 0l28 19M0 0l-31 3" stroke="#378755" stroke-width="2" opacity=".38"/>
        <circle cx="13" cy="12" r="5" fill="#cffff4" opacity=".66"/><circle cx="12" cy="10" r="2.3" fill="white"/>
      </g>
      <g id="koi">
        <path d="M-6 15Q-28 22-18 43L-3 32M7 15Q25 16 18 36L4 30M0 56Q-9 78-24 74Q-15 87-4 80Q12 89 12 81L2 56" fill="#ffb275"/>
        <path d="M0 71C-30 40-21-3 0-3C26-2 21 38 4 60Z" fill="#fff6cc"/>
        <path d="M-12 5Q0-11 12 3Q15 13 0 16Q-11 14-12 5M-17 28Q0 17 16 33L10 48Q-9 35-14 43Z" fill="#ff7845"/>
        <circle cx="-12" cy="10" r="2" fill="#675139"/><circle cx="12" cy="10" r="2" fill="#675139"/>
      </g>
    </defs></svg>`;
  }

  function frog(side, joy = false) {
    const foot = `<use href="#foot-${side}"/>`;
    return `<g class="frog-body">
      <g class="frog-kick">${foot}</g><g transform="translate(100 0) scale(-1 1)"><g class="frog-kick">${foot}</g></g>
      <use href="#torso-${side}"/>
      <g class="frog-head"><use href="#face-${side}"/>
        ${joy ? '<path d="M18 36q10-16 20 0M62 36q10-16 20 0" stroke="#462737" stroke-width="5" fill="none"/>' :
          '<use href="#frog-eyes" class="frog-eyes"/>'}
      </g>
    </g>`;
  }

  function frogCard() {
    return `<g transform="translate(131 161) scale(2.22 .9)"><use href="#floating-leaf"/></g>
      <g transform="translate(130 31) rotate(8 50 50) scale(1.16)">${frog('p')}</g>
      <g transform="translate(21 24) rotate(-8 80 80) scale(1.62)">${frog('g')}</g>
      <use href="#pink-lotus" transform="translate(193 159) scale(1.12)"/>
      ${sparkle(24,52,1.44)}${sparkle(146,29,.9)}`;
  }

  // 荷塘边缘的叶丛在棋盘外，鱼和水波在荷叶下方。
  function lilyPond() {
    const fronds = Array.from({length:7},(_,i) => `<path transform="rotate(${i*15-16}) scale(${.67+i%3*.14})"
      d="M0 4Q-38-86 5-162Q19-129 0 4Z" fill="${['#49b269','#80cf45','#c8eb52'][i%3]}"/>`).join('');
    const clusters = [[-12,16,-32,1],[68,-3,28,.79],[42,61,-45,.62],[123,13,67,.48],[6,113,22,.54]];
    const group = clusters.map(([x,y,r,k]) => `<use href="#floating-leaf" transform="translate(${x} ${y}) rotate(${r}) scale(${k})"/>`).join('');
    const foliage = svg(`${group}<g transform="translate(5 15) scale(.7 -.7)">${fronds}</g>
      <use href="#pink-lotus" transform="translate(43 54) scale(.96)"/>
      ${flower(89,26,.56,'#fffbcb')}${sparkle(20,108,1.3)}`, '0 0 145 145','pond-fringe');
    const waves = Array.from({length:31},(_,i)=>`<i style="left:${i*43%101}%;top:${(i*61+4)%99}%;animation-delay:-${i%7*.77}s"></i>`).join('');
    return `<div class="frog-world">${waves}${foliage.repeat(4)}</div>`;
  }

  function pondCorner() {
    return svg(`<use href="#floating-leaf" transform="translate(15 56) rotate(60) scale(.66)"/>
      <use href="#floating-leaf" transform="translate(68 29) rotate(-75) scale(.56)"/>
      <use href="#floating-leaf" transform="translate(62 68) rotate(80) scale(.72)"/>
      <use href="#pink-lotus" transform="translate(49 46) scale(.85)"/>
      ${sparkle(94,66,1.2)}${sparkle(82,6,.95)}`, '0 0 104 108','pond-corner');
  }

  function frogFestival(mood, winner) {
    if (mood !== 'win') {
      return svg(`<g class="celebrant">
        <g transform="translate(9 -18) scale(2.22)">${frog('g',mood === 'draw')}</g>
        ${mood === 'hug' ? heart() : star(120,195,2.38)}
        <g class="left-arm">${paw(62,184,'#adf149',-28)}</g>
        <g class="right-arm">${paw(176,184,'#adf149',28)}</g></g>
        ${sparkle(19,135,1.3)}${sparkle(208,30,1.45)}`, '-14 -28 268 278','finale');
    }
    const beats = winBeats.halma;
    const frogs = [[54,155,.91],[270,155,.91],[162,121,1.52]].map(([x,y,k],i) =>
      `<g transform="translate(${x} ${y}) scale(${k})" style="--beat:${beats[i]}s">
        <use href="#floating-leaf" transform="translate(0 43) scale(1.13 .6)"/>
        <g class="chorus"><g transform="translate(-50 -49)">${frog(winner,true)}</g></g></g>`).join('');
    return svg(`<g data-chorus="${winner}">${cloud(-33,26,1.5)}${cloud(238,16,1.7)}
      ${frogs}<g transform="translate(162 207) scale(1.24)"><use class="bloom" href="#pink-lotus"/></g>
      ${[50,263,139,213].map((x,i)=>`<g transform="translate(${x} ${i>1?26:76})">
        <g class="music-star" style="--beat:${beats[i]}s">${star(0,0,i>1?.72:.94)}</g></g>`).join('')}
      ${sparkle(93,87,1.32)}${sparkle(239,92,1.05)}${sparkle(28,138,.82)}
    </g>`,'0 0 324 245','finale frog-show');
  }

  // 极地探险。针织帽、围巾和翅膀分层，滑行时各自跟随身体摆动。
  function iceKit() {
    const hats = [['orange','#ffe77b','#ff9725','#fb5433','#aa321f'],['blue','#94ffff','#2ec2ff','#3361f7','#283fa3']];
    return `<svg width="0" height="0" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><defs>
      <radialGradient id="tux" cx=".34" cy=".15" r=".89">
        <stop stop-color="#637cb2"/><stop offset=".46" stop-color="#304774"/><stop offset=".83" stop-color="#172959"/><stop offset="1" stop-color="#111c46"/>
      </radialGradient>
      <radialGradient id="downy" cx=".42" cy=".31" r=".7">
        <stop stop-color="white"/><stop offset=".62" stop-color="#fffdf1"/><stop offset="1" stop-color="#b1d9ff"/>
      </radialGradient>
      <linearGradient id="beak" x2=".24" y2="1"><stop stop-color="#fff88b"/><stop offset=".6" stop-color="#ffb527"/><stop offset="1" stop-color="#fa7021"/></linearGradient>
      ${hats.map(([id,a,b,c,d])=>`<radialGradient id="knit-${id}" cx=".32" cy=".19" r=".86">
        <stop stop-color="${a}"/><stop offset=".44" stop-color="${b}"/><stop offset=".88" stop-color="${c}"/><stop offset="1" stop-color="${d}"/>
      </radialGradient>`).join('')}
      <linearGradient id="polar-glass" x1=".15" x2=".78" y2="1">
        <stop stop-color="#2ccafa"/><stop offset=".6" stop-color="#358aec"/><stop offset="1" stop-color="#4c4cd4"/>
      </linearGradient>
      <linearGradient id="polar-snow" x2=".25" y2="1"><stop stop-color="white"/><stop offset=".7" stop-color="#e5ffff"/><stop offset="1" stop-color="#90edff"/></linearGradient>
      <g id="frost-star" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round">
        ${Array.from({length:6},(_,i)=>`<path transform="rotate(${60*i})" d="M0 0V-19M-6-15L0-10L6-15"/>`).join('')}
      </g>
      <g id="ice-cube">
        <ellipse cx="51" cy="86" rx="42" ry="10" fill="#163774" opacity=".42"/>
        <path d="M9 37L22 14Q25 8 34 8H66Q75 8 78 14L91 37V77Q91 89 79 90L22 91Q9 90 9 79Z" fill="#2469bf" stroke="#174795" stroke-width="4"/>
        <path d="M10 38L25 17H74L90 38V75Q90 84 79 86H22Q10 85 10 75Z" fill="url(#polar-glass)"/>
        <path d="M11 38L27 44L11 71ZM89 37L76 49L86 76L89 76ZM12 80L29 70L45 85H23Q15 85 12 80" fill="#76f3ff" opacity=".56"/>
        <path d="M45 85L85 63L77 84ZM25 43L53 57L83 42" fill="#394fc3" opacity=".45"/>
        <path d="M12 74Q16 82 23 82H46M85 55V45" stroke="#84e7ff" stroke-width="3.5" fill="none"/>
        <path d="M8 34L21 13Q24 8 32 8H68Q77 8 80 14L92 34Q98 49 81 46Q75 43 70 47Q61 59 55 49Q51 42 39 44Q25 52 23 45Q5 51 8 34" fill="#215bd2" opacity=".8"/>
        <path d="M8 31L21 11Q25 5 33 5H68Q77 5 80 11L92 31Q98 46 81 42Q74 39 69 44Q62 55 56 45Q50 39 38 40Q26 48 22 41Q5 47 8 31" fill="url(#polar-snow)" stroke="#2875bc" stroke-width="2.3"/>
        <path d="M16 29L26 14Q28 10 36 10H59M67 10H69" stroke="white" stroke-width="5" fill="none"/>
        <path d="M35 29Q56 21 64 26L72 31Q40 29 35 29" fill="#a6ecfe"/>
        <use href="#frost-star" transform="translate(50 63) scale(.8)" color="#e9ffff"/>
        ${sparkle(21,50,.74)}${sparkle(78,73,.48)}
      </g>
      <g id="puffin-eye">
        <ellipse rx="5.7" ry="7.4" fill="#111833"/>
        <path d="M-3 4Q0 7 3 3" stroke="#5479ae" stroke-width="1.8" fill="none"/>
        <circle cx="-1.8" cy="-3" r="2.25" fill="#fff"/><circle cx="2.4" cy="1" r="1.05" fill="#fff"/>
      </g>
    </defs></svg>`;
  }

  function penguin(side, happy = false) {
    const orange = side === 'orange', yarn = `url(#knit-${side})`, seam = orange ? '#af381d' : '#1d3898';
    const wing = `<path d="M25 65Q11 67 6 84Q3 95 13 91Q27 85 31 74" fill="url(#tux)" stroke="#14234b" stroke-width="2.6"/>`;
    const toe = `<path d="M22 99Q24 87 38 89Q47 88 48 100Q48 105 34 106T22 99" fill="url(#beak)" stroke="#913e28" stroke-width="2.5"/>`;
    return `<g class="skater ${side}">
      <g class="boots">${toe}<g transform="translate(100 0) scale(-1 1)">${toe}</g></g>
      <g class="fin">${wing}</g><g transform="translate(100 0) scale(-1 1)"><g class="fin">${wing}</g></g>
      <path d="M20 67C7 111 92 113 80 67Q48 45 20 67" fill="url(#tux)" stroke="#172549" stroke-width="2.6"/>
      <ellipse cx="50" cy="83" rx="22" ry="15" fill="url(#downy)"/>
      <g class="scarf-tail"><path d="M69 70Q70 83 85 82L82 93Q64 96 58 73" fill="${yarn}" stroke="${seam}" stroke-width="2.4"/>
        <path d="M76 83L74 90" stroke="#fff4c5" stroke-width="3.4"/></g>
      <path d="M20 63Q11 78 32 81Q50 85 72 81Q87 79 79 62" fill="${yarn}" stroke="${seam}" stroke-width="2.4"/>
      <g class="polar-head">
        <path d="M11 46Q14 15 50 15T89 45Q98 76 50 76Q3 76 11 46" fill="url(#tux)" stroke="#11204e" stroke-width="2.7"/>
        <path d="M18 54C21 32 39 30 50 43C61 30 80 34 82 54Q87 73 50 73T18 54" fill="url(#downy)"/>
        <g class="penguin-eyes" fill="none">${happy ? '<path d="M28 54Q34 45 40 54M60 54Q66 45 72 54" stroke="#152451" stroke-width="3.8"/>' :
          '<use href="#puffin-eye" x="34" y="52"/><use href="#puffin-eye" x="66" y="52"/>'}</g>
        <g fill="#ff9482"><ellipse cx="26" cy="61" rx="6.3" ry="3.6"/><ellipse cx="74" cy="61" rx="6.3" ry="3.6"/></g>
        <path d="M43 59Q50 72 57 59" fill="#fb6c32" stroke="#a8472e" stroke-width="1.7"/>
        <path d="M42 58Q50 49 58 58Q57 62 50 62T42 58" fill="url(#beak)" stroke="#b95a1c" stroke-width="1.45"/>
        <g class="bobble">
          <circle cx="48" cy="10" r="10" fill="url(#downy)" stroke="${seam}" stroke-width="2.5"/>
          <path d="M15 31C21 2 75 3 84 31Z" fill="${yarn}" stroke="${seam}" stroke-width="2.4"/>
          <path d="M26 25Q33 16 39 16M45 15L47 15" stroke="#fff" stroke-width="3.6" opacity=".57"/>
          <path d="M12 31Q46 19 87 31Q93 34 89 43Q88 45 81 43Q52 33 16 44Q6 46 10 34Z" fill="${yarn}" stroke="${seam}" stroke-width="2.5"/>
          <path d="M15 34Q47 23 85 34" fill="none" stroke="#fff" stroke-width="2" opacity=".53"/>
          <path d="M19 35L20 40M27 33L28 38M35 32L36 37M44 31V36M53 31V36M62 32L61 37M79 35L78 40" stroke="${seam}" stroke-width="2.6" opacity=".47"/>
          ${orange ? star(71,34,.44,'#ffeb77') : '<use href="#frost-star" transform="translate(71 34) scale(.38)" color="white"/>'}
        </g>
      </g></g>`;
  }

  function iceWorld() {
    const tree = `<path fill="#3471a3" d="M0-115L-23-67H-13L-34-32H-18L-41 2Q-8 16 41 2L18-32H34L13-67H23Z"/>
      <path fill="url(#polar-snow)" d="M0-120Q-7-107-21-75Q-31-59-9-68Q0-60 10-68Q31-59 21-75Z
      M-9-61L-30-34Q-41-16-14-29Q3-18 14-29Q43-18 30-34L11-61Q2-54-9-61
      M-13-22L-39 5Q-47 17-14 7Q0 20 17 7Q43 17 39 5L15-22Q0-11-13-22"/>`;
    const hills = `<path fill="#76a9df" d="M0 219L114 67L141 108L222 0L401 233L522 122L630 239L751 81L849 173L942 32L1080 193L1200 67V330H0"/>
      <path fill="#427bbb" d="M222 0L183 179L148 147L85 275L389 235M751 81L715 225L699 192L637 245H864M942 32L884 239L847 174"/>
      <path fill="#d6faff" d="M45 156L114 67L146 100L222 0L322 129L259 86L245 106L223 68L173 138L151 127L123 180L110 130L88 145L87 132M697 151L751 81L825 152L757 128L746 146L741 123M888 114L942 32L1030 134L955 98L942 130L932 92"/>
      <path fill="#98dbf8" d="M0 157Q146 258 338 213T813 248Q1100 134 1200 234V326H0Z"/>
      <path fill="url(#polar-snow)" d="M0 218Q183 246 336 276T684 273T1200 177V340H0Z"/>`;
    const shore = `<g transform="translate(53 269) scale(1.45)">${tree}</g>
      <g transform="translate(126 283) scale(.96)">${tree}</g>
      <g transform="translate(1101 214) scale(1.12)">${tree}</g><g transform="translate(1174 228) scale(1.72)">${tree}</g>
      <path d="M0 263Q116 211 338 337H0M1200 202Q1030 194 793 332H1200" fill="url(#polar-snow)"/>`;
    return `<div class="ice-world">${svg(`<defs><linearGradient id="northern-light" x2="0" y2="1">
       <stop stop-color="#7fffe9" stop-opacity="0"/><stop offset=".84" stop-color="#79fff1" stop-opacity=".5"/><stop offset="1" stop-color="#b2ffdb"/>
       </linearGradient></defs>
       <path class="aurora" fill="url(#northern-light)" d="M-300-60H1280V10Q900 314 676 134T97 138T-300 39"/>
       <path class="aurora" fill="url(#northern-light)" opacity=".55" d="M-100-100H1250V206C950 156 858 7 600 107S100 320-100 219"/>`,
       '0 0 1200 320','polar-sky')}
      ${Array.from({length:32},(_,i)=>`<i style="left:${(i*47)%98}%;top:${(i*i*53+8*i)%91}%;--n:${i%4};animation-delay:-${i*.47}s"></i>`).join('')}
      ${svg(hills+shore,'0 0 1200 328','polar-coast')}</div>`;
  }

  function iceCard() {
    return svg(`<g transform="translate(10 5) rotate(-7 75 105) scale(1.66)">${penguin('orange')}</g>
      <g transform="translate(122 59) rotate(8 58 71) scale(1.26)">${penguin('blue',true)}</g>
      <use href="#ice-cube" transform="translate(81 129) scale(.84)"/>
      <use href="#frost-star" transform="translate(191 33)" color="#fff"/>
      ${sparkle(34,62,1.2)}`, '0 0 248 208','tile-art');
  }

  function iceParty(mood, winner) {
    if (mood !== 'win') {
      return svg(`<g class="celebrant">
        <g transform="translate(22 1) scale(1.96)">${penguin('orange',mood === 'draw')}</g>
        ${mood === 'hug' ? heart() : star(120,195,2.3)}
        <g class="left-arm">${paw(65,186,'#334876',-28)}</g>
        <g class="right-arm">${paw(174,186,'#334876',28)}</g></g>
        ${sparkle(22,127,1.5)}${sparkle(210,48,1.24)}`, '-14 -18 268 266','finale');
    }
    const [glide,land,shine,fish] = winBeats.ice;
    return svg(`<g data-skater="${winner}" style="--glide:${glide}s;--touch:${land}s;--shine:${shine}s;--fish:${fish}s">
      <path class="light-ribbon" d="M-35 50Q30 1 125 42T372 2" stroke="#88fff3" stroke-width="19" fill="none" opacity=".64"/>
      <path d="M-30 199L35 96L70 145L114 116L215 149L301 92L368 182V299H-30" fill="#72baf5"/>
      <path d="M8 139L35 96L70 145L39 124L29 135L28 121M258 121L301 92L326 125L300 109L291 120L290 110" fill="white"/>
      <ellipse cx="167" cy="247" rx="260" ry="91" fill="url(#polar-snow)"/>
      <ellipse cx="167" cy="213" rx="125" ry="16" fill="#3a79c8" opacity=".26"/>
      <path d="M85 175V199C84 230 251 230 251 199V175" fill="url(#polar-glass)" stroke="#416ec2" stroke-width="3"/>
      <ellipse cx="168" cy="176" rx="83" ry="22" fill="url(#polar-snow)" stroke="white" stroke-width="4"/>
      <ellipse cx="168" cy="177" rx="51" ry="12" fill="#458bcc" opacity=".37"/>
      <g class="ice-champion"><g transform="translate(106 46) scale(1.23)">${penguin(winner,true)}</g></g>
      ${[58,114,219,273].map((x,i)=>`<g transform="translate(${x} ${i===1||i===2?39:88})">
        <g class="award-snow" style="--lag:${i*.063}s"><use href="#frost-star" color="#fff" transform="scale(${i%3?.61:1.05})"/></g></g>`).join('')}
      <g class="fish-medal">
        <path d="M146 194L151 231L168 222L185 231L190 194" fill="#fa4e41" stroke="#b63435" stroke-width="2.5"/>
        <circle cx="168" cy="192" r="27" fill="url(#beak)" stroke="#c56920" stroke-width="3"/>
        <circle cx="168" cy="191" r="22" fill="#ffad22" stroke="#fffaca" stroke-width="2"/>
        <path d="M150 191Q163 171 177 188L185 182V200L177 194Q164 211 150 191Z" fill="#fff59b" stroke="#c0681b" stroke-width="2"/>
        <circle cx="159" cy="190" r="2.4" fill="#73331e"/>
        ${sparkle(188,175,1)}${sparkle(142,199,.79)}
      </g>${sparkle(31,60,1.3)}${sparkle(237,104,.95)}${sparkle(266,192,1.48)}
      </g>`, '0 0 336 242','finale');
  }

  function wildKit() {
    const paint = [
      ['red','#ffefa2','#ff8758','#f3383e','#b42046'],
      ['blue','#aafffb','#44caff','#3670ef','#4724a5'],
      ['cream','#fff','#fff4d6','#ffc783','#e58047'],
      ['sand','#fffcda','#ffe195','#ffc269','#e8993d'],
      ['pearl','#fff','#ffffce','#ffc3df','#9a79ff'],
    ].map(([id,a,b,c,d])=>`<radialGradient id="sugar-${id}" cx=".34" cy=".17" r=".85">
      <stop stop-color="${a}"/><stop offset=".37" stop-color="${b}"/><stop offset=".81" stop-color="${c}"/><stop offset="1" stop-color="${d}"/>
      </radialGradient>`).join('');
    return `<svg width="0" height="0" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><defs>
      ${paint}
      <linearGradient id="new-leaf" x1="0" x2=".36" y2="1"><stop stop-color="#f1ff8b"/><stop offset=".49" stop-color="#8de138"/><stop offset="1" stop-color="#1b9d57"/></linearGradient>
      <g id="jelly-eye"><ellipse rx="5.6" ry="7.1" fill="#311d39"/>
        <path d="M-3 4Q0 6 3 3.5" fill="none" stroke="#8e5980" stroke-width="1.5"/>
        <circle r="2.15" cx="-1.8" cy="-3.1" fill="white"/><circle r="1" cx="2.4" cy=".5" fill="white"/></g>
      <g id="baby-leaf">
        <path d="M49 82Q50 46 69 31" fill="none" stroke="#156643" stroke-width="10"/>
        <path d="M49 82Q50 46 69 31" fill="none" stroke="#beef5e" stroke-width="4"/>
        <path d="M52 55Q47 10 93 14Q96 58 52 55ZM48 67Q8 74 7 33Q44 26 48 67" fill="url(#new-leaf)" stroke="#1a7242" stroke-width="5"/>
        <path d="M52 57L76 31M48 67L24 48" fill="none" stroke="#209b4e" stroke-width="4"/>
      </g>
      <g id="shell-star">
        <path d="M0-24Q4-25 7-10Q8-7 23-7Q27-4 12 5Q9 8 16 21Q13 25 0 14Q-3 13-15 21Q-19 20-12 5Q-13 2-23-6Q-23-9-6-10Q-3-24 0-24" fill="url(#sugar-red)" stroke="#b32f35" stroke-width="2"/>
        ${[0,72,144,216,288].map(angle=>`<path transform="rotate(${angle})" d="M0-7V-9M0-14V-14.5" stroke="#ffe2a5" stroke-width="2.6"/>`).join('')}
      </g>
      <g id="scallop">
        <path d="M1 22Q-32 8-23-5Q-25-16-14-14Q-10-25 0-19Q10-25 15-14Q26-16 23-5Q32 8 1 22" fill="#ffabc1" stroke="#ab5371" stroke-width="2"/>
        <path d="M0 18L-18-3M0 18L-11-12M0 18V-15M0 18L11-12M0 18L18-3" stroke="#fff5d8" stroke-width="3"/>
      </g>
      <g id="island-hex">
        <path d="M-6-50Q0-53 6-50L40-31Q46-28 46-21V23Q46 30 40 34L6 53Q0 56-6 53L-40 34Q-46 30-46 23V-21Q-46-28-40-31Z"
          stroke="#ad5d30" stroke-width="2" fill="#de8749"/>
        <path d="M-6-52Q0-55 6-52L40-33Q46-30 46-23V16Q46 23 40 27L6 46Q0 49-6 46L-40 27Q-46 23-46 16V-23Q-46-30-40-33Z"
          stroke="#fff3c2" stroke-width="2.5" fill="var(--beach,#ffdc8c)"/>
        <path d="M-38-24L-6-43" stroke="#fff8ce" stroke-width="4" opacity=".75"/>
        <path d="M20 20h2M28 15h1M-28 9h2" stroke="#c575364a" stroke-width="4"/>
        <path d="M27 21h1M-23 5h2" stroke="#fff1b6" stroke-width="4.4"/>
      </g>
    </defs></svg>`;
  }

  function clawKid(side,joy=false) {
    const paint = `url(#sugar-${side})`, edge = side==='red'?'#a3253d':'#293892';
    const arm = `<path d="M32 61Q11 62 12 44" stroke="${edge}" stroke-width="9" fill="none"/>
      <path d="M32 60Q11 62 12 43" stroke="${paint}" stroke-width="5.5" fill="none"/>
      <g class="pincer">
        <path d="M9 19C-6 24-3 52 12 52C29 54 30 36 23 28Q20 25 19 29L13 36Q9 32 12 22Q12 18 9 19"
          fill="${paint}" stroke="${edge}" stroke-width="2.5"/>
        <path d="M6 27Q1 35 6 40" stroke="#fffbdc" stroke-width="3" fill="none"/>
      </g>`;
    const legs = `<g fill="${paint}" stroke="${edge}" stroke-width="2.3">
      <path d="M27 60Q10 55 5 71Q5 76 10 73L23 68M27 68Q12 69 12 82Q14 86 18 81L31 76M36 72Q21 77 24 90Q28 94 31 87L42 79"/>
      </g>`;
    const pod = `<circle cy="37" r="14.2" fill="${paint}" stroke="${edge}" stroke-width="2.6"/>
      <circle cy="36.5" r="10.9" fill="#fffff3"/>
      <g class="jelly-lids">${joy?'<path d="M-5 38Q0 30 5 38" fill="none" stroke="#391726" stroke-width="3.8"/>':'<use href="#jelly-eye" y="37"/>'}</g>`;
    return `<g class="sand-kid ${side}">
      ${[false,true].map(flip=>`<g transform="${flip?'translate(100 0) scale(-1 1)':'translate(0 0)'}">
        <g class="crab-feet">${legs}</g><g class="claw-arm">${arm}</g></g>`).join('')}
      <path d="M14 60C14 25 86 25 86 60Q86 84 50 84T14 60Z" fill="${paint}" stroke="${edge}" stroke-width="2.8"/>
      <path d="M23 69Q49 77 77 69Q71 82 50 81Q28 81 23 69" fill="#fff1bf" opacity=".86"/>
      <g class="crab-gaze"><g transform="translate(34 0)">${pod}</g><g transform="translate(66 0)">${pod}</g></g>
      <ellipse cx="28" cy="57" rx="7" ry="4.2" fill="#ffafaa"/><ellipse cx="72" cy="57" rx="7" ry="4.2" fill="#ffafaa"/>
      <path d="M40 56Q50 60 60 56Q58 68 50 68T40 56" fill="#79203a" stroke="#541e34" stroke-width="2.4"/>
      <path d="M44 64Q50 59 56 64Q50 70 44 64" fill="#ff91a5"/>
      ${side==='red'?star(50,27,.44,'#ffea69'):'<path d="M50 16L58 26L50 34L42 26Z" fill="#baffff" stroke="#275389" stroke-width="2"/>'}
      <path d="M20 50L22 48M75 64H77" stroke="#fff7cc" stroke-width="3.5"/></g>`;
  }

  function capKid(side,joy=false) {
    const paint = `url(#sugar-${side})`, edge = side==='red'?'#982535':'#3e318e';
    const spots = side==='red' ? `<g fill="#fff6d2">
      <ellipse cx="25" cy="38" rx="6.4" ry="10" transform="rotate(32 25 38)"/>
      <ellipse cx="50" cy="27" rx="10.3" ry="7.5"/><ellipse cx="74" cy="40" rx="7" ry="9.4" transform="rotate(-28 74 40)"/></g>` :
      `<g fill="#c6fdff"><path d="M48 15L53 23L63 26L54 31L51 41L45 33L35 29L44 24Z"/>
      <circle cx="24" cy="42" r="6.7"/><circle cx="74" cy="38" r="7.6"/><circle cx="61" cy="45" r="3.5"/></g>`;
    return `<g class="cap-kid ${side}">
      <g fill="${paint}" stroke="#853e38" stroke-width="2.4">
        <ellipse cx="34" cy="89" rx="11" ry="6.3"/><ellipse cx="66" cy="89" rx="11" ry="6.3"/>
      </g>
      <path d="M20 54Q8 58 21 68Q42 80 79 68Q93 55 76 54Z" fill="#c34f39"/>
      <path d="M31 46Q32 57 23 70C7 100 93 100 77 70Q68 56 69 46Z" fill="url(#sugar-cream)" stroke="#813f30" stroke-width="2.7"/>
      <g class="cap-top">
        <path d="M5 52Q13 9 50 9Q86 9 95 52Q99 69 76 62Q50 54 24 62Q1 69 5 52Z" fill="${paint}" stroke="${edge}" stroke-width="2.8"/>
        <path d="M10 53Q37 46 61 50T92 48Q97 62 78 57Q51 50 22 58Q9 62 10 53" fill="${edge}" opacity=".25"/>
        ${spots}
        <path d="M19 31Q28 19 42 17M49 16L52 16" stroke="#ffffed" stroke-width="4" fill="none" opacity=".86"/>
        <g class="sprig"><use href="#baby-leaf" transform="translate(48 -6) scale(.31)"/></g>
      </g>
      <g class="jelly-lids">${joy ? '<path d="M32 72Q37 64 42 72M58 72Q63 64 68 72" stroke="#381732" stroke-width="3.6" fill="none"/>' :
        '<use href="#jelly-eye" transform="translate(37 71) scale(.78)"/><use href="#jelly-eye" transform="translate(63 71) scale(.78)"/>'}</g>
      <path d="M45 76Q50 84 55 76" fill="#f16361" stroke="#75342f" stroke-width="2.5"/>
      <g fill="#ff897b"><ellipse cx="30" cy="78" rx="5" ry="3"/><ellipse cx="70" cy="78" rx="5" ry="3"/></g>
      <path d="M15 54h1" stroke="#fffded" stroke-width="3.7"/>
    </g>`;
  }

  const wildKid = (game,side,joy) => game==='crab' ? clawKid(side,joy) : capKid(side,joy);

  function wildCard(game) {
    const beach = game==='crab';
    return svg(`<ellipse cx="119" cy="190" rx="123" ry="38" fill="${beach?'#ffd988':'#87d349'}"/>
      <ellipse cx="127" cy="185" rx="94" ry="14" fill="#7042163d"/>
      <g transform="translate(12 10) rotate(-9 80 95) scale(1.82)">${wildKid(game,'red')}</g>
      <g transform="translate(121 99) rotate(9 49 50) scale(1.11)">${wildKid(game,'blue',true)}</g>
      ${beach ? '<use href="#shell-star" transform="translate(42 181) rotate(21) scale(.79)"/>' : flower(28,183,.84,'#fff')}
      ${sparkle(188,52,1.42)}${sparkle(29,99,.75)}`, '-3 0 246 208','tile-art');
  }

  function wildWorld(game) {
    const beach = game==='crab';
    const palm = `<path d="M-8 165Q46 102 126 122L165 132Q240 188 400 224H-8" fill="#ffdf90" stroke="#fff8da" stroke-width="10"/>
      <path d="M-45 199Q21 125 60 182Q100 146 143 210H-45" fill="#79c950"/>
      <path d="M71 179Q97 157 75 48" stroke="#955429" stroke-width="24" fill="none"/>
      <path d="M69 173Q91 149 73 51" stroke="#eb9c42" stroke-dasharray="17 6" stroke-width="20" fill="none"/>
      ${[-145,-78,-17,55,138].map((a,i)=>`<path transform="translate(77 55) rotate(${a})"
        d="M0 0Q67-65 122 13Q94 1 83 9L65-6L70 10Q42 1 34 11L19-4L21 11Z"
        fill="${i%2?'#56c659':'#2da965'}" stroke="#108465" stroke-width="3"/>`).join('')}
      <circle cx="66" cy="67" r="13" fill="#944f2d"/><circle cx="88" cy="72" r="15" fill="#c5753c"/>
      <use href="#scallop" transform="translate(176 175) rotate(20) scale(.65)"/>
      <use href="#shell-star" transform="translate(211 193) rotate(27) scale(.7)"/>`;
    const grove = `<path d="M0 170Q133 99 266 181T563 208V283H0" fill="#15756b"/>
      <circle cx="49" cy="178" r="87" fill="#37a46b"/><circle cx="138" cy="184" r="71" fill="#309868"/>
      <path d="M-20 165Q37 123 140 175Q220 143 370 207T595 200V296H-20Z" fill="#81c95c"/>
      <path d="M-30 172Q170 143 300 233H-30Z" fill="#469858"/>
      ${[[129,118,.8,-15],[41,72,1.25,9],[208,161,.45,12]].map(([x,y,k,a],i)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">
        <path d="M-10 37L-21 84Q-13 97 20 84L10 37" fill="#ffe8bc"/>
        <path d="M-55 35C-46-28 41-35 55 35Q58 65 0 51T-55 35" fill="${i===1?'url(#sugar-red)':'url(#sugar-sand)'}" transform="translate(0 -2)"/>
        <ellipse cx="-23" cy="19" rx="12" ry="8" fill="#fff1d4"/><circle cx="17" cy="13" r="8" fill="#fff1d4"/>
      </g>`).join('')}
      ${flower(104,188,1.06,'#ffdd55')}${flower(190,204,.85,'#fff1db')}`;
    const corner = svg(beach?palm:grove, '0 0 405 219','wild-shore');
    const motes = Array.from({length:22},(_,i)=>`<i style="left:${(i*27+2)%99}%;top:${(i*i*17+7)%88}%;--w:${4+i%4}px;animation-delay:-${i*.57}s"></i>`).join('');
    return `<div class="wild-world ${game}-world">${motes}${corner}${corner}</div>`;
  }

  function wildEnd(game,mood,winner) {
    const beach = game==='crab';
    if (mood!=='win') {
      const mitt = beach?'#ff664c':'#ffe7af';
      return svg(`<g class="celebrant">
        <g transform="translate(2 -22) scale(2.36)">${wildKid(game,'red',mood==='draw')}</g>
        ${mood==='hug'?heart():star(120,195,2.45)}
        <g class="left-arm">${paw(66,185,mitt,-30)}</g>
        <g class="right-arm">${paw(174,185,mitt,30)}</g></g>
        ${sparkle(20,140,1.4)}${sparkle(202,20,1.3)}`, '-18 -29 276 280','finale');
    }
    const beats = winBeats[game];
    if (beach) {
      return svg(`<g data-crab="${winner}" style="--wave:${beats[0]}s;--shell:${beats[1]}s;--prize:${beats[2]}s;--glint:${beats[3]}s">
        ${cloud(-19,22,1.57)}${cloud(208,10,1.4)}
        <g class="surf-roll"><path d="M-66 139Q-36 119 10 132T112 130T225 126T393 129V278H-66Z" fill="#2ccdd8" stroke="#fff" stroke-width="9"/></g>
        <ellipse cx="168" cy="262" rx="242" ry="97" fill="#ffe397"/>
        <ellipse cx="168" cy="192" rx="103" ry="15" fill="#d58742" opacity=".43"/>
        <g class="surf-winner"><g transform="translate(66 -3) scale(2.04)">${clawKid(winner,true)}</g></g>
        <g class="prize-clam"><use href="#scallop" transform="translate(168 188) scale(1.65)"/>
          <g class="pearl"><circle cx="168" cy="182" r="24" fill="url(#sugar-pearl)" stroke="#fff" stroke-width="3"/>
            ${star(168,183,.81)}${sparkle(186,168,1.09)}</g>
          <path d="M124 203Q166 196 212 203Q206 226 168 227Q129 224 124 203Z" fill="#fa8d85" stroke="#a9475e" stroke-width="3"/>
          <path d="M143 205L150 218M168 205V221M194 205L186 218" stroke="#fffaba" stroke-width="5"/>
        </g>
        ${[54,282].map((x,i)=>`<g transform="translate(${x} 198)"><g class="star-hop" style="--k:${i?1:-1}"><use href="#shell-star"/></g></g>`).join('')}
        ${sparkle(48,83,1.44)}${sparkle(276,54,1.19)}</g>`, '0 0 336 242','finale');
    }
    return svg(`<g data-mushroom="${winner}" style="--king:${beats[2]}s;--crown:${beats[3]}s">
      <ellipse cx="168" cy="249" rx="259" ry="95" fill="#9ddb57"/>
      <ellipse cx="168" cy="218" rx="123" ry="12" fill="#2a704e" opacity=".46"/>
      ${[47,290].map((x,i)=>`<g transform="translate(${x-48} 126) scale(.95)">
        <g class="tiny-dancer" style="--delay:${beats[i]}s">${capKid(winner,true)}</g></g>`).join('')}
      <g class="king-rise"><g transform="translate(77 44) scale(1.82)">${capKid(winner,true)}</g></g>
      <g class="moss-crown">
        <path d="M133 22L154 36L167 10L183 35L205 18L197 56Q168 64 141 56Z" fill="url(#sugar-sand)" stroke="#9c4e23" stroke-width="3"/>
        <path d="M143 47Q171 57 197 46" stroke="#fff480" stroke-width="4" fill="none"/>
        ${star(168,41,.64,'#fff9ae')}${[133,167,205].map((x,i)=>`<circle cx="${x}" cy="${[21,10,18][i]}" r="5.8" fill="#ffe459" stroke="#b66425" stroke-width="2"/>`).join('')}
      </g>
      ${Array.from({length:12},(_,i)=>`<g transform="translate(${i%2?254+i*5:82-i*6} ${25+i*8})">
        <g class="spore-lamp" style="--delay:${.06*i}s">${sparkle(0,0,.6+i%3*.36,'#fffad2')}</g></g>`).join('')}
      ${flower(86,219,.75,'#ffea83')}${flower(252,216,.92,'#fff1ca')}
    </g>`,'0 0 336 244','finale');
  }

  // 环岛小镇里的店招、木偶和奖杯共用同一套 100 × 100 插画。
  function townKit() {
    const paint = [
      ['honey','#fff9a0','#ffba26','#e67414'],['bun','#fff','#fffaf2','#e4bad0'],
      ['fur','#ffde99','#e79649','#ae512c'],['rose','#ffbdb9','#ff5665','#be1e55'],
      ['mint','#effc9a','#99e149','#21985b'],['pool','#daffff','#58dffa','#198ccf'],
    ].map(([key,a,b,c])=>`<radialGradient id="nut-${key}" cx=".33" cy=".19" r=".83">
      <stop stop-color="${a}"/><stop offset=".58" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`).join('');
    const leaf = '<path d="M50 36Q55 4 82 12Q77 39 50 36Z" fill="url(#nut-mint)" stroke="#3a7734"/>';
    const icons = {
      acorn:`<path d="M46 21L56 7" stroke-width="8"/><path d="M16 42Q15 78 50 94Q86 78 84 42" fill="url(#nut-honey)"/>
        <path d="M11 43Q14 16 50 16Q87 16 89 43Q89 56 50 53Q11 55 11 43Z" fill="url(#nut-fur)"/>
        <path d="M26 34L33 40L40 33M46 26L53 31L60 25M61 39L68 44L74 37" fill="none" stroke="#924122" stroke-width="4"/>
        <path d="M30 63L35 71" stroke="#fff4a3" stroke-width="6"/>`,
      gate:`<path d="M24 90H80" stroke="#ae762f" stroke-width="9"/><path d="M31 86V17" stroke-width="7"/>
        <path d="M31 18Q49 8 68 18L90 24L76 38L85 56Q65 57 55 49T31 50Z" fill="url(#nut-rose)"/>
        ${star(53,32,.67,'#ffeb67')}<circle cx="30" cy="13" r="7" fill="#ffc34d"/>`,
      apple:`<path d="M51 46Q54 21 41 13" fill="none" stroke-width="7"/>${leaf}
        <path d="M49 33C12 13 2 57 26 83Q35 93 50 85Q65 93 74 83C98 56 86 12 49 33Z" fill="url(#nut-rose)"/>
        <path d="M27 53Q28 45 35 44" stroke="#ffe8bd" stroke-width="7" fill="none"/>`,
      pear:`${leaf}<path d="M52 31L46 10" stroke-width="7"/><path d="M31 41C35 12 65 15 66 39C69 53 86 51 84 71Q82 90 50 91Q14 90 16 69C16 53 27 56 31 41Z" fill="url(#nut-mint)"/>
        <path d="M33 63L29 70" stroke="#fffcd4" stroke-width="7"/>`,
      cherry:`<path d="M26 64Q52 45 51 15Q62 28 71 67" fill="none" stroke="#457e3c" stroke-width="6"/>${leaf}
        ${[28,69].map((x,i)=>`<circle cx="${x}" cy="${62+i*7}" r="22" fill="url(#nut-rose)"/><circle cx="${x-7}" cy="${55+i*7}" r="5" fill="#ffe6d5" stroke="none"/>`).join('')}`,
      cake:`<rect x="13" y="40" width="74" height="46" rx="9" fill="url(#nut-honey)"/><path d="M16 64H84" stroke="#fff9d5" stroke-width="8"/>
        <path d="M12 52Q4 30 27 27H72Q96 27 88 49Q78 63 68 49Q50 69 33 49Q20 64 12 52Z" fill="url(#nut-bun)"/>
        <circle cx="49" cy="22" r="14" fill="url(#nut-rose)"/>`,
      icecream:`<path d="M24 42H76L57 88Q50 99 43 88Z" fill="url(#nut-honey)"/>
        <path d="M19 49C7 37 23 32 29 20Q35 10 50 9Q76 10 80 36Q94 45 80 55Q71 60 64 54Q50 75 38 54Q22 62 19 49Z" fill="url(#sugar-pearl)"/>
        <path d="M30 39L37 32M49 23L57 27M60 43L67 40" stroke="#f34f70" stroke-width="5"/>`,
      donut:`<circle cx="50" cy="54" r="39" fill="url(#nut-fur)"/><path fill="url(#nut-rose)" fill-rule="evenodd" d="M11 50a39 39 0 1 1 78 0Q85 76 72 64Q55 94 37 71Q13 83 11 50M37 50a13 13 0 1 0 26 0a13 13 0 1 0 -26 0"/>
        <path d="M28 32L34 27M65 29L71 35M22 53L28 55M50 73L56 69" stroke="#fff8b6" stroke-width="6"/>`,
      tulip:`<path d="M51 86V48M50 89Q22 88 16 61Q41 61 50 89Q50 63 82 61Q79 87 50 89" fill="url(#nut-mint)" stroke="#317636"/>
        <path d="M18 15L38 28L50 9L65 28L83 14Q92 62 52 65Q13 64 18 15Z" fill="url(#nut-rose)"/>`,
      daisy:`${Array.from({length:8},(_,i)=>`<ellipse cx="50" cy="25" rx="13" ry="19" transform="rotate(${i*45} 50 50)" fill="url(#nut-bun)"/>`).join('')}
        <circle cx="50" cy="50" r="20" fill="url(#nut-honey)"/>`,
      clover:`${[0,90,180,270].map(a=>`<path d="M50 50Q16 20 32 10Q42 4 50 16Q57 5 68 10Q84 20 50 50Z" transform="rotate(${a} 50 50)" stroke="#267644" fill="url(#nut-mint)"/>`).join('')}${star(50,50,.7)}`,
      ball:`<circle cx="50" cy="50" r="40" fill="url(#nut-bun)"/><path d="M12 39Q50 13 82 30Q74 15 53 11Q22 9 12 39M32 85Q36 39 62 37Q49 54 52 90Z" fill="url(#nut-rose)" stroke="none"/>
        <path d="M75 81Q96 58 64 31Q80 30 89 53Q89 69 75 81M11 54Q33 26 61 30Q28 39 19 74" fill="url(#nut-pool)" stroke="none"/><circle cx="65" cy="32" r="10" fill="url(#nut-honey)"/>`,
      duck:`<path d="M78 49Q26 19 17 44Q22 57 42 56" fill="#ff8423"/><path d="M68 49C79 17 50 2 33 17Q17 32 34 51Q14 57 20 76Q36 98 76 82Q91 73 91 46Q79 58 68 49Z" fill="url(#nut-honey)"/>
        <circle cx="39" cy="32" r="5"/><path d="M49 64Q63 75 74 61" fill="none" stroke="#cf741c"/>`,
      kite:`<path d="M54 68Q59 88 29 85Q18 83 14 94" stroke-width="5" fill="none"/>
        <path d="M13 32L48 6L87 23L58 76Z" fill="url(#nut-rose)"/><path d="M48 6L52 28L13 32ZM87 23L52 28L58 76Z" fill="url(#nut-pool)"/>${star(52,28,.7)}`,
      sun:`${Array.from({length:10},(_,i)=>`<path d="M50 6V12" transform="rotate(${i*36} 50 50)" stroke="#f08019" stroke-width="7"/>`).join('')}
        <circle cx="50" cy="50" r="30" fill="url(#nut-honey)"/>
        <path d="M35 46V49M65 46V49M43 59Q50 66 57 59" fill="none" stroke-width="5"/>`,
      cloud:`<path d="M13 65C0 53 12 31 25 34C32 5 69 9 74 38C95 34 101 68 78 70H25Q15 70 13 65" fill="url(#nut-bun)" stroke="#466498"/>
        <path d="M31 79L27 87M52 79L48 87M73 79L69 87" stroke="#2188da" stroke-width="7"/>
        <path d="M35 47V50M64 47V50M44 53Q49 59 55 53" fill="none"/>`,
      moon:`<path d="M56 10A40 40 0 1 0 91 60Q65 72 50 54Q34 35 56 10Z" fill="url(#nut-honey)"/>
        ${star(73,30,.83,'#ffed75')}<path d="M28 50Q33 55 39 50" fill="none"/>`,
      shell:'<use href="#scallop" transform="translate(50 49) rotate(14) scale(1.86)"/>',
      boat:`<path d="M47 60V8" stroke-width="6"/><path d="M45 13L13 54H45Z" fill="url(#nut-rose)"/>
        <path d="M54 19L84 54H54Z" fill="#fff6c7"/><path d="M7 61H94L78 82H24Z" fill="url(#nut-pool)"/>
        <path d="M9 87Q21 78 34 86T60 86T90 87" fill="none" stroke="#258aca" stroke-width="6"/>`,
      fish:`<path d="M61 50L89 24Q98 48 88 76Z" fill="url(#nut-rose)"/>
        <ellipse cx="42" cy="50" rx="34" ry="27" fill="url(#nut-honey)"/>
        <path d="M43 29Q55 48 43 71" fill="none" stroke="#fff2bf" stroke-width="10"/>
        <circle cx="25" cy="45" r="5"/><circle cx="24" cy="43" r="2" fill="white" stroke="none"/>
        <path d="M13 60L22 59" fill="none"/>`,
      sprout:`<path d="M50 74V40" stroke="#458631" stroke-width="7"/>${sprout(50,52,1.38)}
        <path d="M24 64H76L70 85Q50 94 30 85Z" fill="url(#nut-fur)"/><rect x="19" y="55" width="62" height="14" rx="6" fill="#ffbe58"/>`,
      mushroom:`<rect x="31" y="35" width="38" height="56" rx="17" fill="#ffedba"/>
        <path d="M10 48Q15 10 50 10T90 48Q90 66 50 60Q10 66 10 48Z" fill="url(#nut-rose)"/>
        <g fill="white" stroke="none"><circle cx="32" cy="38" r="8"/><circle cx="67" cy="29" r="9"/><circle cx="76" cy="45" r="4"/></g>
        <path d="M43 72V75M57 72V75"/>`,
      pine:`<path d="M49 77V91" stroke-width="12"/><path d="M50 7L22 41H33L12 70Q50 88 88 70L67 41H78Z" fill="url(#nut-mint)" stroke="#377731"/>
        <path d="M32 41Q50 48 68 41" stroke="#3a8337" fill="none"/>${star(50,18,.65)}`,
      bell:`<circle cx="50" cy="20" r="11" fill="#ffcf41"/><circle cx="50" cy="78" r="12" fill="#fa8336"/>
        <path d="M21 56Q18 22 50 22T79 56L88 72Q51 86 12 72Z" fill="url(#nut-honey)"/><path d="M32 48Q32 38 42 35" stroke="#fffbb6" stroke-width="7" fill="none"/>`,
      drum:`<path d="M13 39V70C14 92 86 92 87 70V39Z" fill="url(#nut-rose)"/><path d="M18 54L30 77L48 57L66 77L82 54" stroke="#ffef85" fill="none"/>
        <ellipse cx="50" cy="39" rx="37" ry="16" fill="#fff4bc"/><path d="M9 10L39 35M91 10L61 35" stroke-width="6"/><g fill="#6ce0fb"><circle cx="39" cy="35" r="8"/><circle cx="61" cy="35" r="8"/></g>`,
      note:`<path d="M33 76V21L83 9V67H76V31L40 40V76Z" fill="url(#nut-pool)"/><ellipse cx="25" cy="77" rx="15" ry="12" fill="url(#nut-rose)"/><ellipse cx="68" cy="65" rx="15" ry="12" fill="url(#nut-honey)"/>`,
      rocket:`<g transform="rotate(37 50 50)"><path d="M44 71L50 96L58 71" fill="#ffb025"/><path d="M35 42Q15 52 19 82L50 61L81 82Q85 52 65 42" fill="#ff6369"/>
        <path d="M37 74Q19 35 50 4Q81 35 63 74Z" fill="#fff9e8"/><path d="M36 25L50 4L64 25Z" fill="url(#nut-rose)"/><circle cx="50" cy="45" r="10" fill="url(#nut-pool)"/></g>`,
      planet:`<g transform="rotate(-26 50 50)"><circle cx="50" cy="50" r="33" fill="url(#nut-pool)"/><path d="M18 40C-30 67 129 68 82 40C158 75-58 76 18 40Z" fill="#ffd260"/><circle cx="41" cy="33" r="7" fill="#dbffff" stroke="none"/></g>`,
      star:`${star(50,50,2.15,'url(#nut-honey)')}<path d="M39 49V52M61 49V52M46 59Q50 63 54 59" fill="none"/>`,
      jelly:`<path d="M25 58Q12 73 27 82M42 58Q31 74 44 90M59 58Q50 75 62 87M76 58Q67 73 79 78" fill="none" stroke="#a656bb" stroke-width="8"/>
        <path d="M10 50C14-4 86-4 90 50Q90 66 69 58Q50 69 31 58Q10 66 10 50" fill="url(#sugar-pearl)"/><path d="M37 37V41M63 37V41M45 47Q50 52 55 47" fill="none"/>`,
      starfish:`<g transform="rotate(22 50 50)">${star(50,50,2.12,'#ff8968')}<path d="M50 22V32M23 44L32 47M77 44L68 47M37 71L34 77M63 71L66 77" stroke="#ffeba0" stroke-width="5"/><circle cx="50" cy="52" r="7" stroke="none" fill="#ffe891"/></g>`,
      whale:`<path d="M69 58Q92 53 79 34Q90 31 94 40Q98 84 47 84Q6 84 6 56C6 20 65 17 69 58Z" fill="url(#nut-pool)"/>
        <path d="M9 65Q25 80 62 65Q71 76 58 83Q16 90 9 65Z" fill="#efffff"/><circle cx="28" cy="53" r="5"/>
        <path d="M35 20Q32 8 24 10M41 19Q48 6 55 12" stroke="#258eda" stroke-width="6" fill="none"/>`,
      palette:`<path d="M77 59Q98 51 86 30C59-9 2 15 10 59Q15 96 56 90Q77 87 63 70Q57 60 77 59Z" fill="#ffd891"/>
        <circle cx="43" cy="65" r="9" fill="#fffbe0"/><g stroke="none">
        ${['#fa4865','#55b84e','#369efa','#9c59ed'].map((c,i)=>`<circle cx="${[26,36,56,74][i]}" cy="${[48,30,24,39][i]}" r="8" fill="${c}"/>`).join('')}</g>`,
      brush:`<path d="M34 58L73 9Q91-1 89 18L50 68Z" fill="url(#nut-honey)"/><path d="M31 50L49 68Q47 91 7 89Q19 79 17 68T31 50Z" fill="url(#nut-rose)"/>
        <path d="M27 47L40 34L64 54L51 69Z" fill="#daf7ff"/><path d="M35 40L57 59" stroke="#5a8fb1"/>`,
      rainbow:`<path d="M12 68C12-1 88-1 88 68Z" fill="url(#nut-rose)"/>
        <path d="M24 67C24 16 76 16 76 67Z" fill="#ffd855"/><path d="M35 68C35 31 65 31 65 68Z" fill="#56d6e1"/>
        <path d="M9 80Q-2 69 12 62Q21 44 33 62Q48 65 43 79Z M57 79Q50 65 66 62Q78 46 87 62Q103 70 91 80Z" fill="url(#nut-bun)"/>`,
      football:`<circle cx="50" cy="50" r="40" fill="url(#nut-bun)"/><g fill="#454057" stroke="#454057">
        <path d="M50 32L68 45L61 63H39L32 45ZM40 13L50 20L60 13M12 37L21 45L12 53M88 37L79 45L88 53M20 76L36 75L34 86M80 76L64 75L66 86"/>
        <path d="M50 20V32M18 45H32M68 45H82M39 63L32 77M61 63L68 77" fill="none"/></g>`,
      basketball:`<circle cx="50" cy="50" r="40" fill="url(#nut-fur)"/>
        <g transform="rotate(24 50 50)" fill="none"><path d="M50 10V90M10 50H90M24 21Q52 49 24 79M76 21Q48 49 76 79"/></g>`,
      tennis:`<circle cx="50" cy="50" r="40" fill="url(#nut-mint)"/>
        <path d="M16 33Q53 44 45 86M53 14Q45 55 84 66" stroke="white" stroke-width="7" fill="none"/>`,
      hat:`<ellipse cx="50" cy="76" rx="44" ry="14" fill="#aa75f4"/>
        <path d="M22 72Q26 49 45 13Q53 1 78 21L58 26L79 72Q51 85 22 72Z" fill="#9060d6"/>
        <path d="M26 58Q48 65 73 57L77 69Q49 76 23 68Z" fill="#ff9a39"/>${star(46,44,.7)}`,
      potion:`<path d="M39 34V10H61V34C101 54 84 90 50 90C16 90-1 54 39 34Z" fill="#d8ffff"/>
        <path d="M21 58Q35 49 50 58T79 58Q80 85 50 85T21 58Z" fill="#d45cdf" stroke="none"/>
        <rect x="35" y="9" width="30" height="13" rx="3" fill="url(#nut-fur)"/><circle cx="44" cy="68" r="6" fill="#fff9ee" stroke="none"/>`,
      wand:`<path d="M16 84L67 33" stroke-width="14"/><path d="M16 84L67 33" stroke="#a96af9" stroke-width="7"/>
        ${star(67,33,1.61)}${sparkle(23,27,1.22,'#ff9c2b')}${sparkle(72,78,1,'#f951a2')}`,
      gem:`<path d="M8 39L25 16H75L92 39L50 88Z" fill="url(#nut-pool)"/>
        <path d="M32 39L50 16L68 39L50 88Z" fill="#81f6ff"/><path d="M10 39H90"/>${sparkle(34,37,1.3)}`,
      crown:`<path d="M20 80L9 29L32 45L50 14L68 45L91 29L80 80Z" fill="url(#nut-honey)"/>
        ${[10,50,90].map(x=>`<circle cx="${x}" cy="${x===50?14:29}" r="7" fill="url(#nut-rose)"/>`).join('')}
        <path d="M20 67H80"/><path d="M50 41L61 54L50 67L39 54Z" fill="#61deef"/>`,
      chest:`<rect x="10" y="21" width="80" height="63" rx="9" fill="url(#nut-fur)"/>
        <path d="M11 49H89" stroke-width="9"/><path d="M23 23V82M77 23V82" stroke="#ffde60" stroke-width="8"/>
        <rect x="38" y="41" width="24" height="24" rx="5" fill="url(#nut-honey)"/><path d="M50 50V56"/>${sparkle(71,21,1.39)}`,
      gift:`<path d="M50 35Q6 29 26 12Q42 5 50 35Q58 3 77 13Q94 32 50 35Z" fill="url(#nut-honey)"/>
        <rect x="16" y="40" width="68" height="48" rx="7" fill="url(#nut-rose)"/>
        <rect x="10" y="31" width="80" height="21" rx="5" fill="url(#nut-rose)"/>
        <path d="M42 32H58V88H42Z" fill="#ffdb46"/>${star(50,42,.81)}`,
      fair:`<path d="M50 80V22M19 88H82" stroke-width="10"/><g fill="url(#nut-honey)">${[0,90,180,270].map(a=>`<path transform="rotate(${a} 50 44)" d="M50 44V5L30 18L37 38Z" fill="url(#nut-${a%180?'rose':'honey'})"/>`).join('')}</g><circle cx="50" cy="44" r="10" fill="#ffe6a3"/>`,
      shield:`<path d="M50 8Q65 20 87 21Q91 73 50 91Q9 74 13 21Q36 19 50 8Z" fill="url(#nut-pool)" stroke="#1d599c"/>${star(50,48,1.18)}`,
    };
    const defs = Object.entries(icons).map(([key,body])=>`<g id="tc-${key}" fill="#553328" stroke="#824220" stroke-width="4.3">${body}</g>`).join('');
    return `<svg width="0" height="0" aria-hidden="true"><defs>${paint}${defs}</defs></svg>`;
  }

  function townKid(side,joy=false) {
    const bear = side==='red', fur = bear?'url(#nut-fur)':'url(#nut-bun)';
    const rim = bear?'#773120':'#8c5258';
    const around = draw => [1,-1].map(dir=>`<g transform="translate(50 0) scale(${dir} 1)">${draw}</g>`).join('');
    return `<g stroke="${rim}" stroke-width="3" fill="${fur}">
      ${around(`<ellipse cx="17" cy="88" rx="12" ry="8"/><ellipse cx="30" cy="73" rx="9" ry="10"/>`)}
      <ellipse cx="50" cy="75" rx="26" ry="18" fill="url(#sugar-${side})"/>
      <path d="M32 72L50 87L68 71" fill="#fff8ce" stroke="none"/>
      ${around(bear?`<circle cx="27" cy="27" r="16"/><circle cx="27" cy="27" r="9" fill="#a34c31" stroke="none"/>`:
        `<g transform="rotate(16 15 37)"><rect x="6" y="0" width="20" height="51" rx="10"/><path d="M16 11V33" stroke="#ff96a6" stroke-width="8"/></g>`)}
      <path d="M9 53Q11 ${bear?11:21} 50 ${bear?12:22}Q90 ${bear?11:21} 91 53Q99 80 50 79Q1 80 9 53Z"/>
      <ellipse cx="50" cy="62" rx="19" ry="13" fill="#fff4d5" stroke="none"/>
      ${around(`<ellipse cx="28" cy="59" rx="8" ry="4" fill="#ff7d7c" stroke="none"/>
        ${joy?'<path d="M10 51Q17 40 24 51" stroke="#492832" stroke-width="4" fill="none"/>':'<g stroke="none"><use href="#jelly-eye" transform="translate(17 48) scale(1.16)"/></g>'}`)}
      <path d="M45 56Q50 53 55 56Q55 62 50 62Q45 61 45 56" fill="${bear?'#4b2826':'#ed7870'}" stroke="none"/>
      <path d="M43 64Q45 69 50 64Q56 69 58 64" fill="none" stroke="#682932" stroke-width="2.2"/>
      <g transform="rotate(-12 50 22)"><path d="M21 28Q19 5 47 6Q67 6 74 26Z" fill="url(#sugar-${side})"/>
        <path d="M19 30Q48 17 83 24Q94 30 73 32Q43 28 19 36Z" fill="url(#sugar-${side})"/>
        ${star(49,16,.43,'#ffe776')}</g>
    </g>`;
  }

  function townShop(side,level) {
    const big = level===2, color = side==='red'?'#f44b42':'#3987fb';
    const roof = big ? 33 : 24;
    return `<g stroke-width="4" stroke="#7f4226" fill="#ffe3a2">
      ${big?`<path d="M19 52V25H80V52"/><path d="M7 31L48 5Q51 3 55 6L94 31Z" fill="url(#sugar-${side})"/>
        <circle cx="50" cy="24" r="9" fill="#fffaad"/>`:''}
      <path d="M16 86V44H84V86Z"/><path d="M26 73V49H74V73" fill="#773c33"/>
      ${big?'<path d="M39 86V60Q50 50 61 60V86Z" fill="#985937"/><path d="M66 61H75V75H66ZM25 61H34V75H25Z" fill="#89eaff"/>':
      '<path d="M13 87V69H87V87Z" fill="#f9ae46"/><circle cx="35" cy="63" r="9" fill="#8cde4e"/><circle cx="51" cy="62" r="10" fill="#ff7642"/>'}
      <path d="M9 87H91" stroke-width="8"/>
      <path d="M4 46L15 ${roof}H85L96 46V52Q86 66 77 52Q68 65 59 52Q50 65 41 52Q31 65 23 52Q13 65 4 52Z" fill="${color}"/>
      <path d="M24 46L30 ${roof+2}H44L41 46V52Q33 62 24 52ZM59 46L56 ${roof+2}H70L76 46V52Q68 62 59 52Z" fill="#fffeda" stroke="none"/>
      <path d="M6 46H94" stroke="#712b253d" stroke-width="3"/></g>`;
  }

  function townIsland() {
    const tree = (x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})">
      <ellipse rx="23" ry="6" fill="#568a4280"/><path d="M0 0V-29" stroke="#8d4e29" stroke-width="11"/>
      <path d="M-22-30Q-23-78 0-78Q21-78 23-30Q16-11 0-12Q-17-12-22-30" fill="url(#nut-mint)" stroke="#458d48" stroke-width="3"/>
      <path d="M-12-50Q-11-61-6-65" fill="none" stroke="#eeff9b" stroke-width="5"/></g>`;
    return svg(`<defs>
      <linearGradient id="tc-water" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="135" y2="320">
        <stop stop-color="#a0f3eb"/><stop offset=".12" stop-color="#74e5e5"/>
        <stop offset=".56" stop-color="#46cfe6"/><stop offset="1" stop-color="#32b8da"/>
      </linearGradient>
      <linearGradient id="tc-grass" x2="0" y2="1">
        <stop stop-color="#82d968"/><stop offset=".55" stop-color="#d2f771"/><stop offset="1" stop-color="#94d651"/>
      </linearGradient>
      <pattern id="tc-waves" width="280" height="154" patternUnits="userSpaceOnUse">
        <path d="M33 16h18m3-6h9M177 100h22m6 0h3M107 58q6 4 12 0t12 0M212 34h23" stroke="#ebffff" opacity=".58" stroke-width="2.2" fill="none"/>
        <path d="M13 124q14-11 25 0l6-4v8l-6-4q-11 11-25 0" fill="#008cb8" opacity=".16"/>
        ${sparkle(67,82,.49,'#c0ffff')}${sparkle(259,46,.35,'#faffff')}
      </pattern>
    </defs>
    <g opacity=".9">
      ${cloud(-142,60,.93)}${cloud(-12,75,.81)}${cloud(409,61,1.02)}
      ${cloud(223,68,1.05)}${cloud(41,35,.61)}${cloud(165,5,.86,'#efffff')}
    </g>
    <g stroke="#4895b4" stroke-width="2.4" fill="none" opacity=".72">
      <path d="M46 72q6-2 10 4 2-7 9-8m4-7q4 0 6 3 2-5 6-5M333 97q6-1 10 4 3-7 9-7"/>
    </g>
    <path d="M-1200 141V99Q-908 71-772 115T-433 109T-138 108Q-61 85-18 115T78 116Q111 81 189 114Q239 81 311 117T441 109T589 117T938 119T1499 117V141Z" fill="#95dcd0"/>
    <path d="M-1200 135V110Q-909 98-645 121T-355 125T-228 117Q-169 92-108 117T-16 122Q38 100 90 123T233 118Q278 110 326 127Q393 97 457 113T560 119T705 118T1499 120V135Z" fill="#abe7a3"/>
    <path d="M-1200 135H1500V1400H-1200Z" fill="url(#tc-water)"/>
    <path d="M-1200 135H1500V1400H-1200Z" fill="url(#tc-waves)"/>
    <g class="tide-lines" fill="none" stroke="#ceffff" stroke-width="2.6">
      <path d="M-144 157h44m9 0h15M-32 222h46M245 220h33m28-81h30m-310 0h25M336 198h35m5 0h7M4 174h15M275 158h20"/>
      <ellipse cx="150" cy="176" rx="135" ry="45" fill="#80ede2"/>
    </g>
    <g transform="translate(364 185)">
      <ellipse rx="28" ry="4" fill="#45bbcf"/>
      <g class="tc-skiff" stroke-width="1.8" stroke="#aa6135">
        <path d="M-25-9H24L17-1H-17Z" fill="#f37b48"/>
        <path d="M-3-11V-49M-3-48L-16-44-3-40" fill="#ff7670"/>
        <path d="M-3-38L-21-14H-3ZM1-37Q20-24 20-14H1Z" fill="#fffef1"/>
        <path d="M2-22H15L17-18H2Z" fill="#ffbe3b" stroke="none"/>
      </g>
      <path d="M-33 1h15m4 0H8m6 0h22" stroke="#eeffff" stroke-width="2.3"/>
    </g>
    <ellipse cx="150" cy="171" rx="124" ry="42" fill="#efaf5e" stroke="#fffde9" stroke-width="5"/>
    <ellipse cx="150" cy="166" rx="124" ry="40" fill="#ffea9a"/>
    <ellipse cx="150" cy="161" rx="116" ry="35" fill="url(#tc-grass)"/>
    <path d="M132 205Q199 188 142 171L158 167Q224 185 176 205Z" fill="#fff1bd"/>
    <path d="M149 179h13m-4 7h15m-7 7h15" stroke="#eabe72" stroke-width="3"/>
    ${tree(71,154,.73)}${tree(94,151,.97)}${tree(235,158,.79)}
    <g transform="translate(36 41) scale(.76)">
      <g class="town-mill" stroke="#884526" stroke-width="3">
        <ellipse cx="155" cy="172" rx="62" ry="12" stroke="none" fill="#3a812c66"/>
        <path d="M101 167L116 99H184L201 167Q148 182 101 167Z" fill="#fff5cb"/>
        <path d="M188 110L201 167L182 172L170 110Z" fill="#efb564" stroke="none"/>
        <path d="M103 154Q150 166 197 154L201 167Q147 183 101 167Z" fill="#ed6b4e"/>
        <path d="M136 173V151A14 14 0 0 1 164 151V174Z" fill="#af622e"/>
        <path d="M144 164V151Q144 144 150 144" stroke="#d9934e" fill="none" stroke-width="4"/>
        <circle cx="156" cy="157" r="2.7" fill="#ffe88a" stroke="none"/>
        <path d="M110 147L117 120H130L128 147ZM174 146L170 120H183L190 146Z" fill="#6ad8ed"/>
        <path d="M96 111Q112 75 150 54Q192 78 205 111Q150 121 96 111Z" fill="url(#nut-rose)"/>
        <path d="M104 99Q150 106 197 99" stroke="#ffc553" fill="none"/>
        <g class="town-sails">${[0,90,180,270].map(a=>`<g transform="rotate(${a+32} 150 108)">
          <path d="M150 108V43" stroke-width="6"/>
          <path d="M150 44H169L164 84L150 93Z" fill="#fffeea"/><path d="M152 55H167M152 68H166M152 80H165" stroke="#e5ac59" stroke-width="2.5"/></g>`).join('')}</g>
        <circle cx="150" cy="108" r="11" fill="url(#nut-honey)"/></g>
      </g>
      ${tree(54,168,.64)}${tree(212,164,1.02)}${tree(247,173,.50)}
      ${flower(77,170,.49,'#fff')}${flower(64,169,.32,'#ff8998')}${flower(97,180,.54,'#ff97ab')}
      ${flower(214,175,.51,'#fff')}${flower(231,172,.38,'#ff919d')}
      <g stroke="#a75d39" stroke-width="1.7">
        <path d="M164 199H190L207 219V224H173V219Z" fill="#bf7548"/>
        <path d="M164 199H190L207 219H173Z" fill="#ffc576"/>
        <path d="M166 204H194M168 209H198M171 214H202" fill="none"/>
        ${[[164,200],[190,200],[173,221],[207,221]].map(([x,y])=>`<g transform="translate(${x} ${y})">
          <rect x="-2" y="-7" width="4" height="11" rx="2" fill="#c78248"/><ellipse cy="-6" rx="2.8" ry="2" fill="#ffdf98"/></g>`).join('')}
      </g>
      ${sparkle(22,190,.78)}${sparkle(266,119,.68)}${sparkle(91,216,.51)}`, '0 0 300 300','town-island');
  }

  function townCard() {
    return svg(`<ellipse cx="121" cy="191" rx="124" ry="43" fill="#ceec64"/>
      <g transform="translate(98 43) scale(1.54)">${townShop('blue',2)}</g>
      <g transform="translate(-7 23) rotate(-7 77 108) scale(1.85)">${townKid('red',true)}</g>
      <use href="#tc-acorn" transform="translate(112 109) rotate(17 48 41)"/>
      ${sparkle(209,98,1.38)}${sparkle(16,130,1.13)}`, '0 0 240 220','tile-art');
  }

  function townFinale(mood,winner) {
    if (mood!=='win') {
      return svg(`<g class="celebrant"><g transform="translate(1 -12) scale(2.38)">${townKid('red',mood==='draw')}</g>
        ${mood==='hug'?heart():star(120,195,2.5)}
        <g class="left-arm">${paw(68,185,'#f7b465',-32)}</g>
        <g class="right-arm">${paw(172,185,'#f7b465',32)}</g></g>
        ${sparkle(20,135,1.45)}${sparkle(215,39,1.42)}`, '-18 -20 276 280','finale');
    }
    const [a,b,c,d] = winBeats.town;
    return svg(`<g data-mayor="${winner}">
      ${cloud(-30,28,1.57)}${cloud(225,21,1.4)}
      <ellipse cx="168" cy="249" rx="260" ry="115" fill="#a7dc57"/>
      ${[-2,230].map((x,i)=>`<g transform="translate(${x} ${i?86:70}) scale(1.1)">
        <g class="new-store" style="--pop:${i?b:a}s">${townShop(winner,2)}</g></g>`).join('')}
      <ellipse cx="166" cy="208" rx="97" ry="15" fill="#779629"/>
      <g transform="translate(70 24) scale(1.95)"><g class="new-store" style="--pop:${c}s">${townKid(winner,true)}</g></g>
      <g transform="translate(125 130) scale(.86)"><g class="nut-prize" style="--pop:${d}s">
        <use href="#tc-acorn"/>${star(50,70,.76,'#ffffa1')}${sparkle(85,36,1.54)}</g></g>
      ${[23,63,94,235,267,314].map((x,i)=>`<g transform="translate(${x} -25) rotate(${i*21-50}) scale(.32)">
        <use class="nut-rain" href="#tc-acorn" style="--delay:${d+i*.17}s"/></g>`).join('')}
      ${sparkle(62,64,1.4)}${sparkle(257,55,1.6)}</g>`, '0 0 336 242','finale');
  }

  function avatar(game) {
    if (game==='town') return svg(townKid('red'),'0 0 100 100','avatar');
    if (game==='crab' || game==='mushroom') return svg(wildKid(game,'red'),'0 0 100 100','avatar');
    if (game === 'ice') return svg(penguin('orange'),'0 -2 100 112','avatar');
    if (game === 'halma') return svg(frog('g'),'0 0 100 100','avatar');
    if (game === 'reversi') return svg(skyPair(), '0 0 250 211', 'avatar');
    if (game === 'jungle') return animal(6, 'avatar');
    return svg(face(game, ''), '6 0 228 198', 'avatar');
  }

  function picture(game) {
    if (game==='town') return townCard();
    if (game==='crab' || game==='mushroom') return wildCard(game);
    if (game==='ice') return iceCard();
    if (game === 'halma') return svg(frogCard(),'0 0 260 207','tile-art');
    if (game === 'reversi') return svg(skyPair(), '0 0 250 211', 'tile-art');
    if (game === 'jungle') {
      return `<span class="tile-art jungle-family">${animal(8)}${animal(6)}${animal(1)}</span>`;
    }
    let prop;
    if (game === 'gomoku') prop = table();
    if (game === 'xiangqi') prop = pieces();
    if (game === 'flight') prop = aircraft();
    return svg(`${sparkle(15,76,1.2)}${sparkle(217,35,1.1)}${sparkle(231,140,.7)}
      <g class="illustration">${buddy(game)}${prop}</g>`, '-7 -3 254 231', 'tile-art');
  }

  function heart() {
    return `<g class="heart">
      <path d="M120 233C106 222 57 204 71 173Q87 149 120 171Q153 149 169 173C183 204 134 222 120 233Z"
        stroke="#953f49" stroke-width="4" fill="#ff6982"/>
      <path d="M75 188Q93 211 120 217Q148 211 166 188Q165 201 120 229Q78 205 75 188Z" fill="#ee476a"/>
      <path d="M82 182Q85 171 96 172M105 175H106" stroke="#ffd4da" stroke-width="6" fill="none"/>
      ${sparkle(148,187,.72,'#ffe6b9')}</g>`;
  }

  // 秒数对应棋子落下、鼓槌击中、飞机冲线和动物落地的时刻，画面与声音共用。
  const winBeats = {
    gomoku: [.24, .4, .56, .72, .88],
    xiangqi: [.31, .59, 1.04],
    flight: [.12, 1.03],
    jungle: [.35, .54, .82, 1.19],
    reversi: [.13, .65, .98, 1.33],
    halma: [.29, .51, .8, 1.16],
    ice: [.1, .72, .92, 1.22],
    crab: [.1, .54, .89, 1.18],
    mushroom: [.13, .32, .54, 1.16],
    town: [.12,.35,.67,1.14],
  };

  function fiveStars(winner) {
    const stars = winBeats.gomoku.map((at, i) => {
      const x = 52 + i*64;
      const y = [73, 40, 27, 40, 73][i];
      return `<g transform="translate(${x} ${y})"><g class="lit-star" style="--at:${at}s">
        ${star(0,0,i === 2 ? 1.32 : 1.03)}${sparkle(-16,-10,.65)}</g></g>`;
    }).join('');
    const stones = winBeats.gomoku.map((at, i) =>
      `<g transform="translate(${64 + i*58} 211)"><ellipse cy="13" rx="24" ry="10" fill="#ad6330" opacity=".56"/>
        <g class="prize-stone" style="--at:${at}s">
          <circle r="22" fill="var(--stone)" stroke="var(--edge)" stroke-width="2.5"/>
          <path d="M-16-9Q-11-17-3-17" stroke="#fff" opacity=".64" fill="none" stroke-width="4"/>
          <path d="M-12 0q3-6 6 0m12 0q3-6 6 0M-4 5q4 6 8 0" fill="none" stroke="var(--face)" stroke-width="2.6"/>
          <path d="M-14 5h3m22 0h3" stroke="#ff899c" stroke-width="3.4"/>
        </g></g>`).join('');
    return svg(`<g data-stones="${winner}">
      <path class="constellation" pathLength="1" d="M52 73L116 40L180 27L244 40L308 73"
        stroke="#fff096" stroke-width="3.5" fill="none"/>
      ${sparkle(23,121,1.1)}${sparkle(340,151,.85)}${sparkle(290,23,.64)}${sparkle(61,26,.7)}
      <g transform="translate(81 44) scale(.825)"><g class="kitten">${buddy('gomoku','win')}</g></g>
      <g stroke="${ink}" stroke-width="4">
        <rect x="21" y="198" width="318" height="45" rx="14" fill="#b76637"/>
        <path d="M25 207L38 184Q40 179 50 179H310Q320 179 322 184L335 207Q347 230 325 230H35Q13 230 25 207Z" fill="#ffcf70"/>
        <path d="M44 193H316M32 212H328M69 181L62 228M124 181L120 228M180 181V228M236 181L240 228M291 181L298 228"
          fill="none" stroke="#c98a48" stroke-width="1.7"/>
        <path class="five-line" pathLength="1" d="M64 211H296" stroke="#fff6ae" stroke-width="8"/>
      </g>
      ${paw(112,177,'#fff3de',-10)}${paw(248,177,'#fff3de',10)}
      ${stones}${stars}</g>`, '0 0 360 260', 'finale night-finale');
  }

  function drumParade(winner) {
    const beats = winBeats.xiangqi;
    const sides = [0, 1].map(i => `<g transform="${i ? 'translate(360 0) scale(-1 1)' : ''}">
      <g transform="translate(45 0)"><g class="lantern" style="animation-delay:${-.7*i}s">
        <path d="M0 0V99M-5 87V102M5 87V102" stroke="#ffce41" stroke-width="4"/>
        <ellipse cy="49" rx="29" ry="33" fill="#ef4432" stroke="#ae3325" stroke-width="3"/>
        <ellipse cy="49" rx="15" ry="33" fill="#ff7250" stroke="#ffcd5a" stroke-width="2"/>
        <path d="M-13 17H13M-13 81H13" stroke="#984226" stroke-width="9"/>
        <path d="M-13 16H13M-13 80H13" stroke="#ffda63" stroke-width="5"/>
        ${star(0,48,.69)}
      </g></g>
      ${cloud(-32,202,1.32,'#ffedb7')}
      <g transform="translate(64 164)">
        <g class="drumstick" style="--first:${beats[i]}s;--last:${beats[2]}s">
          <path d="M-11 5L63-25" stroke="#76391a" stroke-width="11"/>
          <path d="M-11 3L63-27" stroke="#ffc864" stroke-width="5"/>
          <circle cx="63" cy="-25" r="12" fill="#f64535" stroke="#8f3024" stroke-width="3"/>
          <path d="M56-28Q57-32 62-32" stroke="#ffb895" stroke-width="3" fill="none"/>
        </g>${paw(0,0,'#45404a',-18)}
      </g>
    </g>`).join('');
    const drum = `<g class="parade-drum" stroke="#803021" stroke-width="4">
      <path d="M96 175Q82 202 98 229Q180 258 262 229Q278 202 264 175Z" fill="#d93427"/>
      <path d="M96 219Q180 247 264 219" fill="none" stroke="#ffb42f" stroke-width="6"/>
      <ellipse cx="180" cy="173" rx="85" ry="17" fill="#ffe1a0"/>
      <ellipse cx="180" cy="172" rx="75" ry="12" fill="#fff1c6" stroke="#ea9634" stroke-width="2"/>
      ${[109,126,144,216,234,251].map(x => `<circle cx="${x}" cy="${202 - Math.abs(x-180)*.11}" r="4" fill="#ffe272" stroke-width="1.5"/>`).join('')}
      <circle cx="180" cy="211" r="30" fill="#ffbd3c"/>
      <circle cx="180" cy="211" r="25" fill="#fff0aa" stroke="#e2951c" stroke-width="2"/>
      <text x="180" y="224" font-size="36" font-weight="1000" text-anchor="middle" stroke="none"
        fill="${winner === 'b' ? '#34304d' : '#b52a19'}">${figures[winner+'k'][0]}</text></g>`;
    const strikes = beats.map((at, i) => `<g transform="translate(${[143,217,180][i]} 164)">
      <g class="drum-hit" style="--at:${at}s">${sparkle(-20,-8,1.35,'#fffacd')}${star(0,-17,.66)}${sparkle(22,-12,1.3)}</g></g>`).join('');
    return svg(`<g transform="translate(73 2) scale(.89)"><g class="drummer">${buddy('xiangqi','win')}</g></g>
      ${drum}${sides}${strikes}`, '0 0 360 260', 'finale drum-finale');
  }

  function skyRace(winner) {
    const [takeoff, finish] = winBeats.flight;
    const rainbow = ['#ff7866','#ffb542','#ffeb6b','#77e39c','#68baff','#bf94ff'].map((color, i) =>
      `<path class="sky-arc" pathLength="1" stroke="${color}" stroke-width="10" fill="none"
        d="M${-16+i*9} 191a${196-i*9} ${176-i*9} 0 0 1 ${392-i*18} 0"/>`).join('');
    const flags = [0,1].map(i => `<g transform="${i ? 'translate(360 0) scale(-1 1)' : ''}">
      <g class="race-flag" style="--at:${finish}s">
        <path d="M51 245L30 157" stroke="#835138" stroke-width="6"/>
        <path d="M51 245L30 157" stroke="#ffe4a1" stroke-width="3"/>
        <circle cx="30" cy="157" r="5" fill="#ffc53e" stroke="#a25b20" stroke-width="2"/>
        <g transform="translate(31 162) rotate(-14)">
          <rect width="48" height="32" rx="2" fill="#fff"/>
          <path fill="#374765" d="M0 0h16v16H0zM16 16h16v16H16zM32 0h16v16H32z"/>
        </g>
      </g></g>`).join('');
    return svg(`<g data-team="${winner}" style="--launch:${takeoff}s;--finish:${finish}s">
      ${rainbow}<g class="cloud-bank">${cloud(-58,76,1.55)}${cloud(272,55,1.47)}${cloud(200,136,1.86,'#eefaff')}</g>
      <g transform="translate(62 9) scale(.985)"><g class="sky-pilot"><g class="glide">
        ${buddy('flight','win')}${aircraft('var(--wing)')}
      </g></g></g>
      <g class="passing-cloud">${cloud(-62,195,2.1)}${cloud(257,191,2.3)}</g>
      ${flags}${sparkle(45,107,1.5)}${sparkle(297,86,1.2)}
      </g>`, '0 0 360 260', 'finale sky-finale');
  }

  function forestParty(rank) {
    const beats = winBeats.jungle;
    const podium = svg(`<path d="M8 19V46Q95 78 182 46V19Z" fill="#bd7133" stroke="#844926" stroke-width="4"/>
      <path d="M23 25V48M52 33V50M121 44V57M144 33V47M166 27V47" stroke="#8a4824" stroke-width="5"/>
      <ellipse cx="95" cy="19" rx="88" ry="18" fill="#ffda87" stroke="#975022" stroke-width="4"/>
      <ellipse cx="95" cy="18" rx="65" ry="11" fill="none" stroke="#e19b43" stroke-width="3"/>
      ${star(95,46,.86)}`, '0 0 190 66', 'stump');
    const wreath = svg(`<path d="M0 0Q180 103 360 0" fill="none" stroke="#735433" stroke-width="3"/>
      ${['#ff7061','#ffdd52','#38c5b7','#ff9478','#ffdf44','#53d3bc','#ff7264'].map((color,i) => {
        const x = 36 + i*48;
        const y = 51 - .00159*(x-180)**2;
        return `<path d="M-17 0H17L0 26Z" transform="translate(${x} ${y}) rotate(${24-8*i})" fill="${color}" stroke="#ffffe5" stroke-width="2"/>`;
      }).join('')}`, '0 0 360 81', 'garland');
    const friends = [rank === 8 ? 3 : 8, rank === 1 ? 7 : 1];
    const guests = friends.map((id,i) => `<div class="guest ${i ? 'east' : 'west'}" style="--at:${beats[i]}s">
        ${animal(id,'guest-toy')}</div>`).join('');
    const crown = svg(`<path fill="#ffcb24" stroke="#a35119" stroke-width="4" d="M-24 6L-33-27L-11-17L0-37L11-17L33-27L24 6Z"/>
      <path d="M-23 1H23" stroke="#fff8ab" stroke-width="6"/>
      ${[-33,0,33].map(x => `<circle cx="${x}" cy="${x ? -27 : -37}" r="5" fill="#ffeb60" stroke="#a35119" stroke-width="2.5"/>`).join('')}
      <path d="M0-21L6-12L0-6L-6-12Z" fill="#ff6552"/>`, '-40 -43 80 55', 'crown');
    return `<div class="forest-party" aria-hidden="true" style="--arrival:${beats[2]}s;--crown:${beats[3]}s">
      ${wreath}${podium}${guests}<div class="forest-leader">${animal(rank,'champion')}${crown}</div>
      ${svg(`${flower(22,219,1.15,'#ffe575')}${flower(48,231,.78,'#fff')}${flower(309,232,1.05,'#ff8f98')}
        ${flower(338,211,.85,'#fff')}${sparkle(80,91,1.54)}${sparkle(286,103,1.4)}`, '0 0 360 260', 'field-flowers')}
    </div>`;
  }

  function skyParty(mood, winner) {
    if (mood !== 'win') {
      return svg(`<g class="celebrant">
        <use href="#sky-sun" transform="translate(21 8) scale(1.98)"/>
        ${mood === 'hug' ? heart() : star(120,197,2.5)}
        <g class="left-arm">${paw(67,190,'#ffcb48',-28)}</g>
        <g class="right-arm">${paw(173,190,'#ffcb48',28)}</g>
        </g>${sparkle(17,105,1.4)}${sparkle(218,84,1.3)}`, '-14 -18 268 267', 'finale');
    }
    const sun = winner === 'sun';
    const glasses = `<path d="M14 43H44Q47 58 32 58T18 46M86 43H56Q53 58 68 58T82 46M44 46Q50 43 56 46"
        fill="#382f60" stroke="#352345" stroke-width="3.6"/>
      <path d="M24 51l5-5m1 7 7-7m26 5 5-5m1 7 7-7" stroke="#aeeaff" stroke-width="3"/>`;
    const tiara = `<path fill="url(#aurora-gold)" stroke="#d66c21" stroke-width="2" d="M32 15 20-8 42-2 50-18 60-2 80-8 68 15Z"/>
      ${star(50,-2,.62,'#ffa5ca')}<circle cx="20" cy="-8" r="4" fill="#ffcf55"/><circle cx="80" cy="-8" r="4" fill="#ffcf55"/>`;
    const [rise, dress, left, right] = winBeats.reversi;
    return svg(`<g class="sky-party" data-sky="${winner}" style="--rise:${rise}s;--dress:${dress}s">
      <g class="party-arc" transform="translate(0 23)">${rainbow()}</g>
      ${cloud(-90,130,2.6,'#fef3ff')}${cloud(170,142,2.4,'#ffebf9')}
      <ellipse cx="160" cy="211" rx="88" ry="11" fill="#564498" opacity=".14"/>
      <g class="orbit-rise"><g class="orbit-dance">
        <g class="sun-hand">${paw(73,145,'#fff8eb',-26)}</g>
        <g class="moon-hand">${paw(247,145,'#fff8eb',26)}</g>
        <g transform="translate(81 49) scale(1.58)">
          <use href="#sky-${winner}"/>
          <g class="sky-accessory">${sun ? glasses : tiara}</g>
        </g></g></g>
      <g class="part-left">${cloud(-34,172,1.83,'url(#cotton)')}</g>
      <g class="part-right">${cloud(201,165,2,'url(#cotton)')}</g>
      <g class="party-star" style="--at:${left}s">${star(40,87,1.12)}</g>
      <g class="party-star" style="--at:${right}s">${star(275,92,1.27)}</g>
      ${sparkle(97,40,1.34)}${sparkle(221,23,1.16)}${sparkle(294,152,1.26)}${sparkle(29,131,1.1)}
    </g>`, '0 0 320 242', 'finale');
  }

  function finale(game, mood, winner, rank = 6) {
    if (game==='town') return townFinale(mood,winner);
    if (game==='crab' || game==='mushroom') return wildEnd(game,mood,winner);
    if (game === 'ice') return iceParty(mood,winner ?? 'orange');
    if (game === 'halma') return frogFestival(mood,winner ?? 'g');
    if (game === 'reversi') return skyParty(mood, winner ?? 'sun');
    if (mood === 'win') {
      if (game === 'gomoku') return fiveStars(winner ?? 'b');
      if (game === 'xiangqi') return drumParade(winner ?? 'r');
      if (game === 'flight') return skyRace(winner ?? 2);
      return forestParty(Number(rank));
    }
    const color = buddyColors[game];
    const gift = mood === 'hug' ? heart() : star(120,197,2.4);
    return svg(`<ellipse class="shadow" cx="120" cy="230" rx="104" ry="10" fill="#7c4332" opacity=".13"/>
      <g class="celebrant">
        ${buddy(game,mood)}
        ${gift}
        <g class="left-arm">${paw(72,190,color,-28)}</g>
        <g class="right-arm">${paw(168,190,color,28)}</g>
      </g>
      ${sparkle(17,105,1.4)}${sparkle(233,165,.95)}${sparkle(39,28,.91)}${sparkle(191,15,1.4)}`,
    '-18 -32 276 282', 'finale');
  }

  function logo() {
    const letters = [...'棋盘探险队'].map((letter, i) => {
      const angle = [-9, -4, 2, 5, 10][i];
      const y = [130, 116, 110, 115, 129][i];
      return `<text x="0" y="0" transform="translate(${114 + i * 100} ${y}) rotate(${angle})">${letter}</text>`;
    }).join('');
    return svg(`<defs>
      <linearGradient id="mango" x2="0" y2="1"><stop stop-color="#ffed6e"/><stop offset=".56" stop-color="#ffce32"/><stop offset="1" stop-color="#ff9330"/></linearGradient>
      <linearGradient id="mint" x2="0" y2="1"><stop stop-color="#acfa88"/><stop offset=".52" stop-color="#56e5a0"/><stop offset="1" stop-color="#18ba99"/></linearGradient>
      <g id="letters" font-size="99" text-anchor="middle" font-weight="900">${letters}</g>
      </defs>
      <g transform="translate(314 144)">
        <path fill="#ef8739" stroke="#86452e" stroke-width="4" d="M-169 5L-220 18L-204 33L-211 56L-151 44L-153 30H153L151 44L211 56L204 33L220 18L169 5Z"/>
        <path fill="#ff9952" stroke="#86452e" stroke-width="5" d="M-174 0Q0-29 174 0L169 45Q0 18-169 45Z"/>
        <path fill="none" d="M-163 37Q0 12 163 37" stroke="#ffdc93" stroke-dasharray="5 7" stroke-width="2.5"/>
        <path id="club-arc" fill="none" d="M-171 30Q0 3 171 30"/>
        <text fill="#fffbe4" text-anchor="middle" font-family="Arial,sans-serif" font-weight="1000" font-size="23" letter-spacing="3">
          <textPath href="#club-arc" startOffset="50%" stroke="#fffbe4" stroke-width=".7">BOARD QUEST CLUB</textPath></text>
      </g>
      <use href="#letters" transform="translate(0 7)" stroke="#764428" stroke-width="23"/>
      <use href="#letters" stroke="#fffcdf" stroke-width="22"/>
      <use href="#letters" transform="translate(0 3)" stroke="#663922" stroke-width="13"/>
      <use href="#letters" stroke="#663922" stroke-width="11"/>
      <g class="letter-fill" font-size="99" text-anchor="middle" font-weight="900" stroke-width=".8">${letters}</g>
      ${sprout(321,24,.85)}
      <g transform="rotate(-19 43 51)">${star(41,50,1.14)}</g>
      <g transform="rotate(14 582 49)">${star(582,49,1.1)}</g>
      ${sparkle(8,98,1.2,'#fffdf5')}${sparkle(612,96,1.2,'#fffdf5')}`,
    '-6 -7 638 219', 'club-logo');
  }

  function flower(x,y,scale,color) {
    return `<g transform="translate(${x} ${y}) scale(${scale})">
      <path d="M0 5Q5 24 0 36Q-16 35-21 17Q-9 17 0 26Q8 17 19 15Q16 31 0 36" fill="#58a34d"/>
      ${[0,72,144,216,288].map(angle => `<ellipse cy="-9" rx="7.6" ry="10" transform="rotate(${angle})" fill="${color}"/>`).join('')}
      <circle r="7" fill="#ffa833"/><circle cy="-1" r="5" fill="#ffdb40"/></g>`;
  }

  function meadow() {
    const row = (start, end, gap, y, scale) => {
      let trees = '';
      for (let x = start; x < end; x += gap) {
        trees += `<g transform="translate(${x} ${y + 16 * Math.sin(x)}) scale(${scale * (1 + .23 * Math.sin(x * 8))})">
          <rect x="-6" y="-42" width="12" height="44" rx="5" fill="#b98756"/>
          <path fill="#47ac7c" d="M0-36Q-55-28-29-65Q-44-64-21-97Q-31-95-9-133Q0-152 9-133Q31-95 21-97Q44-64 29-65Q55-28 0-36"/>
          <path d="M0-36Q-55-28-29-65Q-44-64-21-97Q-31-95-9-133Q0-152 0-132" fill="#65c585"/>
        </g>`;
      }
      return trees;
    };
    const foreground = Array.from({length:48}, (_,i) => {
      const x = i * 31;
      if (x > 600 && x < 900) return '';
      return `<g transform="translate(${x} ${380 + 27 * Math.sin(i * 2.5)})">
        <path d="M-10 0l-6-13 12 7 7-14 5 15 14-6-9 11" fill="#83c54d"/>
        <ellipse cx="7" cy="18" rx="4" ry="3" fill="#fff7b1"/></g>`;
    }).join('');
    const shrubs = `<path d="M0 182Q65 136 79 230Q151 180 144 264Q226 247 217 317Q267 284 302 365L0 415" fill="#56b979"/>
      <path d="M0 266Q90 237 95 317Q180 266 211 353Q288 307 327 446L0 475" fill="#74ce6c"/>
      <path d="M0 331Q28 308 71 361Q139 320 165 388Q234 354 238 460H0" fill="#3faf78"/>
      ${flower(37,296,1.04,'#fff')}${flower(123,312,.76,'#ffed91')}${flower(83,375,1.3,'#fff5f8')}
      ${flower(215,385,.8,'#fff')}${flower(155,412,.87,'#ffbfa1')}`;
    return `<svg class="meadow" viewBox="0 0 1440 440" preserveAspectRatio="none" aria-hidden="true">
      <path fill="#9edcca" d="M0 84Q132 16 268 95T550 114Q760 55 949 101Q1116 141 1212 63Q1345-10 1440 72V440H0Z"/>
      <path fill="#87d4ae" d="M0 100Q198 35 399 150T909 162Q1298 57 1440 122V440H0Z"/>
      ${row(16,1440,47,218,.57)}
      <path fill="#a9dc67" d="M0 204Q312 108 671 211T1440 145V440H0Z"/>
      ${row(13,267,70,240,1.24)}${row(1180,1440,69,235,1.3)}
      <path fill="#d1ee84" d="M0 287Q218 218 590 247T1440 253V440H0Z"/>
      <path fill="#b6e66e" d="M0 318Q261 255 721 301T1440 245V440H0Z"/>
      <path fill="#f9e394" d="M659 250C354 305 1106 302 809 368Q680 390 585 440H944C1293 296 481 315 727 250Z"/>
      <path fill="#eebe6c" d="M766 428l35-6 24 8-42 4M873 388l32-7 13 4-17 6M972 347l-23-6-18 2 29 5"/>
      ${foreground}${shrubs}<g transform="translate(1440 14) scale(-1 1)">${shrubs}</g>
      ${flower(355,392,.85,'white')}${flower(390,404,.55,'#fff')}${flower(1070,412,.7,'#fff')}${flower(1230,334,.95,'#fff5a0')}
    </svg>`;
  }

  function landscape() {
    const leaves = svg(`<path d="M0 0H257Q226 42 173 31Q158 76 100 65Q85 114 42 104Q48 137 0 156Z" fill="#60be75"/>
      <path d="M0 0H235Q210 21 151 15Q120 54 81 45Q60 90 23 77L0 103Z" fill="#8fd968"/>
      <path d="M0 0H135Q122 23 57 25Q42 57 0 63" fill="#b4e577"/>
      <g fill="#c3ee81"><ellipse cx="94" cy="34" rx="12" ry="5"/><circle cx="119" cy="30" r="4"/><circle cx="17" cy="75" r="5"/></g>
      ${flower(39,29,.86,'#fff9dc')}`, '0 0 260 160', 'leaves');
    const sky = svg(`<g fill="#fffdf7">
      ${cloud(-25,48,2.4)}${cloud(79,23,1.1)}${cloud(355,1,1.7)}${cloud(441,63,2.2)}
      ${cloud(2,170,1.6)}${cloud(540,167,1.3)}</g>
      <g fill="none" stroke="#669eb4" stroke-width="3.5"><path d="M207 84q6-3 10 4q3-8 10-6M236 67q4-2 8 3q3-6 8-4"/></g>`,
    '0 0 600 230', 'sky');
    return leaves + sky + meadow() + leaves;
  }

  return {
    figures, svg, icon, sparkle, star, sprout, cloud, flower, avatar, picture, finale, logo, landscape,
    planeToken, badgePosition, stoneFace, animals, animal, pond, captureSparks, winBeats,
    skyKit, skyFace, skyWorld, flipPath, flipTiming,
    frogKit, frog, lilyPond, pondCorner,
    iceKit, penguin, iceWorld, wildKit, wildKid, wildWorld,
    townKit, townKid, townShop, townIsland,
  };
})();

if (typeof module !== 'undefined') module.exports = Art;
