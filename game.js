// Paper Dive: the whole game, drawn on one canvas.

const c=document.querySelector('canvas'),g=c.getContext('2d');g.scale(2,2);
const W=360,H=600,ANGLES=[-1.3,-.65,0,.65,1.3];
let me=null,run=null; // whoever is logged in on BoredSquad, and its note that this dive started
let state='menu',p,walls,nextY,score=0,t=0,high=0,result='',endAt=0,trail=[],pops=[],clock=0;
const stars=Array.from({length:60},()=>[Math.random()*W,Math.random()*H,Math.random()*1.5+.5]);
const clouds=Array.from({length:7},(_,i)=>[Math.random()*W,i*110,.5+Math.random()*.8]);
function addWall(){
  const r=Math.random();
  // BoredSquad works out the most anyone could score from these gaps and the speeds in update().
  // If you change either, change solo.js there too.
  // openings tighten every 5 seconds, nearly closed at 250 s
  const f=Math.min(Math.floor(t/5)/50,1),squeeze=o=>o+(22-o)*f;
  let x,gap;
  if(r<.8){
    const open=squeeze(W*(.65-Math.random()*.2)-6),len=W-6-open;
    if(r<.4){x=len;gap=W-len}else{x=0;gap=W-len}
  }else{gap=squeeze(150);x=30+Math.random()*(W-60-gap)}
  walls.push({y:nextY,x,gap,done:false});
  nextY+=220-50*Math.min(t/100,1)+Math.random()*50;
}
function start(){note.textContent=hint;run=me&&site.start();state='play';score=0;t=0;p={x:W/2,y:0,i:2,a:0};walls=[];nextY=420;trail=[];pops=[]}
function steer(d){p.i=Math.max(0,Math.min(4,p.i+d));p.a=ANGLES[p.i]}
function end(){
  state='over';
  result=score>high?'New best!':'Crashed!';
  high=Math.max(high,score);endAt=performance.now();
  if(run&&score)save(run,score);
}
const note=document.getElementById('note'),hint=note.textContent;
async function save(started,points){
  const {run}=await started||{};
  const {best,record,problem}=run?await site.finish({run,score:points}):{problem:'This dive started without a connection to BoredSquad, so it wasn’t saved.'};
  if(best!=null)high=Math.max(high,best);
  if(problem||record)note.textContent=problem||`Your new best, ${best}, is on the leaderboard.`;
}
function update(dt){
  t+=dt;
  const s=110+230*Math.cos(p.a);
  p.x+=Math.sin(p.a)*s*dt;p.y+=Math.cos(p.a)*s*dt;
  trail.push([p.x,p.y]);if(trail.length>28)trail.shift();
  while(nextY<p.y+H)addWall();
  walls=walls.filter(w=>w.y>p.y-200);
  const sn=Math.sin(p.a),cs=Math.cos(p.a);
  for(const [u,v] of [[0,15],[-9,-11],[9,-11],[0,0]]){
    const x=p.x+u*cs+v*sn,y=p.y-u*sn+v*cs;
    if(x<6||x>W-6)return end();
    for(const w of walls)if(y>w.y&&y<w.y+16&&(x<w.x||x>w.x+w.gap))return end();
  }
  for(const w of walls)if(!w.done&&p.y-16>w.y+16){w.done=true;score++;pops.push({x:p.x,y:p.y,life:1})}
}
function mix(a,b,k){return'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*k))+')'}
const SKIES=[[[105,185,245],[220,242,255]],[[92,70,160],[255,160,110]],[[10,14,40],[48,52,110]]];
function text(s,y,size,color='#1d2b3a',x=W/2){g.fillStyle=color;g.font='800 '+size+'px ui-rounded,system-ui,sans-serif';g.textAlign='center';g.fillText(s,x,y)}
function panel(x,y,w,h,fill='#fffaf0f2'){g.save();g.shadowColor='#0005';g.shadowBlur=14;g.shadowOffsetY=5;g.fillStyle=fill;g.beginPath();g.roundRect(x,y,w,h,14);g.fill();g.restore()}
function shape(pts,fill){g.fillStyle=fill;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()}
function plane(x,y,a,k=1){
  g.save();g.translate(x,y);g.rotate(-a);g.scale(k,k);
  g.shadowColor='#0006';g.shadowBlur=8;g.shadowOffsetY=6;
  shape([[0,18],[-13,-14],[0,-7],[13,-14]],'#fff');
  g.shadowColor='transparent';
  shape([[0,18],[0,-7],[13,-14]],'#cfd9ea');
  shape([[0,18],[-3,-9],[0,-7],[3,-9]],'#e8574a');
  g.restore();
}
function bar(x,y,w){
  if(w<=0)return;
  g.save();g.shadowColor='#0005';g.shadowBlur=8;g.shadowOffsetY=6;
  g.fillStyle='#f2a93b';g.beginPath();g.roundRect(x,y,w,16,4);g.fill();g.restore();
  g.fillStyle='#ffd27a';g.fillRect(x+2,y+2,Math.max(0,w-4),4);
  g.fillStyle='#c9781f';for(let i=x+10;i<x+w-6;i+=16)g.fillRect(i,y+9,7,3);
}
function draw(){
  const k=p?Math.min(t/150,1):0,i=k<.5?0:1,m=k*2-i;
  const sky=g.createLinearGradient(0,0,0,H);
  for(let j=0;j<2;j++)sky.addColorStop(j,mix(SKIES[i][j],SKIES[i+1][j],m));
  g.fillStyle=sky;g.fillRect(0,0,W,H);
  const cam=p?p.y-150:clock*40;
  g.fillStyle='#fff';
  if(k>.5){g.globalAlpha=(k-.5)*2;for(const [x,y,r] of stars)g.fillRect(x,y,r,r)}
  g.globalAlpha=.45-.3*k;
  for(const [x,y,s] of clouds){
    const cy=(((y-cam*.3*s)%770)+770)%770-80;
    g.beginPath();for(const [dx,dy,r] of [[0,0,26],[28,-10,32],[60,2,22]])g.ellipse(x+dx*s-30,cy+dy*s,r*s,r*s*.7,0,0,7);g.fill();
  }
  g.globalAlpha=1;
  g.fillStyle='#24335a';g.fillRect(0,0,6,H);g.fillRect(W-6,0,6,H);
  if(p){
    for(const w of walls){const y=w.y-cam;bar(0,y,w.x);bar(w.x+w.gap,y,W-w.x-w.gap)}
    g.strokeStyle='#fff';g.lineWidth=2;
    for(let j=1;j<trail.length;j++){g.globalAlpha=j/trail.length*.6;g.beginPath();g.moveTo(trail[j-1][0],trail[j-1][1]-cam);g.lineTo(trail[j][0],trail[j][1]-cam);g.stroke()}
    g.globalAlpha=1;
    plane(p.x,150,p.a);
    for(const q of pops){g.globalAlpha=Math.max(0,q.life);text('+1',q.y-cam-30-(1-q.life)*30,18,'#fff',q.x)}
    g.globalAlpha=1;
    panel(14,12,96,34);text('★ '+score,35,18,'#1d2b3a',62);
    panel(W-110,12,96,34);text('Best '+Math.max(high,score),34,14,'#1d2b3a',W-62);
    panel(120,12,120,34);
    text(t>=250?'Max squeeze':'Squeeze in '+Math.ceil(5-t%5),28,11,'#1d2b3a',180);
    g.fillStyle='#e8574a';g.fillRect(132,35,96*(t>=250?1:t%5/5),5);
  }
  if(state==='menu'){
    panel(30,140,300,270);text('PAPER DIVE',190,34);
    plane(180,245,.65*Math.round(Math.sin(clock*2)),1.8);
    text('Dive fast to score more.',310,15);text('Gaps tighten every 5 seconds!',332,15,'#c0392b');
    panel(100,350,160,42,'#e8574a');text('Start (Space)',377,17,'#fff');
    if(high){panel(110,425,140,36);text('Your best: '+high,448,15)}
  }
  if(state==='over'){panel(40,200,280,190);text(result,240,24,'#c0392b');text(score,298,52);text('obstacles cleared',320,13);panel(100,335,160,40,'#e8574a');text('Retry (Space)',361,16,'#fff')}
  if(state==='pause'){panel(60,260,240,60);text('Paused · P or tap',296,18)}
}
addEventListener('keydown',e=>{
  if(e.target.closest?.('a'))return;
  const k=e.key.length===1?e.key.toLowerCase():e.key;
  if(k.startsWith('Arrow')||k===' ')e.preventDefault();
  if(e.repeat)return;
  if(state==='play'&&(k==='ArrowLeft'||k==='a'))steer(-1);
  else if(state==='play'&&(k==='ArrowRight'||k==='d'))steer(1);
  else if((state==='menu'||state==='over'&&performance.now()-endAt>300)&&(k===' '||k==='Enter'))start();
  else if(k==='p'&&(state==='play'||state==='pause'))state=state==='play'?'pause':'play';
});
c.addEventListener('pointerdown',e=>{
  const r=c.getBoundingClientRect(),k=Math.min(r.width/W,r.height/H);
  const x=(e.clientX-r.left-(r.width-W*k)/2)/k,y=(e.clientY-r.top-(r.height-H*k)/2)/k;
  if(state==='play')steer(x<W/2?-1:1);
  else if(state==='pause')state='play';
  else if(state==='menu'){if(y>345&&y<400)start()}
  else if(performance.now()-endAt>300&&y>330&&y<380)start();
});
addEventListener('blur',()=>{if(state==='play')state='pause'});
let last=performance.now();
(function loop(now){
  const dt=Math.min(.033,Math.max(0,((now||last)-last)/1000));last=now||last;clock+=dt;
  if(state==='play'){update(dt);for(const q of pops)q.life-=dt*1.5;pops=pops.filter(q=>q.life>0)}
  draw();requestAnimationFrame(loop);
})();

site.me().then(who=>{
  me=who;if(me)high=Math.max(high,me.best??0);
  if(!site.leaderboard)return;
  const $=id=>document.getElementById(id);
  $('account').hidden=false;$('who').textContent=me?`Playing as ${me.name}`:'';
  $('login').hidden=!!me;$('login').href=site.login;$('board').href=site.leaderboard;
});
