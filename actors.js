// Shared puppet poses for the offline film and the live stage. Coordinates are the
// supplied 580x560 and 540x610 cel grids. Only the inner canvas is articulated.
(function(scope){
'use strict';
const TAU=2*Math.PI, rad=Math.PI/180;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
function oval(c,x,y,w,h,color,angle=0) {
  c.beginPath(); c.ellipse(x,y,w,h,angle,0,TAU); c.fillStyle=color; c.fill();
}
function stroke(c,color,width){c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.stroke()}
function pivot(c,x,y,r){c.translate(x,y);c.rotate(r);c.translate(-x,-y)}
function slice(c,img,x,y,w,h){c.drawImage(img,x,y,w,h,x,y,w,h)}
const grids={A:{w:580,h:560,x:259,y:545,leg:[196,269,343,432],neck:305},
             B:{w:540,h:610,x:300,y:595,leg:[207,291,375,486],neck:334}};
const states={A:{idle:'idle',show:'talk_closed',across:'point_bingo',you:'point_you',listen:'listen',jump:'jump'},
  B:{idle:'idle',show:'point_bluey',across:'point_bluey',you:'point_you',listen:'listen',jump:'cheer'}};
function pupil(c,x,y,rx,ry,dx,dy,brown){
  oval(c,x,y,rx+2.2,ry+1.8,'#fffefd');
  oval(c,x+dx,y+dy,rx,ry,brown?'#362314':'#08090f');
}
function face(c,G,who,a,t,pose){
  const b=who==='B',prefix=b?'bingo_':'bluey_', idle=G[prefix+'idle'];
  const blink=((t+(b?1.13:.26))%(b?3.47:4.23))<.127 || a.closed;
  const dx=clamp(a.dx||0,-1,1),dy=clamp(a.dy||0,-1,1);
  if(blink) {
    if(b) slice(c,G.bingo_idle_blink,201,157,178,121);
    else slice(c,G.bluey_idle_blink,204,147,142,103);
  } else if(b){
    pupil(c,310,199,12.4,20.7,8+dx*8,9+dy*11,true);
    c.save();c.beginPath();c.moveTo(220,221);c.lineTo(270,214);c.lineTo(269,170);c.lineTo(220,170);c.clip();
    pupil(c,253,193,10,18.7,dx*5-6,dy*9+1,true);c.restore();
  }else{
    pupil(c,253,196,10,17.6,dx*10-2,dy*16,false);
    c.save();c.beginPath();c.rect(296,157,34,36);c.clip();
    pupil(c,311,192,8,17,dx*6+2,dy*10-5,false);c.restore();
  }
  // Use the closed muzzle for all poses, then composite the appropriate
  // speaking cel. Rounded lips live on the muzzle, away from the old smile.
  const v=a.mouth||0;
  if(pose==='you'&&!b) slice(c,idle,230,252,120,78);
  if(pose==='you'&&b) slice(c,idle,223,279,98,60);
  if(v>.16&&!a.ooo){
    if(b) slice(c,v>.54?G.bingo_talk_open:G.bingo_talk_mid,220,278,102,61);
    else if(v>.52) slice(c,G.bluey_idle_open,230,253,104,79);
    else{
      c.beginPath();c.moveTo(265,264);c.quadraticCurveTo(280,294,310,290);c.quadraticCurveTo(276,302,265,264);c.fillStyle='#522b27';c.fill();
    }
  }else if((a.ooo&&v>.08)||a.wow||a.sad){
    const x=b?274:281, y=b?302:276;
    c.save();
    if(b){
      c.beginPath();c.moveTo(245,286);c.lineTo(327,282);c.lineTo(322,311);c.lineTo(294,318);c.lineTo(245,318);c.closePath();c.fillStyle='#fff8dc';c.fill();
    }else{
      c.beginPath();c.moveTo(246,261);c.lineTo(309,256);c.lineTo(317,287);c.lineTo(301,294);c.lineTo(259,288);c.lineTo(246,281);c.closePath();c.fillStyle='#f0ce7a';c.fill();
    }
    if(a.sad) {
      c.beginPath();c.moveTo(x-12,y+6);c.quadraticCurveTo(x,y-5,x+12,y+6);stroke(c,b?'#ac9155':'#82602d',3.4);
    } else {
      const r=10+v*6; oval(c,x,y,r,r*1.08,'#542f2c');oval(c,x,y+r*.48,r*.63,r*.34,'#ef8179');
    }
    c.restore();
  }
}
function actor(c,G,who,a,t) {
  const b=who==='B', g=grids[who], prefix=b?'bingo_':'bluey_',pose=a.pose||'idle';
  const img=G[prefix+states[who][pose]];
  const phase=(a.stride||0)*TAU, walk=a.walk||0,step=Math.sin(phase)*walk, lean=a.lean||0;
  const dip=(a.dip||0)*25;
  c.save();
  c.translate(a.x,a.y-(a.lift||0)); c.scale(a.scale*(a.flip?-1:1),a.scale);
  c.translate(-g.x,-g.y);
  if(pose==='jump'){pivot(c,g.x,g.y-280,lean*rad);c.drawImage(img,0,0);c.restore();return}
  const [left,mid,right,hip]=g.leg;
  // A step has a planted foot, a passing foot and a lifted heel. The ground
  // plane stays put. Movement is rotation around each hip, never a squash.
  for(let i=0;i<2;i++){
    const sign=i?1:-1, x=i?mid:left,width=i?right-mid:mid-left;
    c.save();
    c.translate(0,-Math.max(0,Math.cos(phase)*sign)*32*walk);
    pivot(c,x+width/2,hip,sign*(step*.31-(a.dip||0)*.33));
    slice(c,img,x,hip-12,width,g.h-hip+12);
    c.restore();
  }
  c.save();
  const lift=Math.abs(step)*5;
  c.translate(0,dip-lift);
  pivot(c,g.x,hip,(lean+step*3.7+Math.sin(t*2.4+(b?1:0))*1.0)*rad);
  // Tail is independent of the shins.
  c.save();
  const tx=b?right:left,ty=b?458:409;
  pivot(c,tx,ty+(b?20:35),.022*Math.sin(5*t+(b?1.1:0)));
  if(b) slice(c,img,right,hip,g.w-right,g.h-hip);
  else slice(c,img,0,hip,left,g.h-hip);
  c.restore();
  const neck=g.neck;
  // Keep each raised arm intact when turning the head. The neck overlap is
  // clipped to the torso, so a rotating ear never duplicates a paw.
  const x0=b?184:152, x1=b?426:353;
  slice(c,img,x0,neck-20,x1-x0,hip-neck+30);
  slice(c,img,0,0,x0,hip+9);
  if(b) slice(c,img,x1,0,g.w-x1,hip+9);
  else {
    slice(c,img,392,0,g.w-392,hip+9);
    slice(c,img,x1,295,392-x1,hip-286);
  }
  if(b && pose==='you') {
    // The supplied pointing cel has a second wrist left over on the chest.
    c.beginPath();c.moveTo(200,324);c.lineTo(236,324);c.lineTo(263,347);c.lineTo(265,369);c.lineTo(198,411);c.closePath();
    c.fillStyle='#f9b576';c.fill();
  }
  c.save();pivot(c,g.x,neck-13,(a.tilt||0)*rad+Math.sin(t*2.6+(b?2:0))*.014);
  c.save();
  c.beginPath();
  if(b){
    c.moveTo(184,0);c.lineTo(426,0);c.lineTo(426,neck+5);c.lineTo(184,neck+5);
  }else{
    c.moveTo(152,0);c.lineTo(392,0);c.lineTo(392,253);c.lineTo(353,298);
    c.lineTo(353,neck+5);c.lineTo(152,neck+5);
  }
  c.closePath();c.clip();
  slice(c,img,0,0,g.w,neck+8);c.restore();
  face(c,G,who,a,t,pose);
  c.restore();
  c.restore();c.restore();
}
function shadow(c,a){
  const h=clamp((a.lift||0)/210);
  oval(c,a.x,a.y-1,(148-h*61)*a.scale,17*a.scale,'rgba(94,59,52,'+(.20-.14*h)+')');
  oval(c,a.x,a.y-1,(105-h*43)*a.scale,11*a.scale,'rgba(94,59,52,'+(.11-.1*h)+')');
}
function balloon(c,G,p,t) {
  if(!p||p.size<=0)return;
  c.save();c.translate(p.x,p.y);c.scale(p.size,p.size);
  c.rotate((p.roll||0)*rad+.04*Math.sin(3*t));
  const k=p.squish||0;
  c.scale(1+k*.155,1-k*.14);
  c.beginPath();c.moveTo(4,154);c.bezierCurveTo(-29+Math.sin(3*t)*17,207,38+Math.sin(3*t)*36,235,Math.sin(2.2*t)*53,283);
  stroke(c,'rgba(123,90,66,.76)',3);
  c.drawImage(G.balloon_red,0,0,239,305,-119,-136,239,305);
  c.restore();
}
function fan(c,G,speed,t){
  c.drawImage(G.fan_retro,192,235,137,222);
  if(!speed)return;
  c.save();c.translate(249,317);c.rotate(t*speed*14);
  for(let i=0;i<3;i++){c.rotate(TAU/3);oval(c,2,-32,16,21,'rgba(214,255,246,.55)',.32)}
  c.restore();
  for(let i=0;i<4;i++){
    const f=(t*speed+i*.22)%1; c.save();c.globalAlpha=Math.sin(f*Math.PI)*.72;
    const x=325+f*258,y=285+24*i-48*f;
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+68,y+23,x+117,y-14);stroke(c,'white',4);c.restore();
  }
}
function motes(c,t,wind=0){
  for(let j=0;j<20;j++){
    const x=(j*119+55+21*Math.sin(j+t*.52)+t*wind*38)%1280;
    const y=88+(j*37+5000-t*6+Math.sin(t+j)*6)%480;
    oval(c,x,y,j%3+1.5,j%3+1.5,'rgba(255,253,219,.52)');
  }
}
function leaf(c,x,y,t,s=1){
  c.save();c.translate(x,y);c.rotate(.32*Math.sin(2.6*t)+.5);c.scale(s,s);
  c.beginPath();c.moveTo(-38,1);c.quadraticCurveTo(-2,-40,41,0);c.quadraticCurveTo(-3,43,-38,1);c.fillStyle='#9ac758';c.fill();stroke(c,'#598b43',2);
  c.beginPath();c.moveTo(-48,1);c.lineTo(21,0);stroke(c,'#628946',2.6);c.restore();
}
scope.Puppets={actor,shadow,balloon,fan,motes,leaf,oval,grids,stroke,clamp};
})(typeof window==='undefined'?globalThis:window);
