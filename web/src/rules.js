const E=(()=>{
const other=s=>s==='r'?'b':'r',rc=(i,w)=>[Math.floor(i/w),i%w],d4=[[0,1],[1,0],[1,1],[1,-1]];
function gStart(){return {b:Array(225).fill(null),turn:'b',winner:null,last:-1}}
function gWin(b,i,s){const [r,c]=rc(i,15);return d4.some(([dr,dc])=>{
 let n=1;for(let d of [-1,1])for(let k=1;;k++){const y=r+dr*k*d,x=c+dc*k*d;if(y<0||y>14||x<0||x>14||b[y*15+x]!==s)break;n++;}return n>=5;
})}
function gPlay(g,i){if(g.winner||!Number.isInteger(i)||i<0||i>=225||g.b[i])return false;const s=g.turn;g.b[i]=s;g.last=i;g.winner=gWin(g.b,i,s)?s:g.b.every(Boolean)?'draw':null;g.turn=s==='b'?'w':'b';return true}
function gPick(g,level){
 const valid=g.b.map((v,i)=>v?null:i).filter(i=>i!==null);
 let best=-1,score=-Infinity;
 for(const i of valid){
  const [r,c]=rc(i,15),foe=g.turn==='b'?'w':'b';
  let points=7-(Math.abs(r-7)+Math.abs(c-7))*.34;
  if(level!=='easy'&&gWin(g.b,i,foe))points+=level==='hard'?500:400;
  if(gWin(g.b,i,g.turn))points+=900;
  for(const [a,b] of d4)for(const s of [g.turn,foe]){
   let n=0,open=0;for(const d of [-1,1])for(let k=1;k<6;k++){const y=r+a*d*k,x=c+b*d*k;if(y<0||y>14||x<0||x>14)break;const p=g.b[y*15+x];if(p!==s){if(!p)open++;break}n++}
   points+=(s===g.turn?1:.85)*(level==='hard'?([0,2,8,27,100][Math.min(4,n)]*(open+.3)):n*2);
  }
  points+=Math.random()*(level==='easy'?12:level==='normal'?2:.1);
  if(points>score){score=points;best=i;}
 }return best;
}
const back=['r','n','e','a','k','a','e','n','r'];
function xKey(x){return x.turn+':'+x.b.map(p=>p||'..').join('')}
function xStart(){
 const b=Array(90).fill(null);
 for(const [s,f,c,p] of [['b',0,2,3],['r',9,7,6]]){back.forEach((v,i)=>b[f*9+i]=s+v);for(const i of [1,7])b[c*9+i]=s+'c';for(const i of [0,2,4,6,8])b[p*9+i]=s+'p';}
 const x={b,turn:'r',winner:null,log:[],last:null,quiet:0};x.positions=[xKey(x)];return x
}
function inside(y,x){return y>=0&&y<10&&x>=0&&x<9}
function palace(s,y,x){return x>=3&&x<=5&&(s==='r'?y>=7:y<=2)}
function xShape(b,from,to){
 const piece=b[from];if(!piece||from===to||to<0||to>=90||b[to]?.[0]===piece[0])return false;
 const [s,t]=piece,[r,c]=rc(from,9),[y,x]=rc(to,9),a=y-r,d=x-c,u=Math.abs(a),v=Math.abs(d),enemy=b[to];
 if(t==='n')return u===2&&v===1&&!b[(r+Math.sign(a))*9+c]||u===1&&v===2&&!b[r*9+c+Math.sign(d)];
 if(t==='e')return u===2&&v===2&&(s==='r'?y>=5:y<=4)&&!b[(r+a/2)*9+c+d/2];
 if(t==='a')return u===1&&v===1&&palace(s,y,x);
 if(t==='p')return d===0&&a===(s==='r'?-1:1)||a===0&&v===1&&(s==='r'?r<=4:r>=5);
 if(t==='k'&&u+v===1&&palace(s,y,x))return true;
 if(a&&d)return false;
 let screens=0;
 for(let rr=r+Math.sign(a),cc=c+Math.sign(d);rr!==y||cc!==x;rr+=Math.sign(a),cc+=Math.sign(d))if(b[rr*9+cc])screens++;
 if(t==='r')return screens===0;
 if(t==='c')return screens===(enemy?1:0);
 return t==='k'&&d===0&&enemy===other(s)+'k'&&screens===0;
}
function xCheck(b,s){const k=b.indexOf(s+'k');return k<0||b.some((p,i)=>p?.[0]===other(s)&&xShape(b,i,k))}
function xMoves(b,s,only=-1){
 const m=[];if(!b.includes(s+'k'))return m;
 for(let a=0;a<90;a++){
  if((only>=0&&only!==a)||b[a]?.[0]!==s)continue;
  for(let z=0;z<90;z++){
   if(!xShape(b,a,z))continue;
   const p=b[a],q=b[z];b[a]=null;b[z]=p;const ok=!xCheck(b,s);b[z]=q;b[a]=p;if(ok)m.push([a,z]);
  }
 }return m;
}
function xResult(x){if(!xMoves(x.b,x.turn).length)return other(x.turn);return null}
function repeatRuling(log,old){
 const period=log.slice(old),culprits=['r','b'].filter(s=>{const p=period.filter(q=>q.s===s);return p.length>0&&p.every(q=>q.check)});
 return culprits.length===1?other(culprits[0]):'draw';
}
function xPlay(x,a,b){
 if(x.winner||!xMoves(x.b,x.turn,a).some(pair=>pair[1]===b))return false;
 const s=x.turn,t=x.b[a],hit=x.b[b];x.b[b]=t;x.b[a]=null;x.turn=other(s);x.last=[a,b];
 x.quiet=hit?0:x.quiet+1;x.log.push({s,check:xCheck(x.b,x.turn)});
 x.winner=xResult(x);
 const k=xKey(x),appear=[];x.positions.forEach((v,i)=>{if(v===k)appear.push(i)});
 if(!x.winner&&appear.length>=2)x.winner=repeatRuling(x.log,appear.at(-2));
 if(!x.winner&&x.quiet>=120)x.winner='draw';
 x.positions.push(k);return true
}
const worth={r:92,n:43,e:22,a:21,k:900,c:46,p:12};
function xPick(x,level){
 const m=xMoves(x.b,x.turn);if(!m.length)return null;
 const s=x.turn;let best=m[0],score=-Infinity;
 for(const [a,z] of m){
  const p=x.b[a],q=x.b[z],gain=q?worth[q[1]]:0;
  x.b[a]=null;x.b[z]=p;
  const check=xCheck(x.b,other(s));let danger=0;
  if(level==='hard')for(const [e,v] of xMoves(x.b,other(s)))if(v===z)danger=Math.max(danger,worth[p[1]]);
  const advance=(s==='r'?6-Math.floor(z/9):Math.floor(z/9)-3)*.4,noise=level==='easy'?75:level==='normal'?19:5;
  const n=gain-danger*.85+(check?(level==='easy'?3:10):0)+advance+Math.random()*noise;
  x.b[z]=q;x.b[a]=p;
  if(n>score){score=n;best=[a,z]}
 }return best
}
const arc=[[50,6],[56,6],[62,6],[68,10],[68,16],[68,22],[68,28],[68,32],[74,32],[80,32],[86,34],[92,40],[94,46]];
const rot=([x,y],i)=>i===0?[x,y]:i===1?[100-y,x]:i===2?[100-x,100-y]:[y,100-x];
const track=[0,1,2,3].flatMap(i=>arc.map(p=>rot(p,i))),entries=[0,13,26,39], shortcut=[20,33,46,7];
function fStart(){return {p:Array.from({length:4},()=>[-2,-2,-2,-2]),turn:0,dice:0,winner:null}}
function fChoices(f,n){return f.p[f.turn].flatMap((p,i)=>p===57||p===-2&&n!==6?[]:[i])}
function fIndex(s,p){return (entries[s]+p+52)%52}
function fLand(s,p,n){
 if(p===-2)return -1;
 let a=p+n;if(a>57)return 114-a;
 if(a>0&&a<52){
  let i=fIndex(s,a);
  if(i!==shortcut[s]&&i%4===s&&a+4<=51){a+=4;i=fIndex(s,a)}
  if(i===shortcut[s]&&a+13<=51)a+=13;
 }return a;
}
function fMove(f,i,n){
 if(f.winner!==null||!Number.isInteger(n)||n<1||n>6||!fChoices(f,n).includes(i))return null;
 const s=f.turn,from=f.p[s][i],to=fLand(s,from,n),hits=[];
 if(to>=0&&to<52)for(let c=0;c<4;c++)if(c!==s)for(let t=0;t<4;t++){const p=f.p[c][t];if(p>=0&&p<52&&fIndex(c,p)===fIndex(s,to)){f.p[c][t]=-2;hits.push([c,t])}}
 f.p[s][i]=to;if(f.p[s].every(p=>p===57))f.winner=s;
 if(n!==6)f.turn=(s+1)%4;
 f.dice=0;return {s,from,to,hits};
}
function fPass(f){f.turn=(f.turn+1)%4;f.dice=0}
function fPick(f,level){
 const c=fChoices(f,f.dice),s=f.turn;
 if(level==='easy')return c[Math.floor(Math.random()*c.length)];
 return c.map(i=>{const n=fLand(s,f.p[s][i],f.dice);let score=n===57?100:n===-1?28:n-f.p[s][i];
 if(level==='hard'&&n>=0&&n<52)for(let a=0;a<4;a++)if(a!==s)score+=f.p[a].filter(p=>p>=0&&p<52&&fIndex(a,p)===fIndex(s,n)).length*31;
 return [i,score]}).sort((a,b)=>b[1]-a[1])[0]?.[0]
}
return {gStart,gWin,gPlay,gPick,xStart,xShape,xMoves,xCheck,xResult,xPlay,xPick,track,rot,entries,shortcut,fStart,fChoices,fIndex,fLand,fMove,fPass,fPick};
})();
if(typeof module!=='undefined')module.exports=E;
