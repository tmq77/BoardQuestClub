const T=require('node:test');const A=require('node:assert/strict');let S;
try{S=require('../web/src/session.js')}catch{}
T('恢复保留同屏模式的下一位走子与设置',()=>{
 A.ok(S,'恢复模块尚未实现');const game={b:Array(225).fill(null),turn:'w',winner:null,last:112};game.b[112]='b';
 const v=S.decode(S.encode({game:'gomoku',level:'normal',mode:'local',state:game}));
 A.equal(v.state.b[112],'b');A.equal(v.state.turn,'w');A.equal(v.mode,'local');A.equal(v.level,'normal');
});
T('损坏、已结束或不兼容的记录不会进入棋盘',()=>{
 A.ok(S);const en=(meta)=>JSON.stringify({v:1,game:'flight',level:'easy',mode:'solo',state:meta});
 A.equal(S.decode('{'),null);A.equal(S.decode(en({p:[[1]],turn:0,winner:null,dice:1})),null);
 A.equal(S.decode(en({p:Array.from({length:4},()=>[57,57,57,57]),turn:0,winner:0,dice:0})),null);
 A.equal(S.decode('{"v":2,"game":"xiangqi"}'),null);
});
