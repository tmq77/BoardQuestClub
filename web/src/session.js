const BQSession=(()=>{
  const one=(v,values)=>values.includes(v);
  const integer=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
  const xiangqiBoard=/^[rb][rneakcp]$/;
  function validState(game,s){
    if(!s||s.winner!==null)return false;
    if(game==='flight')return integer(s.turn,0,3)&&integer(s.dice,0,6)&&Array.isArray(s.p)&&s.p.length===4&&s.p.every(team=>Array.isArray(team)&&team.length===4&&team.every(p=>integer(p,-2,57)));
    if(!Array.isArray(s.b))return false;
    if(game==='gomoku')return s.b.length===225&&s.b.every(p=>p===null||one(p,['b','w']))&&one(s.turn,['b','w'])&&integer(s.last,-1,224);
    return s.b.length===90&&s.b.every(p=>p===null||typeof p==='string'&&xiangqiBoard.test(p))&&s.b.includes('rk')&&s.b.includes('bk')&&one(s.turn,['r','b'])&&integer(s.quiet,0,119)&&
      Array.isArray(s.positions)&&Array.isArray(s.log)&&s.positions.length===s.log.length+1&&s.positions.every(k=>typeof k==='string'&&k.length===182)&&s.log.every(e=>e&&one(e.s,['r','b'])&&typeof e.check==='boolean')&&
      (s.last===null||Array.isArray(s.last)&&s.last.length===2&&s.last.every(i=>integer(i,0,89)));
  }
  function encode({game,level,mode,state}){return JSON.stringify({v:1,game,level,mode,state})}
  function decode(raw){
    if(typeof raw!=='string'||raw.length>512000)return null;
    try{
      const v=JSON.parse(raw);
      if(!v||v.v!==1||!one(v.game,['gomoku','xiangqi','flight'])||!one(v.level,['easy','normal','hard'])||!one(v.mode,['solo','local'])||!validState(v.game,v.state))return null;
      return v;
    }catch{return null}
  }
  return {encode,decode};
})();
if(typeof module!=='undefined')module.exports=BQSession;
