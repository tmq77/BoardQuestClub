const Games = (() => {
  const human = { gomoku: 'b', xiangqi: 'r', flight: 2, jungle: 'r', reversi: 'sun', halma: 'g', ice: 'orange', crab:'red', mushroom:'red', town:'red' };

  function resultFor(game, mode, winner) {
    if (winner === null || winner === 'draw') return winner;
    return mode === 'local' || winner === human[game] ? 'win' : 'hug';
  }

  function startGomoku() {
    return { board: Array(225).fill(null), last: null, turn: human.gomoku, winner: null, line: [] };
  }

  // Stop at the edge of the board, including on diagonals.
  function lineAt(board, at, side, dy, dx) {
    const row = Math.floor(at / 15);
    const col = at % 15;
    const line = [at];
    let open = 0;
    for (const direction of [-1, 1]) {
      let y = row + dy * direction;
      let x = col + dx * direction;
      while (x >= 0 && x < 15 && y >= 0 && y < 15) {
        const next = y * 15 + x;
        if (board[next] !== side) {
          if (!board[next]) open++;
          break;
        }
        if (direction === 1) line.push(next);
        else line.unshift(next);
        y += dy * direction;
        x += dx * direction;
      }
    }
    return { line, open };
  }

  const directions = [[0, 1], [1, 0], [1, 1], [1, -1]];

  function playGomoku(state, at) {
    const { board, turn } = state;
    if (state.winner || !Number.isInteger(at) || board[at] !== null) return false;
    board[at] = turn;
    state.last = at;
    for (const [dy, dx] of directions) {
      const { line } = lineAt(board, at, turn, dy, dx);
      if (line.length >= 5) {
        state.line = line;
        state.winner = turn;
        return true;
      }
    }
    if (board.every(Boolean)) state.winner = 'draw';
    state.turn = turn === 'b' ? 'w' : 'b';
    return true;
  }

  function beginnerFive({ board, turn }) {
    const foe = turn === 'b' ? 'w' : 'b';
    const weights = [0, 0, 2, 7, 24];
    let best = null;
    let highest = -Infinity;
    for (let at = 0; at < board.length; at++) {
      if (board[at]) continue;
      const distance = Math.abs(Math.floor(at / 15) - 7) + Math.abs(at % 15 - 7);
      let score = Math.random() * 30 - distance * 0.6;
      for (const [dy, dx] of directions) {
        for (const side of [turn, foe]) {
          const { line, open } = lineAt(board, at, side, dy, dx);
          if (line.length >= 5) {
            if (side === turn) return at;
          } else if (open) {
            score += weights[line.length] * open * (side === turn ? 1 : 0.3);
          }
        }
      }
      if (score > highest) {
        best = at;
        highest = score;
      }
    }
    return best;
  }

  // 每个五格窗口只统计一种颜色。两端都空的六格窗口还能识别跳三。
  const fiveWindows = [];
  for (const [dir,[dy,dx]] of directions.entries()) {
    for (let at=0; at<225; at++) {
      const fits = n => Math.floor(at/15)+n*dy<15 && at%15+n*dx>=0 && at%15+n*dx<15;
      if (!fits(4)) continue;
      const step = dy*15+dx;
      fiveWindows.push({ at, step, mask:1<<dir, end:fits(5) ? at+5*step : -1 });
    }
  }

  const fiveWin = 1000000, fiveFork = 100000, doubleThree = 6000;
  function fiveThreat({ points, win, ends, fours, threes }) {
    // 两个不同的成五点才是双杀，不能把能被同一颗子堵住的两个窗口重复计数。
    if (win) return fiveWin;
    if (ends.size>1) return fiveFork+points;
    if (fours && (threes & ~fours)) return 14000+points;
    if (threes & (threes-1)) return doubleThree+points;
    return (fours ? 900 : threes ? 250 : 0)+points;
  }

  function fiveMoves(board, turn) {
    const profile = () => ({ points:0, win:false, ends:new Set(), fours:0, threes:0 });
    const cells = [], gaps = [];
    for (const { at,step,mask,end } of fiveWindows) {
      let side = null, mixed = false;
      gaps.length = 0;
      for (let i=at; i<at+5*step; i+=step) {
        if (!board[i]) gaps.push(i);
        else if (side && board[i]!==side) { mixed = true; break; }
        else side = board[i];
      }
      if (mixed || !side) continue;
      for (const i of gaps) {
        const cell = cells[i] ??= { at:i, b:profile(), w:profile() };
        const p = cell[side];
        if (gaps.length===1) p.win = true;
        if (gaps.length===2) {
          p.ends.add(gaps[0]===i ? gaps[1] : gaps[0]);
          p.fours |= mask;
        }
        if (gaps.length===3 && gaps[0]===at && i!==at && board[end]===null) p.threes |= mask;
        p.points += gaps.length<=3 ? 12 : 2;
      }
    }
    const foe = turn==='b' ? 'w' : 'b';
    const moves = [];
    for (const cell of cells) {
      if (!cell) continue;
      const at = cell.at;
      const attack = fiveThreat(cell[turn]), block = fiveThreat(cell[foe]);
      const center = 14-Math.abs(Math.floor(at/15)-7)-Math.abs(at%15-7);
      // 成五、挡五、双杀、拦双杀按先后顺序处理，不能被同一个点的攻防总分盖过。
      const priority = attack===fiveWin ? 5 : block===fiveWin ? 4 :
        attack>=fiveFork ? 3 : block>=fiveFork ? 2 : Math.max(attack,block)>=doubleThree ? 1 : 0;
      moves.push({ at,attack,block,priority,score:attack+block*.9+center*.1 });
    }
    return moves.sort((a,b)=>b.priority-a.priority || b.score-a.score);
  }

  // 挑战会试走双方的攻防。遇到唯一的救命点，沿强制应手继续看下去。
  function fiveSearch(board, turn, depth, alpha, beta) {
    const moves = fiveMoves(board,turn);
    if (!moves.length) return { at:board.indexOf(null), score:0 };
    const first = moves[0];
    if (first.attack===fiveWin) return { at:first.at, score:fiveWin+depth };
    const forced = first.block===fiveWin;
    if (forced && moves[1]?.block===fiveWin) return { at:first.at, score:1-fiveWin-depth };
    if (!forced && first.attack>=fiveFork) return { at:first.at, score:fiveWin-2+depth };
    // 到达搜索边界后，连续冲四最多再跟四手。轮到谁，谁的威胁就更紧迫。
    if ((!forced && depth<=0) || depth<=-4) {
      const attack = Math.max(...moves.map(m=>m.attack));
      const danger = Math.max(...moves.map(m=>m.block));
      return { at:first.at, score:attack-danger*.48 };
    }
    const choices = first.priority ? moves.filter(m=>m.priority===first.priority) : moves.slice(0,depth>1 ? 8 : 5);
    let best = { at:null, score:-Infinity };
    for (const move of choices) {
      board[move.at] = turn;
      const reply = fiveSearch(board,turn==='b' ? 'w' : 'b',depth-1,-beta,-alpha);
      board[move.at] = null;
      const score = -reply.score;
      if (score>best.score) best = { at:move.at, score };
      alpha = Math.max(alpha,score);
      if (alpha>=beta) break;
    }
    return best;
  }

  function pickGomoku(state, level) {
    const { board,turn,winner } = state;
    if (winner || !board.includes(null)) return null;
    if (level==='easy') return beginnerFive(state);
    if (!board.some(Boolean)) return 112;
    if (level==='hard') return fiveSearch(board.slice(),turn,3,-Infinity,Infinity).at;
    return fiveMoves(board,turn)[0]?.at ?? board.indexOf(null);
  }
  const gomoku = { start: startGomoku, play: playGomoku, pick: pickGomoku };

  function positionKey(state) {
    return state.turn + ':' + state.board.map(piece => piece || '..').join('');
  }

  function startXiangqi() {
    const board = Array(90).fill(null);
    for (const [side, row, cannons, pawns] of [['r', 9, 7, 6], ['b', 0, 2, 3]]) {
      [...'rneakaenr'].forEach((type, col) => { board[row * 9 + col] = side + type; });
      for (const col of [1, 7]) board[cannons * 9 + col] = side + 'c';
      for (const col of [0, 2, 4, 6, 8]) board[pawns * 9 + col] = side + 'p';
    }
    const state = { board, turn: human.xiangqi, last: null, captured: null, winner: null, quiet: 0, log: [] };
    state.positions = [positionKey(state)];
    return state;
  }

  const opponent = side => side === 'r' ? 'b' : 'r';

  function canReach(board, from, to) {
    const [side, type] = board[from];
    if (from === to || board[to]?.[0] === side) return false;
    const row = Math.floor(from / 9);
    const col = from % 9;
    const y = Math.floor(to / 9);
    const x = to % 9;
    const dy = y - row;
    const dx = x - col;
    const height = Math.abs(dy);
    const width = Math.abs(dx);
    const palace = x >= 3 && x <= 5 && (side === 'r' ? y >= 7 : y <= 2);

    switch (type) {
      case 'n':
        return (height === 2 && width === 1 && !board[from + 9 * Math.sign(dy)]) ||
          (height === 1 && width === 2 && !board[from + Math.sign(dx)]);
      case 'e':
        return height === 2 && width === 2 && !board[(from + to) / 2] &&
          (side === 'r' ? y >= 5 : y <= 4);
      case 'a':
        return palace && width === 1 && height === 1;
      case 'p': {
        const crossed = side === 'r' ? row <= 4 : row >= 5;
        return (dx === 0 && dy === (side === 'r' ? -1 : 1)) ||
          (crossed && dy === 0 && width === 1);
      }
      case 'k':
        if (palace && width + height === 1) return true;
        if (dx !== 0 || board[to] !== opponent(side) + 'k') return false;
        break;
    }
    if (dx && dy) return false;
    const step = Math.sign(dy) * 9 + Math.sign(dx);
    let screens = 0;
    for (let i = from + step; i !== to; i += step) {
      if (board[i]) screens++;
    }
    return screens === (type === 'c' && board[to] ? 1 : 0);
  }

  function inCheck(board, side) {
    const king = board.indexOf(side + 'k');
    return king < 0 || board.some((piece, i) =>
      piece?.[0] === opponent(side) && canReach(board, i, king));
  }

  function afterMove(board, from, to) {
    const next = board.slice();
    next[to] = board[from];
    next[from] = null;
    return next;
  }

  function legalMoves({ board, turn }, only) {
    const moves = [];
    if (!board.includes(turn + 'k')) return moves;
    for (let from = 0; from < 90; from++) {
      if (only != null && from !== only) continue;
      if (board[from]?.[0] !== turn) continue;
      for (let to = 0; to < 90; to++) {
        if (!canReach(board, from, to)) continue;
        if (!inCheck(afterMove(board, from, to), turn)) moves.push([from, to]);
      }
    }
    return moves;
  }

  function repetitionResult(state) {
    const key = positionKey(state);
    const last = state.positions.lastIndexOf(key);
    const first = last > 0 ? state.positions.lastIndexOf(key, last - 1) : -1;
    state.positions.push(key);
    if (first < 0) return null;
    // 家庭规则：三次重复，若只有一方一直将军，长将方判负。
    const cycle = state.log.slice(first);
    const checking = ['r', 'b'].filter(side =>
      cycle.every(move => move.side !== side || move.check));
    return checking.length === 1 ? opponent(checking[0]) : 'draw';
  }

  function movePiece(state, from, to) {
    state.captured = state.board[to];
    state.quiet = state.captured ? 0 : state.quiet + 1;
    state.board = afterMove(state.board, from, to);
    state.last = [from, to];
    state.turn = opponent(state.turn);
  }

  function playXiangqi(state, from, to) {
    if (state.winner || !Number.isInteger(from)) return false;
    if (!legalMoves(state, from).some(move => move[1] === to)) return false;
    const side = state.turn;
    movePiece(state, from, to);
    state.log.push({ side, check: inCheck(state.board, state.turn) });
    state.winner = legalMoves(state).length ? repetitionResult(state) : side;
    if (!state.winner && state.quiet >= 120) state.winner = 'draw';
    return true;
  }

  const value = { r: 92, n: 43, e: 22, a: 21, k: 900, c: 46, p: 12 };

  // 车炮马往中路出动，过河的兵卒更值钱。只计算这一步引起的分值变化。
  function chessPosition([side,type], at) {
    const row = Math.floor(at/9);
    const advance = side==='b' ? row : 9-row;
    const center = 4-Math.abs(at%9-4);
    if (type==='p') return advance + (advance>=5 ? 6+center : 0);
    if (type==='k') return -advance;
    if ('nrc'.includes(type)) return Math.min(advance,4)*.6+center*.5;
    return 0;
  }

  function chessSearch(board, turn, depth, alpha, beta, only, history) {
    const moves = legalMoves({ board,turn },only);
    if (!moves.length) return { move:null, score:-10000-depth };
    const foe = opponent(turn);
    const captured = to => board[to] ? value[board[to][1]] : 0;
    moves.sort((a,b)=>captured(b[1])-captured(a[1]));
    let best = { move:null, score:-Infinity };
    for (const move of moves) {
      const [from,to] = move;
      const next = afterMove(board,from,to);
      const check = inCheck(next,foe);
      let score = captured(to)+chessPosition(board[from],to)-chessPosition(board[from],from);
      if (check) score += 2;
      if (history?.includes(positionKey({ board:next,turn:foe }))) score -= 12;
      if (depth>1) {
        // 以当前走子方计分，换边时连同这步的收益一起换算剪枝边界。
        const reply = chessSearch(next,foe,depth-1,score-beta,score-alpha);
        if (!reply.move) return { move, score:10000+depth };
        score -= reply.score;
      } else if (check && !legalMoves({ board:next,turn:foe }).length) {
        return { move, score:10000+depth };
      } else if (board[to] && next.some((piece,i)=>piece?.[0]===foe &&
        canReach(next,i,to) && !inCheck(afterMove(next,i,to),foe))) {
        // 最后一层的吃子也要算回吃，不能把拿车换兵看成白捡一兵。
        score -= value[board[from][1]];
      }
      if (score>best.score) best = { move,score };
      alpha = Math.max(alpha,score);
      if (alpha>=beta) break;
    }
    return best;
  }

  function pickXiangqi(state, level, only) {
    const { board, turn } = state;
    if (state.winner) return null;
    if (level!=='easy') {
      return chessSearch(board,turn,level==='hard' ? 3 : 2,-Infinity,Infinity,only,state.positions).move;
    }
    let best = null;
    let highest = -Infinity;
    for (const [from, to] of legalMoves(state, only)) {
      const next = afterMove(board, from, to);
      const target = board[to];
      const check = inCheck(next, opponent(turn));
      let score = Math.random() * 85;
      if (target) score += value[target[1]];
      if (check) score += 10;
      if (score > highest) {
        highest = score;
        best = [from, to];
      }
    }
    return best;
  }

  const xiangqi = {
    start: startXiangqi, play: playXiangqi, pick: pickXiangqi, moves: legalMoves, inCheck,
  };

  // 斗兽棋从上到下排 9 行。红方在下，第二个字符是棋子等级。
  const den = { r:59, b:3 };
  const trap = { 2:'b', 4:'b', 10:'b', 52:'r', 58:'r', 60:'r' };
  const water = at => at >= 21 && at < 42 && [1, 2, 4, 5].includes(at % 7);

  function startJungle() {
    const board = Array(63).fill(null);
    const blue = [14, 12, 8, 18, 16, 6, 0, 20]; // 鼠、猫、狗、狼、豹、虎、狮、象
    blue.forEach((at, i) => {
      board[at] = 'b' + (i + 1);
      board[62 - at] = 'r' + (i + 1);
    });
    const state = { board, turn: human.jungle, last: null, captured: null, winner: null, quiet: 0 };
    state.positions = [positionKey(state)];
    return state;
  }

  function jungleMoves({ board, turn, winner }, only) {
    const moves = [];
    if (winner) return moves;
    for (let from = 0; from < board.length; from++) {
      if (only != null && from !== only) continue;
      if (board[from]?.[0] !== turn) continue;
      const rank = Number(board[from][1]);
      for (const step of [-7, 7, -1, 1]) {
        if ((step === -1 && from % 7 === 0) || (step === 1 && from % 7 === 6)) continue;
        let to = from + step;
        if (to < 0 || to >= board.length || to === den[turn]) continue;
        if (water(to) && rank !== 1) {
          if (rank !== 6 && rank !== 7) continue;
          // 只跨过没有鼠的水格，第一只鼠就能拦住整次跳跃。
          while (water(to) && !board[to]) to += step;
          if (water(to)) continue;
        }
        const target = board[to];
        if (target) {
          if (target[0] === turn || water(from) !== water(to)) continue;
          const other = Number(target[1]);
          if (trap[to] !== turn) {
            if (rank === 8 && other === 1) continue;
            if (rank < other && !(rank === 1 && other === 8)) continue;
          }
        }
        moves.push([from, to]);
      }
    }
    return moves;
  }

  function playJungle(state, from, to) {
    if (!Number.isInteger(from) || !jungleMoves(state, from).some(move => move[1] === to)) return false;
    const side = state.turn;
    movePiece(state, from, to);
    const key = positionKey(state);
    state.positions.push(key);
    if (to === den[state.turn] || !jungleMoves(state).length) state.winner = side;
    else if (state.quiet >= 120 || state.positions.filter(p => p === key).length >= 3) state.winner = 'draw';
    return true;
  }

  // 越接近对方兽穴越有利。鼠能挡河、吃象，要比单看等级更珍贵。
  const jungleValue = [0, 33, 19, 22, 26, 32, 49, 55, 59];
  function jungleScore(board, turn) {
    let score = 0;
    for (let at = 0; at < board.length; at++) {
      const piece = board[at];
      if (!piece) continue;
      const side = piece[0];
      const row = Math.floor(at / 7);
      const distance = Math.abs(at % 7 - 3) + (side === 'r' ? row : 8 - row);
      const pressure = distance === 1 ? 32 : distance === 2 ? 10 : 0;
      const points = jungleValue[piece[1]] + (11 - distance) * 2 + pressure;
      score += side === turn ? points : -points;
    }
    return score;
  }

  function jungleReply(board, turn, depth, alpha, beta) {
    const moves = jungleMoves({ board, turn });
    if (!moves.length) return -1000;
    const foe = opponent(turn);
    if (moves.some(([,to])=>to===den[foe])) return 1000;
    if (!depth) return jungleScore(board,turn);
    if (depth>1) moves.sort((a,b)=>Number(!!board[b[1]])-Number(!!board[a[1]]));
    for (const [from, to] of moves) {
      const score = -jungleReply(afterMove(board, from, to), foe, depth - 1, -beta, -alpha);
      alpha = Math.max(alpha, score);
      if (alpha >= beta) break;
    }
    return alpha;
  }

  function pickJungle(state, level, only) {
    const { board, turn } = state;
    const foe = opponent(turn);
    const [depth,noise] = { easy:[0,13],normal:[2,1],hard:[3,0] }[level];
    let highest = -Infinity;
    let best = null;
    for (const [from, to] of jungleMoves(state, only)) {
      if (to === den[foe]) return [from, to];
      const next = afterMove(board, from, to);
      let score = depth ? -jungleReply(next,foe,depth,-Infinity,Infinity) :
        jungleMoves({ board:next, turn:foe }).length ? -jungleScore(next,foe) : 1000;
      if (score === 1000) return [from, to];
      if (state.positions.includes(positionKey({ board:next, turn:foe }))) score -= 15;
      score += Math.random() * noise;
      if (score > highest) {
        best = [from, to];
        highest = score;
      }
    }
    return best;
  }

  const jungle = { start:startJungle, play:playJungle, moves:jungleMoves, pick:pickJungle, water, den, trap };

  // 日月翻翻棋。所有索引按行排列，太阳先走。
  const otherSky = side => side === 'sun' ? 'moon' : 'sun';
  function startReversi(size = 6) {
    if (size !== 6 && size !== 8) throw new RangeError('棋盘只支持 6×6 和 8×8');
    const board = Array(size * size).fill(null);
    const first = (size / 2 - 1) * (size + 1);
    board[first] = board[first + size + 1] = 'moon';
    board[first + 1] = board[first + size] = 'sun';
    return { size, board, turn:human.reversi, last:null, flips:[], passed:null, winner:null };
  }

  function flipsAt({ board, size, turn, winner }, at) {
    if (winner || !Number.isInteger(at) || board[at] !== null) return [];
    const flips = [];
    const foe = otherSky(turn);
    const row = Math.floor(at / size);
    const col = at % size;
    for (const [dy, dx] of directions) {
      for (const dir of [-1, 1]) {
        const start = flips.length;
        for (let y = row + dy*dir, x = col + dx*dir; ; y += dy*dir, x += dx*dir) {
          if (y < 0 || y >= size || x < 0 || x >= size || !board[y*size+x]) {
            flips.length = start; // 没有己方棋子封住这一端。
            break;
          }
          if (board[y*size+x] !== foe) break;
          flips.push(y*size+x);
        }
      }
    }
    return flips;
  }

  function reversiMoves(state) {
    const moves = [];
    for (let at = 0; at < state.board.length; at++) {
      if (flipsAt(state, at).length) moves.push(at);
    }
    return moves;
  }

  function skyCount({ board }) {
    const scores = { sun:0, moon:0 };
    for (const side of board) if (side) scores[side]++;
    return scores;
  }

  function playReversi(state, at) {
    const flips = flipsAt(state, at);
    if (!flips.length) return false;
    const { turn, board } = state;
    state.last = at;
    state.flips = flips;
    state.passed = null;
    board[at] = turn;
    for (const cell of flips) board[cell] = turn;
    state.turn = otherSky(turn);
    if (board.some((_, i) => flipsAt(state, i).length)) return true;
    state.turn = turn;
    if (board.some((_, i) => flipsAt(state, i).length)) {
      state.passed = otherSky(turn);
    } else {
      const { sun, moon } = skyCount(state);
      state.winner = sun === moon ? 'draw' : sun > moon ? 'sun' : 'moon';
    }
    return true;
  }

  // 空角旁的格子容易送角。角已经有主人后，取消这项惩罚。
  function skyScore({ board, size, winner }, side) {
    const { sun, moon } = skyCount({ board });
    const diff = side === 'sun' ? sun - moon : moon - sun;
    if (winner) return Math.sign(diff) * 10000 + diff;
    let score = diff * (board.length - sun - moon < 10 ? 4 : 1);
    for (let i = 0; i < board.length; i++) {
      if (!board[i]) continue;
      const x = i % size, y = Math.floor(i/size);
      const cx = x < size/2 ? 0 : size - 1, cy = y < size/2 ? 0 : size - 1;
      const dx = Math.abs(cx - x), dy = Math.abs(cy - y);
      let value = 0;
      if (!dx && !dy) value = 90;
      else if (dx <= 1 && dy <= 1 && !board[cy*size+cx]) value = dx && dy ? -24 : -12;
      else if (!dx || !dy) value = 7;
      score += board[i] === side ? value : -value;
    }
    return score;
  }

  function skySearch(state, side, depth, alpha, beta) {
    if (state.winner) return skyScore(state, side);
    const maximize = state.turn === side;
    const moves = reversiMoves(state);
    if (!depth) return skyScore(state, side) + (maximize ? 3 : -3) * moves.length;
    let best = maximize ? -Infinity : Infinity;
    for (const at of moves) {
      const next = { ...state, board:state.board.slice() };
      playReversi(next, at);
      const score = skySearch(next, side, depth - 1, alpha, beta);
      if (maximize) {
        best = Math.max(best, score);
        alpha = Math.max(alpha, best);
      } else {
        best = Math.min(best, score);
        beta = Math.min(beta, best);
      }
      if (alpha >= beta) break;
    }
    return best;
  }

  function pickReversi(state, level) {
    const moves = reversiMoves(state);
    if (!moves.length) return null;
    if (level === 'easy') return moves[Math.floor(Math.random() * moves.length)];
    const empty = state.board.filter(cell => !cell).length;
    let best = null, highest = -Infinity;
    for (const at of moves) {
      const next = { ...state, board:state.board.slice() };
      playReversi(next, at);
      // 进阶先看对方能否抢角。挑战多看一轮，最后八个空格直接算到结束。
      const depth = level==='normal' ? 1 : empty<=8 ? empty-1 : 3;
      const score = skySearch(next,state.turn,depth,highest,Infinity);
      if (score > highest) {
        highest = score;
        best = at;
      }
    }
    return best;
  }
  const reversi = {
    start:startReversi, play:playReversi, pick:pickReversi, moves:reversiMoves, flipsAt, count:skyCount,
  };

  // 中国跳棋。横坐标用半个格距，斜向的邻居也能用整数表示。
  const frogOther = side => side === 'g' ? 'p' : 'g';
  const pondMaps = new Map();
  function pondMap(size) {
    if (pondMaps.has(size)) return pondMaps.get(size);
    if (size !== 6 && size !== 10) throw new RangeError('每队 6 只或 10 只青蛙');
    const n = size === 6 ? 3 : 4;
    const points = [], goals = { g:[], p:[] };
    const byXY = new Map();
    for (let y = 0; y <= 4*n; y++) {
      const edge = Math.min(y,4*n-y);
      const width = edge < n ? edge : 4*n-edge;
      const goal = y < n ? 'g' : y > 3*n ? 'p' : null;
      for (let x = 0 - width; x <= width; x += 2) {
        const id = points.length;
        points.push({ x, y, goal, col:(x+width)/2 });
        byXY.set(x+','+y, id);
        if (goal) goals[goal].push(id);
      }
    }
    const dirs = [[2,0],[-2,0],[1,1],[-1,1],[1,-1],[-1,-1]];
    for (const pt of points) {
      pt.edges = [];
      for (const [dx,dy] of dirs) {
        const near = byXY.get((pt.x+dx)+','+(pt.y+dy));
        if (near === undefined) continue;
        const far = byXY.get((pt.x+2*dx)+','+(pt.y+2*dy));
        pt.edges.push({ near, far });
      }
    }
    const map = { n, points, goals };
    pondMaps.set(size,map);
    return map;
  }

  function startHalma(size = 6) {
    const board = pondMap(size).points.map(pt => pt.goal ? frogOther(pt.goal) : null);
    const state = { size, board, turn:human.halma, winner:null, last:null, route:[], swapped:false };
    state.positions = [positionKey(state)];
    return state;
  }

  function frogCount({ size, board }, side) {
    return pondMap(size).goals[side].filter(i => board[i] === side).length;
  }

  // 先找纯跳跃路径，再补单步。广度优先保证一次点到远处时走最短的合法路线。
  function frogPaths({ size, board, turn, winner }, from) {
    const result = new Map();
    if (winner || !Number.isInteger(from) || board[from] !== turn) return result;
    const { points, goals } = pondMap(size);
    const full = goals[turn].every(i => board[i]);
    const queue = [from];
    function land(pos, to, jump) {
      if (to === undefined || to === from || result.has(to)) return;
      const home = points[to].goal === turn;
      if (points[pos].goal === turn && !home) return;
      // 防止堵门。终点区满时，可在最后一落与占位的对方交换，不能穿过它续跳。
      if (board[to] && !(home && full && board[to] !== turn)) return;
      const path = pos === from ? [from,to] : [...result.get(pos),to];
      result.set(to,path);
      if (jump && !board[to]) queue.push(to);
    }
    for (let i = 0; i < queue.length; i++) {
      const pos = queue[i];
      for (const { near, far } of points[pos].edges) {
        if (near !== from && board[near]) land(pos,far,true);
      }
    }
    for (const { near } of points[from].edges) land(from,near,false);
    return result;
  }

  function frogMoves(state, only) {
    const moves = [];
    for (let i = 0; i < state.board.length; i++) {
      if ((only != null && i !== only) || state.board[i] !== state.turn) continue;
      for (const to of frogPaths(state,i).keys()) moves.push([i,to]);
    }
    return moves;
  }

  function playHalma(state, from, to) {
    const route = frogPaths(state,from).get(to);
    if (!route) return false;
    const { board, turn } = state;
    state.last = [from,to];
    state.route = route;
    state.swapped = !!board[to];
    board[from] = board[to];
    board[to] = turn;
    state.turn = frogOther(turn);
    const key = positionKey(state);
    state.positions.push(key);
    if (frogCount(state,turn) === state.size) state.winner = turn;
    else if (state.positions.filter(p => p === key).length >= 3 || !frogMoves(state).length) state.winner = 'draw';
    return true;
  }

  // 鼓励靠拢中路、先带出落后的棋子，进入目标营后从最深处开始填。
  function frogValue(pt, side, n) {
    const remaining = side === 'g' ? pt.y : 4*n - pt.y;
    const center = Math.abs(pt.x);
    return -remaining*12 - Math.max(0,remaining-3*n)*4 - center*2.4 +
      (pt.goal === side ? 24 - remaining*3 + center*2 : 0);
  }

  function frogCandidates(state, only) {
    const { n, points } = pondMap(state.size);
    const { board, turn } = state;
    const foe = frogOther(turn);
    const candidates = [];
    for (const [from,to] of frogMoves(state,only)) {
      const a = points[from], b = points[to];
      let gain = frogValue(b,turn,n) - frogValue(a,turn,n);
      if (board[to]) gain += frogValue(b,foe,n) - frogValue(a,foe,n);
      candidates.push({ from,to,gain });
    }
    return candidates.sort((a,b) => b.gain - a.gain);
  }

  // 在独立棋盘上试走。把留给对方的长跳和下一手可借的桥都计入得分。
  function pickHalma(state, level, only) {
    if (state.winner) return null;
    const config = {
      easy:[1,1,44], normal:[2,3,4], hard:[3,4,2], master:[3,6,2], expert:[4,7,.5],
    };
    const [depth, width, noise] = config[level];
    const board = state.board.slice();
    const search = { size:state.size, board, turn:state.turn };
    const { goals } = pondMap(state.size);
    function evaluate(action, side, left) {
      const { from,to,gain } = action;
      const displaced = board[to];
      board[from] = displaced;
      board[to] = side;
      const foe = frogOther(side);
      let score = gain;
      if (goals[side].every(i => board[i] === side)) score = 10000;
      else if (left > 1) {
        search.turn = foe;
        const replies = frogCandidates(search);
        let best = -Infinity;
        for (let i = 0; i < Math.min(width,replies.length); i++) {
          best = Math.max(best,evaluate(replies[i],foe,left-1));
          if (best === 10000) break;
        }
        if (replies.length) score -= best * .86;
      }
      board[from] = side;
      board[to] = displaced;
      return score;
    }
    let best = null, high = -Infinity;
    for (const move of frogCandidates(state,only)) {
      const { from,to } = move;
      let score = evaluate(move,state.turn,depth);
      if (score === 10000) return [from,to];
      const next = state.board.slice();
      next[from] = next[to];
      next[to] = state.turn;
      const key = positionKey({ board:next, turn:frogOther(state.turn) });
      if (state.positions.includes(key)) score -= 125;
      score += Math.random()*noise;
      if (score > high) { high = score; best = [from,to]; }
    }
    return best;
  }
  const halma = {
    start:startHalma, play:playHalma, pick:pickHalma, moves:frogMoves, paths:frogPaths, map:pondMap, count:frogCount,
  };

  // 冰块封路棋。先预放一块冰（可选），点到落脚点时才一起提交。
  const iceOther = side => side === 'orange' ? 'blue' : 'orange';
  function iceGrid(n) {
    return Array.from({ length:n*n }, (_,i) => {
      const cells = [];
      if (i >= n) cells.push(i-n);
      if (i+n < n*n) cells.push(i+n);
      if (i%n) cells.push(i-1);
      if (i%n < n-1) cells.push(i+1);
      return cells;
    });
  }
  const iceEdges = { 5:iceGrid(5), 7:iceGrid(7) };
  const iceKey = s => `${s.stock.orange},${s.stock.blue}|${positionKey(s)}`;

  function startIce(size = 5) {
    if (size !== 5 && size !== 7) throw new RangeError('请选择 5×5 或 7×7 冰场');
    const board = Array(size*size).fill(null);
    const middle = (size-1)/2;
    for (const i of size === 5 ? [6,18] : [11,15,33,37]) board[i] = 'ice';
    board[middle] = 'blue';
    board[board.length-1-middle] = 'orange';
    const state = { size, board, stock:{ orange:middle, blue:middle }, turn:human.ice, last:null, winner:null };
    state.positions = [iceKey(state)];
    return state;
  }

  // 从整排旗子反向找路。企鹅可以借力跳过，只有冰块会永久阻断通路。
  function iceDistances({ size, board }, side, block) {
    const edges = iceEdges[size];
    const queue = [];
    const dist = new Int8Array(board.length).fill(-1);
    const edge = side === 'orange' ? 0 : board.length-size;
    for (let i=edge; i<edge+size; i++) {
      dist[i] = 0;
      queue.push(i);
    }
    for (let head=0; head<queue.length; head++) {
      const from = queue[head];
      for (const to of edges[from]) {
        if (dist[to] !== -1 || board[to] === 'ice' || to === block) continue;
        dist[to] = dist[from]+1;
        queue.push(to);
      }
    }
    return dist;
  }

  function icePlans(state, fixed) {
    const { board, size, turn, stock } = state;
    const other = iceOther(turn), from = board.indexOf(turn), foe = board.indexOf(other);
    const plans = [];
    function consider(block) {
      const mine = iceDistances(state, turn, block);
      if (mine[from] < 0) return;
      const theirs = iceDistances(state, other, block);
      if (theirs[foe] >= 0) plans.push({ block, mine, theirs });
    }
    if (fixed === undefined || fixed === null) consider(null);
    if (fixed !== null && stock[turn] > 0) {
      for (let i=size; i<board.length-size; i++) {
        if (!board[i] && (fixed === undefined || fixed === 'ice' || fixed === i)) consider(i);
      }
    }
    return plans;
  }

  function iceBlocks(state) {
    return state.winner ? [] : icePlans(state,'ice').map(plan => plan.block);
  }

  function iceSteps({ board, size }, from, foe, block) {
    const edges = iceEdges[size];
    const free = i => !board[i] && i !== block;
    const steps = edges[from].filter(free);
    if (edges[from].includes(foe)) steps.push(...edges[foe].filter(free));
    return steps;
  }

  function iceMoves(state, block = null) {
    if (state.winner || (block !== null && (!Number.isInteger(block) || !icePlans(state,block).length))) return [];
    const { board, turn } = state;
    return iceSteps(state, board.indexOf(turn), board.indexOf(iceOther(turn)), block);
  }

  function advanceIce(state, to, block) {
    const { board, turn, size } = state;
    const from = board.indexOf(turn), other = iceOther(turn);
    const via = iceEdges[size][from].includes(to) ? null : board.indexOf(other);
    if (block !== null) {
      board[block] = 'ice';
      state.stock[turn]--;
    }
    board[from] = null;
    board[to] = turn;
    state.last = { side:turn, from, to, via, block };
    state.turn = other;
    const key = iceKey(state);
    state.positions.push(key);
    if (turn === 'orange' ? to < size : to >= board.length-size) state.winner = turn;
    else if (state.positions.filter(k => k === key).length >= 3) state.winner = 'draw';
  }

  function playIce(state, to, block = null) {
    if (!iceMoves(state,block).includes(to)) return false;
    advanceIce(state,to,block);
    return true;
  }

  function iceCandidates(state, fixed) {
    const { size, board, turn, stock } = state;
    const edges = iceEdges[size], other = iceOther(turn);
    const from = board.indexOf(turn), foe = board.indexOf(other);
    const choices = [];
    for (const { block, mine, theirs } of icePlans(state,fixed)) {
      const reserve = stock[turn] - stock[other] - (block === null ? 0 : 1);
      for (const to of iceSteps(state,from,foe,block)) {
        // 靠近对手时，它下一手可能借我方的力超车，甚至直接冲线。
        let danger = theirs[foe];
        if (edges[foe].includes(to)) {
          for (const i of edges[to]) if (theirs[i] >= 0) danger = Math.min(danger,1+theirs[i]);
        }
        const score = mine[to] === 0 ? 10000 : danger === 1 ? -9900 :
          (danger-mine[to])*100 + reserve*20 + edges[to].length*2 - Math.abs(to%size - (size-1)/2);
        choices.push({ to, block, score });
      }
    }
    return choices.sort((a,b) => b.score-a.score);
  }

  // 同样好的走法中保留不同落脚点，避免电脑只研究在同一条路上摆冰。
  function pickIce(state, level, fixed) {
    if (state.winner) return null;
    const [depth,width,noise] = {
      easy:[1,5,265], normal:[2,6,8], hard:[3,5,3], master:[3,6,18], expert:[state.size===5 ? 7 : 5,8,1],
    }[level];
    if (level === 'easy' && fixed === undefined && Math.random() < .55) fixed = null;
    function search(s, left, alpha, beta, root = false) {
      const all = iceCandidates(s,root ? fixed : undefined);
      if (!all.length) return null;
      if (all[0].score === 10000 || (!root && left === 1)) return all[0];
      const choices = all.slice(0,width);
      const destinations = new Set(choices.map(a=>a.to));
      for (const a of all) {
        if (!destinations.has(a.to)) {
          destinations.add(a.to);
          choices.push(a);
        }
      }
      const save = all.find(a=>a.block === null);
      if (save && !choices.includes(save)) choices.push(save);
      let best = null;
      for (const action of choices) {
        const { to, block } = action;
        const next = { ...s, board:s.board.slice(), stock:{ ...s.stock }, positions:s.positions.slice() };
        advanceIce(next,to,block);
        let score = action.score;
        if (next.winner === 'draw') score = 0;
        else if (left > 1) score = -search(next,left-1,-beta,-alpha).score;
        if (root) {
          if (Math.abs(score) < 9000) score += action.score*.025;
          if (s.positions.includes(iceKey(next))) score -= 85;
          score += Math.random()*noise;
        }
        if (!best || score > best.score) best = { to,block,score };
        if (!root) {
          alpha = Math.max(alpha,score);
          if (alpha >= beta) break;
        }
      }
      return best;
    }
    const best = search(state,depth,-Infinity,Infinity,true);
    return best ? [best.to,best.block] : null;
  }
  const ice = { start:startIce, play:playIce, pick:pickIce, moves:iceMoves, blocks:iceBlocks };

  // 两款小动物棋共用阵营、计分和人机搜索。规则层返回整步动作，动画沿用同一份记录。
  const rival = side => side === 'red' ? 'blue' : 'red';
  function wildStart(size, game) {
    if (size !== 5 && size !== 7) throw new RangeError('请选择小盘或大盘');
    const score = { red:0, blue:0 };
    const state = { size, turn:human[game], winner:null, last:null, score, passed:null, quiet:0 };
    if (game === 'crab') {
      const { points, radius } = beachMap(size);
      state.goal = radius;
      state.tide = size === 5 ? 32 : 48;
      state.board = points.map(({ x,y }) => {
        const depth = radius-Math.abs(y);
        const occupied = !depth || (depth===1 && Math.abs(x)<=1) ||
          (radius===3 && depth===2 && Math.abs(x)<1);
        return occupied ? (y>0 ? 'red' : 'blue') : null;
      });
    } else {
      state.board = Array(size*size).fill(null);
      state.board[size-1] = state.board[size*(size-1)] = 'red';
      state.board[0] = state.board[size*size-1] = 'blue';
      score.red = score.blue = 2;
    }
    state.positions = [positionKey(state)];
    return state;
  }

  function settled({ red,blue }) {
    return red === blue ? 'draw' : red > blue ? 'red' : 'blue';
  }

  function recordWild(s, progress) {
    // 推下水或有新蘑菇长出后，棋子总数变了，旧局面不会重现。
    const key = positionKey(s);
    if (progress) s.positions = [];
    s.positions.push(key);
    if (!s.winner && s.positions.filter(k=>k===key).length>=3) s.winner = 'draw';
  }

  const beaches = new Map();
  function beachMap(size) {
    if (beaches.has(size)) return beaches.get(size);
    const radius = (size-1)/2, points = [];
    const dirs = [[1,0],[.5,1],[-.5,1],[-1,0],[-.5,-1],[.5,-1]];
    for (let y=-radius;y<=radius;y++) {
      const half = radius-Math.abs(y)/2;
      for (let x=-half;x<=half;x++) {
        const ring = Math.max(Math.abs(y), Math.abs(x)+Math.abs(y)/2);
        points.push({ x,y,ring, col:x+half });
      }
    }
    for (const p of points) {
      p.near = dirs.map(([dx,dy])=>points.findIndex(q=>q.x===p.x+dx && q.y===p.y+dy));
    }
    const map = { radius, points };
    beaches.set(size,map);
    return map;
  }

  // 任点队中一只，从队尾开始找整条直线。落点是队首前面一格，可能有对手。
  function crabActions({ board,size,turn,winner }, only) {
    if (winner) return [];
    const { points } = beachMap(size);
    const moves = [];
    for (let from=0;from<board.length;from++) {
      if (board[from]!==turn || (only!=null && only!==from)) continue;
      for (let d=0;d<6;d++) {
        const back = (d+3)%6;
        let head = from;
        while (board[points[head].near[back]]===turn) head = points[head].near[back];
        if (only==null && head!==from) continue; // 搜索时每队每个方向只算一次。
        const chain = [];
        let end = head;
        while (board[end]===turn) {
          chain.push(end);
          end = points[end].near[d];
        }
        if (end<0) continue;
        const power = chain.length, to = end;
        while (board[end]===rival(turn)) {
          chain.push(end);
          end = points[end].near[d];
        }
        const push = chain.length-power;
        if (push>=power || board[end]) continue;
        moves.push({ side:turn, from,to,dir:d,chain,power,push,end,out:end<0 });
      }
    }
    return moves;
  }

  function rollCrabs(s,a) {
    const { chain,power,side,end,push,out } = a;
    const other = rival(side);
    // 整队平移，只有队尾、两队交界和最前端的格子会改变。
    s.board[chain[0]] = null;
    if (push) s.board[chain[power]] = side;
    if (out) s.score[side]++;
    else s.board[end] = push ? other : side;
    s.last = a;
    s.turn = other;
    s.tide--;
    if (s.score[side]>=s.goal) s.winner = side;
    else if (!s.tide) s.winner = settled(s.score);
    else if (!crabActions(s).length) s.winner = side;
    recordWild(s,out);
  }

  const forests = new Map();
  function forestMap(n) {
    if (forests.has(n)) return forests.get(n);
    const cells = Array.from({length:n*n},(_,from)=>{
      const near = [], far = [];
      for (let y=-2;y<=2;y++) for (let x=-2;x<=2;x++) {
        const r = Math.floor(from/n)+y, c = from%n+x;
        if (r<0 || r>=n || c<0 || c>=n || (!x && !y)) continue;
        const steps = Math.max(Math.abs(x),Math.abs(y));
        (steps===1 ? near : far).push(r*n+c);
      }
      return { near,far };
    });
    forests.set(n,cells);
    return cells;
  }

  function canGrow({board,size},side) {
    const cells = forestMap(size);
    for (let i=0;i<board.length;i++) if (board[i]===side) {
      const { near,far } = cells[i];
      for (const at of near) if (!board[at]) return true;
      for (const at of far) if (!board[at]) return true;
    }
    return false;
  }

  function mushroomActions({board,size,turn,winner}, only) {
    if (winner) return [];
    const cells = forestMap(size), other = rival(turn);
    const moves = [], seeds = new Set();
    for (let from=0;from<board.length;from++) {
      if (board[from]!==turn || (only!=null && from!==only)) continue;
      for (const jump of [false,true]) {
        for (const to of jump ? cells[from].far : cells[from].near) {
          if (board[to] || (!jump && seeds.has(to))) continue;
          if (!jump) seeds.add(to);
          const changed = cells[to].near.filter(i=>board[i]===other);
          moves.push({ side:turn, from,to,jump,changed });
        }
      }
    }
    return moves;
  }

  function growMushrooms(s,a) {
    const { from,to,side,jump,changed } = a;
    const other = rival(side);
    if (jump) s.board[from] = null;
    s.board[to] = side;
    for (const i of changed) s.board[i] = side;
    s.score[side] += changed.length + (jump ? 0 : 1);
    s.score[other] -= changed.length;
    s.last = a;
    s.quiet = jump ? s.quiet+1 : 0;
    s.turn = other;
    s.passed = null;
    if (!s.score[other]) s.winner = side;
    else if (s.quiet>=40) s.winner = settled(s.score);
    else if (!canGrow(s,other)) {
      if (!canGrow(s,side)) s.winner = settled(s.score);
      else { s.turn = side; s.passed = other; }
    }
    recordWild(s,!jump);
  }

  function crabRank(s,a) {
    const { points } = beachMap(s.size);
    const { chain,power,push,end,out } = a;
    let value = out ? 600 : 0;
    value += push*59;
    for (let i=0;i<chain.length;i++) {
      const to = chain[i+1] ?? end;
      if (to<0) continue;
      value += (points[chain[i]].ring-points[to].ring)*(i<power ? 15 : -21);
    }
    for (const i of points[a.to].near) if (s.board[i]===a.side && i!==chain[0]) value+=4;
    return value;
  }

  function mushroomRank(s,a) {
    const { near } = forestMap(s.size)[a.to];
    // 后期更珍惜空地，避免双方反复跳到同一片区域互相变色。
    if (a.changed.length===s.score[rival(a.side)]) return 500;
    const growth = 24 + Math.min(35, s.quiet*5 + (s.score.red+s.score.blue)*24/s.board.length);
    return a.changed.length*40 + (a.jump ? 0 : growth) + (8-near.length)*2;
  }

  // 先挑出有希望的动作，再看对方如何反击。让过时，下一步仍从原来一方的角度算。
  function pickWild(s,level,only,rules) {
    const [depth,width,noise] = {
      easy:[1,10,120], normal:[2,6,6], hard:[3,5,2], master:[3,7,4], expert:[4,7,1],
    }[level];
    function search(state,left,root) {
      const moves = rules.actions(state,root ? only : null);
      if (!moves.length) return null;
      for (const a of moves) a.value = rules.rank(state,a);
      moves.sort((a,b)=>b.value-a.value);
      let best = null;
      // 保命的退路可能不吃子、也不加分。进阶和挑战先看全自己的走法，再筛反击。
      const count = root && (level==='normal' || level==='hard') ? moves.length : Math.min(moves.length,width);
      for (let i=0;i<count;i++) {
        const a = moves[i];
        const next = { ...state, board:state.board.slice(), score:{...state.score}, positions:state.positions.slice() };
        rules.apply(next,a);
        let value = a.value;
        if (next.winner) value = next.winner==='draw' ? 0 : next.winner===a.side ? 10000+left : -10000-left;
        else if (left>1) {
          const response = search(next,left-1,false);
          value += (next.turn===a.side ? .9 : -.9)*response.value;
        }
        if (root && !next.winner) {
          if (state.positions.includes(next.positions.at(-1))) value -= 135;
          value += Math.random()*noise;
        }
        if (!best || value>best.value) best = { to:a.to,from:a.from,value };
        if (value>=10000) break;
      }
      return best;
    }
    const best = search(s,depth,true);
    return best ? [best.from,best.to] : null;
  }

  function wildGame(id,actions,apply,rank) {
    return {
      start:(size=5)=>wildStart(size,id),
      moves:actions,
      play(state,from,to) {
        if (!Number.isInteger(from) || !Number.isInteger(to)) return false;
        const action = actions(state,from).find(a=>a.to===to);
        if (!action) return false;
        apply(state,action);
        return true;
      },
      pick:(s,level,only)=>pickWild(s,level,only,{actions,apply,rank}),
    };
  }
  // 松果小富翁。每四格一条街，格号只由行进顺序决定。
  const town = (() => {
    const places = ['gate','apple','pear','cherry','gift','cake','icecream','donut',
      'fair','tulip','daisy','clover','gift','ball','duck','kite',
      'fair','sun','cloud','moon','gift','shell','boat','fish',
      'fair','sprout','mushroom','pine','gift','bell','drum','note',
      'fair','rocket','planet','star','gift','jelly','starfish','whale',
      'fair','palette','brush','rainbow','gift','football','basketball','tennis',
      'fair','hat','potion','wand','gift','gem','crown','chest'];
    const advance = (from,steps) => (from+steps)%places.length;

    // 两端各有一个折返，走满三排，另外两边只走一排。总格数 = 2 × 长边 + 6 × 短边 - 12。
    function route(width,height) {
      const portrait = height>width;
      const short = Math.max(width,height)>1.55*Math.min(width,height) ? 7 : 8;
      const long = (places.length+12)/2-3*short;
      const cols = portrait?short:long, rows = portrait?long:short;
      const right = long-1, bottom = short-1;
      const bends = [[0,bottom],[0,0],[1,0],[1,bottom-1],[2,bottom-1],[2,0],
        [right-2,0],[right-2,bottom-1],[right-1,bottom-1],[right-1,0],[right,0],[right,bottom]];
      // 竖屏把整条路线转九十度，再从左下角的红旗出发。
      const corners = portrait ? bends.map(([x,y])=>[bottom-y,x]) : bends;
      if (portrait) corners.unshift(corners.pop());
      const cells = [];
      for (let [i,[x,y]] of corners.entries()) {
        const [toX,toY] = corners[(i+1)%corners.length];
        const dx = Math.sign(toX-x), dy = Math.sign(toY-y);
        const dir = dx>0?'right':dx<0?'left':dy>0?'down':'up';
        while (x!==toX || y!==toY) {
          cells.push({x,y,dir});
          x+=dx;
          y+=dy;
        }
      }
      return { cols,rows,cells, insetX:portrait?1:3, insetY:portrait?3:1 };
    }

    const price = 4;
    const rent = [0,2,5];
    const player = () => ({ pos:0, cash:12, shield:false });
    const owns = (s,side) => s.lots.filter(lot=>lot?.side===side);
    function start(limit=10) {
      if (![10,16].includes(limit)) throw new RangeError('请选择 10 轮或 16 轮');
      return { limit, round:1, turn:'red', winner:null, red:player(), blue:player(),
        lots:places.map(()=>null), phase:'roll', dice:0, last:null, built:false };
    }
    function score(s,side) {
      return s[side].cash+owns(s,side).reduce((sum,lot)=>sum+lot.level*3,0);
    }
    function roll(s,dice=1+Math.floor(Math.random()*6)) {
      if (s.winner || s.phase!=='roll' || !Number.isInteger(dice) || dice<1 || dice>6) return false;
      s.dice = dice;
      s.phase = 'walk';
      s.last = null;
      return true;
    }
    function land(s,draw=Math.random) {
      if (s.winner || s.phase!=='walk') return false;
      const side = s.turn, p = s[side], other = s[rival(side)];
      const pass = p.pos+s.dice>=places.length ? 5 : 0;
      const at = advance(p.pos,s.dice);
      p.pos = at;
      p.cash += pass;
      const place = places[at], lot = s.lots[at];
      let type = place, amount = 0;
      s.phase = 'report';
      if (place==='gift') {
        const surprise = Math.floor(draw()*3);
        if (surprise===0 && !p.shield) {
          p.shield = true;
          type = 'shield';
        } else amount = surprise===1 ? 5 : 3;
      } else if (place==='fair') {
        amount = 2+owns(s,side).length;
      } else if (place!=='gate') {
        if (!lot) {
          if (p.cash>=price) {
            s.phase = 'offer';
            type = 'offer';
          } else type = 'save';
        } else if (lot.side===side) {
          type = 'visit';
          amount = 2;
        } else if (p.shield) {
          type = 'free';
          p.shield = false;
        } else {
          type = 'rent';
          amount = -Math.min(p.cash,rent[lot.level]);
          other.cash -= amount;
        }
      }
      p.cash += amount;
      s.last = { type, side, at, pass, amount };
      return true;
    }
    function offer(s,buy) {
      if (s.winner || s.phase!=='offer' || typeof buy!=='boolean') return false;
      const side = s.turn, p = s[side];
      if (buy) {
        if (p.cash<price || s.lots[p.pos]) return false;
        p.cash -= price;
        s.lots[p.pos] = { side,level:1 };
      }
      s.last = { ...s.last, type:buy?'buy':'skip', amount:buy?-price:0 };
      s.phase = 'report';
      return true;
    }
    function canBuild(s,at) {
      const lot = s.lots[at];
      return !s.winner && s.phase==='roll' && !s.built && s[s.turn].cash>=price &&
        Number.isInteger(at) && lot?.side===s.turn && lot.level===1;
    }
    function build(s,at) {
      if (!canBuild(s,at)) return false;
      s[s.turn].cash -= price;
      s.lots[at].level = 2;
      s.built = true;
      s.last = { type:'build', side:s.turn, at, amount:-price, pass:0 };
      return true;
    }
    function finish(s) {
      if (s.winner || s.phase!=='report') return false;
      if (s.turn==='blue' && s.round===s.limit) {
        s.winner = settled({ red:score(s,'red'),blue:score(s,'blue') });
        s.phase = 'done';
      } else {
        if (s.turn==='blue') s.round++;
        s.turn = rival(s.turn);
        s.phase = 'roll';
        s.built = false;
        s.dice = 0;
      }
      return true;
    }
    // 只按公开的位置计算。把未来三次掷骰的落点概率加起来，优先考虑最近的一次。
    function visits(from,rolls) {
      const chance = Array(places.length).fill(0);
      let paths = [1];
      for (let i=0;i<Math.min(rolls,3);i++) {
        const next = Array(paths.length+6).fill(0);
        paths.forEach((p,steps)=>{
          for (let die=1;die<=6;die++) next[steps+die] += p/6;
        });
        paths = next;
        paths.forEach((p,steps)=>{ chance[advance(from,steps)] += p*(.8**i); });
      }
      return chance;
    }

    function pick(s,level) {
      if (s.winner || !['roll','offer'].includes(s.phase)) return null;
      const side = s.turn, p = s[side], other = s[rival(side)];
      const left = s.limit-s.round+(side==='red'?1:0);
      const spots = s.lots.map((_,i)=>i).filter(i=>canBuild(s,i));
      if (level==='easy') {
        if (s.phase==='offer') return { action:Math.random()>.26?'buy':'skip' };
        if (spots.length && Math.random()<.28) return { action:'build', at:spots[0] };
        return { action:'roll' };
      }
      const chance = visits(other.pos,level==='normal' ? Math.min(1,left) : left);
      const rentChance = at => other.shield ? 0 : chance[at];
      if (s.phase==='offer') {
        // 每次摆摊或升级都先少一分。风车按摊位数发奖励，收租则同时改变双方分数。
        const mine = visits(p.pos,s.limit-s.round);
        const fair = places.reduce((sum,key,i)=>sum+(key==='fair' ? mine[i] : 0),0);
        const income = fair+2*Math.min(other.cash,rent[1])*rentChance(p.pos);
        const buy = level==='normal' ? left>=3 || left>=2 && rentChance(p.pos)>0 : left>=5 || income>=1;
        return { action:buy?'buy':'skip' };
      }
      if (left>=2 && spots.length && other.cash>rent[1]) {
        const at = spots.sort((a,b)=>rentChance(b)-rentChance(a))[0];
        const extra = Math.min(other.cash,rent[2])-rent[1];
        const build = level==='normal' ? rentChance(at)>0 && p.cash>=8 : 2*extra*rentChance(at)>=1;
        if (build) return { action:'build',at };
      }
      return { action:'roll' };
    }
    return { places, route, advance, price, rent, start, score, roll, land, offer, canBuild, build, finish, pick };
  })();

  const crab = { ...wildGame('crab',crabActions,rollCrabs,crabRank), map:beachMap };
  const mushroom = wildGame('mushroom',mushroomActions,growMushrooms,mushroomRank);

  function startFlight() {
    const planes = Array.from({ length: 4 }, () => [-2, -2, -2, -2]);
    return { planes, turn: human.flight, dice: 0, winner: null };
  }

  // -2 在机场，-1 在起飞点，0…51 在外圈，52…57 在各队归航线上。
  const trackIndex = (side, distance) => (13 * side + distance) % 52;

  // 同一条路线用于动画、电脑决策和落子。跳格和捷径各算一次飞跃。
  function route(side, position, dice) {
    if (position === -2) return [-1];
    const steps = [];
    for (let step = 1; step <= dice; step++) {
      const distance = position + step;
      steps.push(distance > 57 ? 114 - distance : distance);
    }
    const next = position + dice;
    if (next > 0 && next !== 20 && next + 4 < 52 && trackIndex(side, next) % 4 === side) {
      steps.push(next + 4);
    }
    if (steps.at(-1) === 20) steps.push(33);
    return steps;
  }

  function land(side, position, dice) {
    return route(side, position, dice).at(-1);
  }

  function choices(state) {
    if (!state.dice || state.winner !== null) return [];
    return state.planes[state.turn].flatMap((position, id) => {
      if (position === 57 || (position === -2 && state.dice !== 6)) return [];
      return [id];
    });
  }

  // 从相同位置出发的飞机走法相同，操作栏只需保留一架作为代表。
  function options(state) {
    const team = state.planes[state.turn];
    return choices(state).filter(id => team.indexOf(team[id]) === id);
  }

  function roll(state, dice = Math.floor(Math.random() * 6) + 1) {
    if (state.dice || state.winner !== null) return false;
    if (!Number.isInteger(dice) || dice < 1 || dice > 6) return false;
    state.dice = dice;
    return true;
  }

  function pass(state) {
    if (!state.dice || state.winner !== null || choices(state).length > 0) return false;
    state.turn = (state.turn + 1) % 4;
    state.last = null;
    state.dice = 0;
    return true;
  }

  function collisions(state, at) {
    if (at < 0 || at >= 52) return [];
    const goal = trackIndex(state.turn, at);
    const hits = [];
    state.planes.forEach((team, side) => {
      if (state.turn === side) return;
      team.forEach((position, id) => {
        if (position >= 0 && position < 52 && trackIndex(side, position) === goal) {
          hits.push({ at, side, id });
        }
      });
    });
    return hits;
  }

  function flightPlan(state, id) {
    const { planes, turn, dice } = state;
    const steps = route(turn, planes[turn][id], dice);
    // 骰子步数走完才落地，后续同色跳和捷径也各落地一次。起飞点不在外圈。
    const hits = steps.slice(dice - 1).flatMap(at => collisions(state, at));
    return { turn, id, next: steps.at(-1), steps, hits, hit: hits.length > 0 };
  }

  function fly(state, id) {
    if (!choices(state).includes(id)) return false;
    const { planes, turn, dice } = state;
    const plan = flightPlan(state, id);
    for (const hit of plan.hits) planes[hit.side][hit.id] = -2;
    planes[turn][id] = plan.next;
    state.last = plan;
    if (planes[turn].every(position => position === 57)) state.winner = turn;
    if (dice !== 6) state.turn = (turn + 1) % 4;
    state.dice = 0;
    return true;
  }

  // 分别试算其他队的六种骰点。同一队只能选一架飞机，按能造成的最大损失估算。
  function flightRisk(planes, side) {
    let risk = 0;
    for (let turn=0;turn<planes.length;turn++) {
      if (turn===side) continue;
      for (let dice=1;dice<=6;dice++) {
        const state = { planes,turn,dice,winner:null };
        let worst = 0;
        for (const id of options(state)) {
          let loss = 0;
          for (const hit of flightPlan(state,id).hits) {
            if (hit.side===side) loss += planes[side][hit.id]+2;
          }
          worst = Math.max(worst,loss);
        }
        risk += worst/6;
      }
    }
    return risk;
  }

  function pickPlane(state, level) {
    const ids = choices(state);
    if (level === 'easy') return ids[Math.floor(Math.random() * ids.length)];
    let best, high = -Infinity;
    for (const id of options(state)) {
      const { turn,planes } = state;
      const { next,hits } = flightPlan(state,id);
      if (next===57) return id;
      let score = next===-1 ? 12 : next-planes[turn][id];
      if (level==='hard') {
        const trial = { ...state,planes:planes.map(team=>team.slice()) };
        fly(trial,id);
        for (const hit of hits) score += 10+planes[hit.side][hit.id]*.6;
        score -= flightRisk(trial.planes,turn);
      } else score += hits.length*8;
      if (score>high) { high = score; best = id; }
    }
    return best;
  }
  const flight = {
    start: startFlight, play: fly, pick: pickPlane, roll, pass, choices, options, route, land, trackIndex,
  };

  return { human, resultFor, gomoku, xiangqi, flight, jungle, reversi, halma, ice, crab, mushroom, town };
})();

if (typeof module !== 'undefined') module.exports = Games;
