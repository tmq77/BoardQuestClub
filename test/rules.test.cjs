const T=require('node:test'),A=require('node:assert/strict');
let E;try{E=require('../web/src/rules.js')}catch{}
T('full Xiangqi opening and standard piece positions',()=>{A.ok(E,'rules not implemented');const x=E.xStart();for(const side of ['r','b'])A.equal(x.b.filter(p=>p?.[0]===side).length,16);A.deepEqual(x.b.slice(0,9),['br','bn','be','ba','bk','ba','be','bn','br']);for(const i of [19,25,64,70])A.equal(x.b[i][1],'c');A.ok(E.xMoves(x.b,'r').length>=40)});
T('Xiangqi blocks horse leg, elephant eye and river; cannon needs exactly one screen',()=>{const b=Array(90).fill(null);b[40]='rn';b[31]='rp';A.ok(!E.xShape(b,40,21));b[38]='re';b[28]='rp';A.ok(!E.xShape(b,38,18));b[47]='re';A.ok(!E.xShape(b,47,27));b[54]='rc';b[0]='br';A.ok(!E.xShape(b,54,0));b[18]='bp';A.ok(E.xShape(b,54,0));b[27]='bp';A.ok(!E.xShape(b,54,0));A.ok(!E.xShape(b,54,9));});
T('Xiangqi generals cannot face, and checkmate and stalemate both lose',()=>{const x=E.xStart();x.b.fill(null);x.b[4]='bk';x.b[85]='rk';x.b[49]='rr';A.ok(!E.xMoves(x.b,'r').some(([a,b])=>a===49&&b===48));x.b[49]=null;x.b[22]='rr';x.b[3]='rr';x.b[5]='rr';x.turn='b';A.equal(E.xResult(x),'r');});
T('Xiangqi advisors stay in palace, soldiers can only go sideways after crossing',()=>{let b=Array(90).fill(null);b[85]='ra';A.ok(E.xShape(b,85,75));A.ok(!E.xShape(b,85,67));b[49]='rp';A.ok(!E.xShape(b,49,48));b[40]='rp';A.ok(E.xShape(b,40,39));A.ok(!E.xShape(b,40,49));});
T('Gomoku uses full 15×15; five or more; occupied and post-win placements are ignored',()=>{let g=E.gStart();A.equal(g.b.length,225);for(let i=0;i<4;i++){A.ok(E.gPlay(g,105+i));A.ok(E.gPlay(g,120+i));}A.ok(!E.gPlay(g,105));A.ok(E.gPlay(g,109));A.equal(g.winner,'b');A.ok(!E.gPlay(g,110));g.b[110]='b';A.ok(E.gWin(g.b,108,'b'));});
T('Flight starts four colors × four planes; requires 6 and grants another roll',()=>{const f=E.fStart();A.deepEqual(f.p,Array.from({length:4},()=>[-2,-2,-2,-2]));A.deepEqual(E.fChoices(f,5),[]);A.equal(E.fMove(f,0,6).to,-1);A.equal(f.turn,0);A.equal(f.p[0][0],-1);A.equal(E.fMove(f,0,1).to,0);A.equal(f.turn,1);});
T('Flight routes are unique, use same-color skip and a correctly placed shortcut',()=>{A.equal(E.track.length,52);A.equal(new Set(E.track.map(p=>p.join(','))).size,52);A.equal(E.fLand(0,2,2),8);const blue=2, from=(46-E.entries[blue]+52)%52;A.equal(E.fLand(blue,from-1,1),from+13);});
T('Flight captures opponents, bounces, and wins only when all 4 land',()=>{const f=E.fStart();f.p[0]=[0,57,57,57];f.p[1][0]=40;A.deepEqual(E.fMove(f,0,1).hits,[[1,0]]);A.equal(f.p[1][0],-2);f.turn=0;f.p[0][0]=56;A.equal(E.fMove(f,0,2).to,56);f.turn=0;A.equal(E.fMove(f,0,1).to,57);A.equal(f.winner,0);});
T('Xiangqi repeated neutral cycle draws and restores original layout',()=>{
 const x=E.xStart(),b=x.b.slice();for(let n=0;n<2;n++)for(const [a,z] of [[82,65],[1,20],[65,82],[20,1]])A.ok(E.xPlay(x,a,z));
 A.equal(x.winner,'draw');A.deepEqual(x.b,b);
});
T('Flight automated full match terminates with 4 home planes',()=>{
 const f=E.fStart();let seed=41,turns=0;
 while(f.winner===null&&turns++<2400){seed=(Math.imul(seed,1664525)+1013904223)>>>0;f.dice=1+(seed%6);
 const selection=E.fPick(f,'hard');if(selection===undefined)E.fPass(f);else A.ok(E.fMove(f,selection,f.dice));
 }A.notEqual(f.winner,null);A.ok(f.p[f.winner].every(p=>p===57));
});
