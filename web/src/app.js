function home(){
 part='home';
 const resume=readSaved();
 root.innerHTML='<section class="hero"><div class="hero-copy"><div class="eyebrow">'+R('第一站 · 棋盘营地','dì yī zhàn · qí pán yíng dì')+'</div><h1>'+R('今天玩什么棋？','jīn tiān wán shén me qí?')+'</h1><p>'+R('选个棋盘，出发吧！','xuǎn ge qí pán, chū fā ba!')+'</p></div>'+scenic+'</section><div class="section-title"><h2>'+R('选择游戏','xuǎn zé yóu xì')+'</h2><small><i class="dot"></i>'+R('三座小岛','sān zuò xiǎo dǎo')+'</small></div><div class="cards">'+Object.entries(games).map(([k,g])=>'<button type="button" class="card" data-game="'+k+'"><span class="art"><span class="tag">'+g.tag+'</span>'+art(k)+'</span><span class="caption"><span><strong>'+g.name+'</strong><small>'+g.desc+'</small></span><span class="arrow" aria-hidden="true">›</span></span></button>').join('')+'</div>'+(resume?'<div class="resume">'+button('resume',R('继续上局','jì xù shàng jú'),'primary')+'</div>':'');
}
const levels2={
 easy:[R('新手','xīn shǒu'),R('电脑好对付，也能看提示','diàn nǎo hǎo duì fu, yě néng kàn tí shì'),'🌱'],
 normal:[R('进阶','jìn jiē'),R('电脑会留意你的下一步','diàn nǎo huì liú yì nǐ de xià yí bù'),'🧭'],
 hard:[R('挑战','tiǎo zhàn'),R('电脑更会抓机会','diàn nǎo gèng huì zhuā jī huì'),'🏔']
};
const names={
 r:R('红方','hóng fāng'),b:R('黑方','hēi fāng'),w:R('白方','bái fāng'),
 0:R('红队','hóng duì'),1:R('黄队','huáng duì'),2:R('蓝队','lán duì'),3:R('绿队','lǜ duì')
};
const figures={rr:['车','jū'],rn:['马','mǎ'],re:['相','xiàng'],ra:['仕','shì'],rk:['帅','shuài'],rc:['炮','pào'],rp:['兵','bīng'],br:['车','jū'],bn:['马','mǎ'],be:['象','xiàng'],ba:['士','shì'],bk:['将','jiàng'],bc:['炮','pào'],bp:['卒','zú']};
const copy={
 gomoku:[
 ['十五路棋盘，黑先白后，轮流下一颗棋。','shí wǔ lù qí pán, hēi xiān bái hòu, lún liú xià yì kē qí.'],
 ['横、竖、斜连成五颗或更多就赢。没有禁手。','héng, shù, xié lián chéng wǔ kē huò gèng duō jiù yíng. méi yǒu jìn shǒu.'],
 ['下满还没分胜负，就和棋。','xià mǎn hái méi fēn shèng fù, jiù hé qí.']
 ],
 xiangqi:[
 ['红先黑后。车走直线，马走日，塞腿不能走。','hóng xiān hēi hòu. jū zǒu zhí xiàn, mǎ zǒu rì, sāi tuǐ bù néng zǒu.'],
 ['相象走田，不能过河，也不能塞象眼。仕士在九宫斜走一格。','xiàng xiàng zǒu tián, bù néng guò hé, yě bù néng sāi xiàng yǎn. shì shì zài jiǔ gōng xié zǒu yì gé.'],
 ['将帅在九宫直走一格，不可直接照面。炮吃子要隔一枚棋。','jiàng shuài zài jiǔ gōng zhí zǒu yì gé, bù kě zhí jiē zhào miàn. pào chī zǐ yào gé yì méi qí.'],
 ['兵卒向前一格，过河后也可横走，不能后退。','bīng zú xiàng qián yì gé, guò hé hòu yě kě héng zǒu, bù néng hòu tuì.'],
 ['不能让自己的将帅被将军。将死或无合法走法的一方输。','bù néng ràng zì jǐ de jiàng shuài bèi jiāng jūn. jiāng sǐ huò wú hé fǎ zǒu fǎ de yì fāng shū.'],
 ['家用判例：同一局面出现三次，单方长将判负，其余和棋。连续六十回合未吃子判和。','jiā yòng pàn lì: tóng yì jú miàn chū xiàn sān cì, dān fāng cháng jiāng pàn fù, qí yú hé qí. lián xù liù shí huí hé wèi chī zǐ pàn hé.']
 ],
 flight:[
 ['四队各四架。掷到六起飞，掷到六可以再掷。没棋可走就换队。','sì duì gè sì jià. zhì dào liù qǐ fēi, zhì dào liù kě yǐ zài zhì. méi qí kě zǒu jiù huàn duì.'],
 ['在外圈落到同色格，向前跳四格；到本队箭头起点，可飞捷径。','zài wài quān luò dào tóng sè gé, xiàng qián tiào sì gé; dào běn duì jiàn tóu qǐ diǎn, kě fēi jié jìng.'],
 ['同队可以叠放，落到对手所在的外圈格，对手回机场。','tóng duì kě yǐ dié fàng, luò dào duì shǒu suǒ zài de wài quān gé, duì shǒu huí jī chǎng.'],
 ['绕一圈进自己的归航线。多出的点数往回走，四架都到终点就赢。','rào yì quān jìn zì jǐ de guī háng xiàn. duō chū de diǎn shù wǎng huí zǒu, sì jià dōu dào zhōng diǎn jiù yíng.']
 ]
};
const homeText=R('返回选棋','fǎn huí xuǎn qí');
let game='gomoku',level='easy',mode='solo',part='home',message='',state={},selected=-1,hint=-1,rules=false,timer=null;
function readSaved(){try{return BQSession.decode(localStorage.getItem('bq-match-v1'))}catch{return null}}
function saveMatch(){try{if(state.winner!==null)localStorage.removeItem('bq-match-v1');
 else localStorage.setItem('bq-match-v1',BQSession.encode({game,level,mode,state}));}catch{}}
function restore(){const v=readSaved();if(!v)return;
 stop();({game,mode,level,state}=v);selected=-1;hint=-1;rules=false;message=R('继续上次的对局','jì xù shàng cì de duì jú');play();}
function stop(){clearTimeout(timer);timer=null}
function settings(focus){
 stop();part='setup';
 const g=games[game];
 root.innerHTML='<div class="setup">'+button('home','‹ '+homeText,'back')+'<div class="stage"><div class="icon" aria-hidden="true">'+g.icon+'</div><div><h1>'+g.name+'</h1><p>'+g.goal+'</p></div></div><div class="mode" role="group" aria-label="游玩方式"><button type="button" class="flat" data-mode="solo" aria-pressed="'+(mode==='solo')+'">'+R('和电脑玩','hé diàn nǎo wán')+'</button><button type="button" class="flat" data-mode="local" aria-pressed="'+(mode==='local')+'">'+(game==='flight'?R('同屏四人','tóng píng sì rén'):R('同屏两人','tóng píng liǎng rén'))+'</button></div><h2>'+R('选择难度','xuǎn zé nán dù')+'</h2><div class="choices" role="group" aria-label="选择难度">'+Object.entries(levels2).map(([k,[title,desc,icon]])=>'<button type="button" class="level" data-level="'+k+'" aria-pressed="'+(k===level)+'"><span class="disc" aria-hidden="true">'+icon+'</span><span><strong>'+title+'</strong><small>'+(mode==='local'?(k==='hard'?R('不显示提示','bù xiǎn shì tí shì'):k==='normal'?R('需要时看提示','xū yào shí kàn tí shì'):R('显示走法提示','xiǎn shì zǒu fǎ tí shì')):desc)+'</small></span><span class="pick" aria-hidden="true"></span></button>').join('')+'</div>'+button('start',R('开始对局','kāi shǐ duì jú')+' ›','primary full')+'</div>';
 if(focus)root.querySelector(focus)?.focus({preventScroll:true});
}
function human(){return mode==='local'||state.turn===(game==='gomoku'?'b':game==='xiangqi'?'r':2)}
function start(){
 stop();rules=false;selected=-1;hint=-1;message='';
 state=game==='gomoku'?E.gStart():game==='xiangqi'?E.xStart():E.fStart();
 if(game==='flight')state.turn=2;
 play();
}
const pal=['#cd4d4b','#e9c54b','#2884b3','#3d9763'],light=['#f8d3ca','#fce9a3','#c7e8f5','#ccebd8'];
const hang=[[78,2],[78,78],[2,78],[2,2]],apron=[[70,1.5],[98.5,70],[30,98.5],[1.5,30]];
const lane=(s,p)=>E.rot([50,12+6*(p-52)],s);
function planeSpot(s,k,p){const [x,y]=hang[s];return p===-2?[x+5+(k%2)*9,y+5+Math.floor(k/2)*9]:p===-1?apron[s]:p<52?E.track[E.fIndex(s,p)]:p<57?lane(s,p):E.rot([48+(k%2)*4,46-Math.floor(k/2)*2],s)}
const ar=(a,b)=>a[0]+','+a[1]+' '+b[0]+','+b[1];
function flightBoard(){
 const legal=!human()||!state.dice||state.winner!==null?[]:E.fChoices(state,state.dice);
 const visible=state.p.flatMap((pp,s)=>pp.map((p,k)=>({p,s,k,xy:planeSpot(s,k,p)})));
 const grouped={};
 visible.forEach(v=>{const key=v.xy.join(',');(grouped[key]??=[]).push(v)});
 const tokens=Object.values(grouped).flatMap(group=>group.map(({p,s,k,xy:[x,y]},i)=>{
   const can=s===state.turn&&legal.includes(k),stack=group.length>1;
   const n=stack?(i-(group.length-1)/2)*1.25:0;
   return '<button type="button" class="flight-plane'+(can?' allowed':'')+(p===57?' arrived':'')+'" style="--team:'+pal[s]+';left:'+x+'%;top:'+(y+n)+'%" data-plane="'+s+','+k+'" data-position="'+p+'" '+(!can?'disabled ':'')+'aria-label="'+['红','黄','蓝','绿'][s]+'队第 '+(k+1)+' 架">✈</button>';
 })).join('');
 let svg='<svg class="flight-art" aria-hidden="true" viewBox="0 0 100 100">';
 for(let s=0;s<4;s++){
  const [x,y]=hang[s];svg+='<g class="hangar"><rect x="'+x+'" y="'+y+'" width="20" height="20" rx="3" fill="'+light[s]+'" stroke="'+pal[s]+'" stroke-width=".6"/><path d="M'+(x+2)+' '+(y+10)+'h16M'+(x+10)+' '+(y+2)+'v16" stroke="'+pal[s]+'" opacity=".25"/></g>';
 }
 const arrowPath='M32 36 C44 36 56 36 68 36';
 for(let s=0;s<4;s++){
  const rotate=(s+2)%4*90;const color=pal[s];
  svg+='<g class="shortcut" transform="rotate('+rotate+' 50 50)"><path d="'+arrowPath+'" stroke="'+color+'" stroke-width=".65" stroke-dasharray="1.5 1.4" opacity=".74" fill="none"/><path d="M67 34.8l2 1.2-2 1.2z" fill="'+color+'"/></g>';
 }
 for(let i=0;i<52;i++){
  const a=E.track[i],b=E.track[(i+1)%52];
  svg+='<polyline points="'+ar(a,b)+'" stroke="'+pal[i%4]+'" stroke-width="5.7" stroke-linecap="round" fill="none"/>';
 }
 for(let s=0;s<4;s++){
  const points=Array.from({length:6},(_,i)=>lane(s,i+52));
  svg+='<g class="finish-lane"><polyline points="'+points.map(p=>p.join(',')).join(' ')+'" stroke="'+pal[s]+'" stroke-width="5.8" stroke-linecap="round" fill="none"/>';
  for(const [x,y] of points)svg+='<circle cx="'+x+'" cy="'+y+'" r="1.85" fill="#fff6d8" stroke="'+pal[s]+'" stroke-width=".3"/>';
  svg+='</g>';const [a,b]=apron[s];svg+='<circle cx="'+a+'" cy="'+b+'" r="2.15" fill="'+light[s]+'" stroke="'+pal[s]+'" stroke-width=".55"/>';
 }
 for(let i=0;i<52;i++){
  const [x,y]=E.track[i];
  svg+='<circle cx="'+x+'" cy="'+y+'" r="1.67" fill="#fff6d8" stroke="'+pal[i%4]+'" stroke-width=".3"/>';
 }
 for(let s=0;s<4;s++)svg+='<path d="M44 44 L56 44 L50 50Z" transform="rotate('+(s*90)+' 50 50)" fill="'+pal[s]+'" stroke="#fff6d8" stroke-width=".3"/>';
 return '<div class="board flight full-flight" data-board="flight">'+svg+'</svg>'+tokens+'</div>';
}
function xLines(){
  let d='',p='';
  for(let r=0;r<10;r++)d+='M.5 '+(r+.5)+'h8';
  for(let c=0;c<9;c++)d+=c===0||c===8?'M'+(c+.5)+' .5v9':'M'+(c+.5)+' .5v4m0 1v4';
  const palace=y=>'<path class="palace" d="M3.5 '+y+'l2 2m0 -2l-2 2"/>';
  for(const [r,c] of [[2,1],[2,7],[7,1],[7,7],[3,0],[3,2],[3,4],[3,6],[3,8],[6,0],[6,2],[6,4],[6,6],[6,8]])for(const a of [-1,1])if(c+a>=0&&c+a<9)for(const b of [-1,1])p+='M'+(c+.5+a*.10)+' '+(r+.5+b*.25)+'v'+(-b*.15)+'h'+(a*.15);
  return '<svg class="x-lines" aria-hidden="true" viewBox="0 0 9 10" preserveAspectRatio="none"><g stroke="#895d34" stroke-width=".034" fill="none"><path d="'+d+'"/>'+palace(.5)+palace(7.5)+'<path d="'+p+'" stroke-width=".025"/></g></svg><div class="x-river">'+R('楚河','chǔ hé')+'<span></span>'+R('汉界','hàn jiè')+'</div>';
}
function board(){
 if(game==='flight')return flightBoard();
 let moves=game==='xiangqi'&&selected>=0&&human()?E.xMoves(state.b,state.turn,selected).map(x=>x[1]):[];
 const dots=(game==='gomoku'?[48,56,112,168,176]:[]);
 const cells=state.b.map((p,i)=>{
   const at=[hint,...(level==='easy'?moves:[])].includes(i);
   const t=game==='gomoku'?p?'<span class="stone '+(p==='b'?'mine':'theirs')+'"></span>':dots.includes(i)?'<span class="star-point"></span>':'':p?'<span class="piece '+(p[0]==='r'?'red':'')+'">'+R(...figures[p])+'</span>':'';
   const col=game==='gomoku'?15:9;
   return '<button type="button" class="point '+(at?'hint ':'')+(state.last===i||state.last?.[1]===i?'last ':'')+'" '+(game==='gomoku'?'data-g':'data-x')+'="'+i+'" aria-pressed="'+(selected===i)+'" aria-label="'+(Math.floor(i/col)+1)+' 行 '+(i%col+1)+' 列'+(figures[p]?'，'+figures[p][0]:'')+'">'+t+'</button>';
 }).join('');
 return '<div class="board '+game+'" data-board="'+game+'">'+(game==='xiangqi'?xLines():'')+cells+'</div>';
}
function matchText(){
 if(state.winner==='draw')return R('和棋，再来一局吧！','hé qí, zài lái yì jú ba!');
 if(state.winner!==null)return names[state.winner]+' '+R('赢啦！','yíng la!');
 const base=names[state.turn]+' '+(human()?R('轮到你了','lún dào nǐ le'):R('电脑思考中','diàn nǎo sī kǎo zhōng'));
 return base+(game==='xiangqi'&&E.xCheck(state.b,state.turn)?' · '+R('被将军！','bèi jiāng jūn!'):'')+(message?' · '+message:'');
}
function play(){
 part='play';
 saveMatch();
 const available=game==='flight'&&human()&&state.winner===null&&!state.dice;
 const next=game==='flight'&&human()&&state.winner===null&&state.dice&&!E.fChoices(state,state.dice).length;
 const ctrl=available?button('roll',R('掷骰子','zhì tóu zi')+' ⚄','primary'):next?button('pass',R('下一队','xià yí duì'),'primary'):game!=='flight'&&level!=='hard'&&human()&&state.winner===null?button('hint',R('看提示','kàn tí shì'),'primary'):'';
 const flyChoices=game==='flight'&&human()&&state.dice&&state.winner===null?E.fChoices(state,state.dice):[];
 const select=flyChoices.length?'<div class="plane-pick" role="group" aria-label="选择飞机">'+flyChoices.map(i=>'<button type="button" class="flat" data-plane="'+state.turn+','+i+'">'+R(['一号机','二号机','三号机','四号机'][i],['yī hào jī','èr hào jī','sān hào jī','sì hào jī'][i])+'</button>').join('')+'</div>':'';
 const panel=rules?'<section class="rules"><h2>'+R('怎么玩','zěn me wán')+'</h2><ul>'+copy[game].map(v=>'<li>'+R(...v)+'</li>').join('')+'</ul></section>':'';
 root.innerHTML='<div class="play">'+button('home','‹ '+homeText,'back')+'<div class="playhead"><h1>'+games[game].name+'</h1><button data-action="rules" type="button" class="chip" aria-expanded="'+rules+'">'+R('怎么玩','zěn me wán')+'</button></div><div class="turn" role="status">'+matchText()+'</div>'+board()+select+'<div class="actionbar">'+ctrl+button('reset',R('重新来','chóng xīn lái'))+button('setup',R('换设置','huàn shè zhì'))+'</div>'+panel+'</div>';
 think();
}
const rolled=()=>1+Math.floor(Math.random()*6);
function roll(){
 state.dice=rolled();
 message=R('掷到','zhì dào')+' '+state.dice+' '+(E.fChoices(state,state.dice).length?R('，选一架飞机','xuǎn yí jià fēi jī'):R('，这轮不能走','zhè lún bù néng zǒu'));
}
function fly(i){
 const m=E.fMove(state,i,state.dice);if(!m)return;
 message=m.hits.length?R('对手回机场啦','duì shǒu huí jī chǎng la'):m.to===57?R('一架飞机已归航','yí jià fēi jī yǐ guī háng'):'';
}
function think(){
 stop();if(part!=='play'||state.winner!==null||human())return;
 timer=setTimeout(()=>{
   message='';hint=-1;selected=-1;
   if(game==='gomoku')E.gPlay(state,E.gPick(state,level));
   else if(game==='xiangqi'){const m=E.xPick(state,level);if(m)E.xPlay(state,...m);}
   else if(!state.dice)roll();
   else if(E.fChoices(state,state.dice).length)fly(E.fPick(state,level));
   else E.fPass(state);
   play();
 },game==='flight'?545:280);
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const {action,game:pick,level:diff,mode:kind,g,x,plane}=b.dataset;
 if(pick){game=pick;level='easy';mode='solo';settings();window.scrollTo(0,0);return;}
 if(diff){level=diff;settings('[data-level='+diff+']');return;}
 if(kind){mode=kind;settings('[data-mode='+kind+']');return;}
 if(action==='home'){stop();home();window.scrollTo(0,0);return;}
 if(action==='resume'){restore();window.scrollTo(0,0);return;}
 if(action==='setup'){settings();window.scrollTo(0,0);return;}
 if(action==='start'||action==='reset'){start();window.scrollTo(0,0);return;}
 if(action==='rules'){rules=!rules;play();if(rules)root.querySelector('.rules').scrollIntoView({block:'nearest'});return;}
 if(part!=='play'||!human()||state.winner!==null)return;
 if(g!==undefined&&E.gPlay(state,+g)){hint=-1;message='';play();}
 if(x!==undefined){
  const i=+x;
  if(state.b[i]?.[0]===state.turn){selected=i===selected?-1:i;hint=-1;message='';play();}
  else if(selected>=0){
   if(E.xPlay(state,selected,i)){selected=-1;hint=-1;message='';}
   else message=R('这里不能走','zhè lǐ bù néng zǒu');
   play();
  }
 }
 if(action==='roll'&&!state.dice){roll();play();}
 if(plane&&state.dice){const [s,i]=plane.split(',').map(Number);if(s===state.turn&&E.fChoices(state,state.dice).includes(i)){fly(i);play();}}
 if(action==='pass'&&state.dice&&!E.fChoices(state,state.dice).length){E.fPass(state);message='';play();}
 if(action==='hint'){
  if(game==='gomoku')hint=E.gPick(state,'hard');
  if(game==='xiangqi'){const m=selected>=0?E.xMoves(state.b,state.turn,selected)[0]:E.xPick(state,'normal');if(m)[selected,hint]=m;}
  message=R('试试亮起的位置','shì shi liàng qǐ de wèi zhi');play();
 }
});
home();
