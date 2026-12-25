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

  function aircraft() {
    return `<g stroke="${ink}" stroke-width="4">
      <path d="M88 177Q-2 153 5 176Q16 198 82 198M152 177Q242 153 235 176Q224 198 158 198" fill="#f4604b"/>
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

  function avatar(game) {
    if (game === 'jungle') return animal(6, 'avatar');
    return svg(face(game, ''), '6 0 228 198', 'avatar');
  }

  function picture(game) {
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

  function trophy() {
    return `<g class="trophy" stroke="#8f5022" stroke-width="4">
      <path fill="#ffbe1e" d="M85 163H65Q58 194 98 196M155 163H175Q182 194 142 196M113 194L108 222H132L127 194"/>
      <path fill="#ffdb44" d="M80 156H160Q159 207 120 207T80 156Z"/>
      <path fill="#ffa322" stroke="none" d="M141 159H158Q155 207 113 204Q141 194 141 159"/>
      <path d="M90 165L93 178" stroke="#fff9b7" stroke-width="6"/>
      <rect x="77" y="151" width="86" height="11" rx="5" fill="#ffe877"/>
      <rect x="93" y="217" width="54" height="13" rx="5" fill="#b96d37"/>
      <path d="M111 223H129" stroke="#ffe267" stroke-width="6"/>
      ${star(120,182,.71,'#fff8ba')}
      <g stroke="none">${sparkle(87,154,.94)}${sparkle(147,196,.72)}</g></g>`;
  }

  function finale(game, mood) {
    const color = buddyColors[game];
    const gift = mood === 'win' ? trophy() : mood === 'hug' ? heart() : star(120,197,2.4);
    const crown = `<g transform="translate(90 47) rotate(-16)"><g class="crown" stroke="#8e4b22" stroke-width="3.5">
      <path fill="#ffcb24" d="M-24 6L-33-27L-11-17L0-37L11-17L33-27L24 6Z"/>
      <path d="M-23 1H23" stroke="#ffef7d" stroke-width="6"/>
      ${[-33,0,33].map(x => `<circle cx="${x}" cy="${x ? -27 : -37}" r="5" fill="#ffeb60"/>`).join('')}
      <path d="M0-21L6-12L0-6L-6-12Z" fill="#ff7363" stroke-width="2"/></g></g>`;
    return svg(`<ellipse class="shadow" cx="120" cy="230" rx="104" ry="10" fill="#7c4332" opacity=".13"/>
      <g class="celebrant">
        ${buddy(game,mood)}${mood === 'win' ? crown : ''}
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
    planeToken, badgePosition, stoneFace, animals, animal, pond, captureSparks,
  };
})();

if (typeof module !== 'undefined') module.exports = Art;
