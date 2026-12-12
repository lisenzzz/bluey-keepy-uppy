// One timeline, two outputs. Render at fixed time for H.264, or hold a scene
// and let the two puppets respond in the native stage with locked foot planes.
(function(scope){
'use strict';
const P=scope.Puppets,{oval,stroke,clamp}=P, PI=Math.PI;
const ease=k=>.5-.5*Math.cos(PI*clamp(k));
const mix=(a,b,p)=>a+(b-a)*p;
const lengths=[50,55,55,55,50,55,55,45];
const files=['sofa','nose','blue','up','fan','wind','pop','play'];
const actions=['find','b','balloon','tap','fan','p','pop','end'];
const assets=['bg_sunny','bg_windy','bg_yard','bg_deck','fan_retro','balloon_red',
  ...['bluey_idle','bluey_talk_closed','bluey_point_bingo','bluey_point_you','bluey_listen','bluey_jump','bluey_idle_open','bluey_idle_blink'],
  ...['bingo_idle','bingo_idle_blink','bingo_talk_open','bingo_talk_mid','bingo_point_bluey','bingo_point_you','bingo_listen','bingo_cheer']];
const urls=Object.fromEntries(assets.map(k=>[k,'assets/'+(k.startsWith('bg_')?k+'.jpg':'sprites/'+k+'.png')]));
// Shots use an optical centre, start magnification, end magnification and pan.
// The camera always returns to scale one before a live hand-off.
const shots=[
 [[0,640,360,1,1.07],[8,646,567,2.2,2.02,106],[13.2,873,347,1.38,1.48],[18,640,360,1.08,1.1,-8],[23,483,403,1.18,1.1],[30,655,365,1.05,1.1],[36.8,951,302,1.63,1.45,-82],[42,640,360,1.07,1]],
 [[0,640,360,1,1.12],[7.6,752,315,1.4,1.5],[16,847,343,1.88,1.74,-45],[24,564,346,1.5,1.4],[30,440,305,1.87,1.7],[38,640,356,1.12,1],[44.2,630,355,1.53,1.44],[50,640,360,1,1]],
 [[0,640,360,1,1.13],[3.7,613,570,2.05,2.36],[8.7,449,372,1.14,1.08],[14,626,386,1.16,1.05],[18.9,635,252,1.67,1.85],[24,853,313,1.62,1.56],[28.9,612,402,1.15,1.05],[33.8,842,326,1.85,1.7],[39,641,350,1.1,1.22],[44,641,348,1.05,1.03],[49,640,360,1.05,1]],
 [[0,640,360,1,1.03],[6.3,602,236,1.55,1.47,90],[10,640,360,1.1,1],[14.2,578,380,1.14,1.16,18],[19.5,640,360,1,1.04],[26,693,274,1.16,1.1,-30],[32,640,360,1,1.07],[37,654,339,1.08,1.03],[42,697,352,1.18,1.04],[47.8,640,360,1,1]],
 [[0,640,360,1,1.03],[5,688,219,1.36,1.28],[9.8,640,360,1.06,1],[14,841,375,1.75,1.83],[19.5,430,329,1.62,1.79],[24,285,360,2,2.18],[28.6,594,365,1.1,1.07],[33.5,827,350,1.68,1.54],[38,595,360,1.08,1.04],[44,640,360,1,1]],
 [[0,640,360,1,1.07],[3,317,353,1.85,1.68],[7,641,360,1,1.04],[12,600,301,1.23,1.52,40],[17.2,640,360,1,1.06],[23,745,363,1.19,1.07,86],[28.8,640,360,1,1.05],[33.6,405,251,1.42,1.55],[38,668,337,1.25,1.41],[44,502,353,1.55,1.43],[49.7,640,360,1.03,1]],
 [[0,640,360,1,1.04],[4,631,256,1.38,1.6],[10,482,306,1.25,1.12],[15,372,234,1.75,1.53],[19.4,643,360,1,1.08],[25,458,370,1.39,1.28,128],[28.6,640,360,1,1.03],[32.3,656,523,1.9,2.1],[36.1,824,356,1.85,1.83],[40,454,328,1.64,1.87],[44,743,367,1.39,1.3],[49,640,360,1.02,1]],
 [[0,640,360,1,1.1],[3.6,798,342,1.55,1.58],[8,425,302,1.65,1.88],[13,640,360,1,1.08],[19,645,318,1.04,1.01],[25.6,651,350,1.06,1.02],[32.5,638,348,1.25,1.31],[37,640,360,1.03,1],[41,645,346,1.02,1]]
];
function sample(keys,t,mode){
  let i=0;while(keys[i+1] && keys[i+1][0]<=t)i++;
  const a=keys[i], b=keys[i+1]||a,u=clamp((t-a[0])/(b[0]-a[0]||1));
  const p=ease(u);
  if(mode==='flight' && a!==b){
    const fall=(b[2]>a[2]+72),rise=(b[2]<a[2]-72);
    const v=fall?u*(.55+.45*u):rise?1-Math.pow(1-u,1.85):p;
    return [mix(a[1],b[1],u),mix(a[2],b[2],v),mix(a[3]??.63,b[3]??.63,p)];
  }
  return a.slice(1).map((n,j)=>mix(n,b[j+1],p));
}
const flights=[
 [[0,1050,524,.44],[13,1050,524,.44],[14.4,1050,295,.55],[16.4,1050,482,.55],[20,1050,482,.55],[21.6,1040,318,.56],[23.3,1040,480,.56],[37,1020,480,.56],[39.8,1020,290,.57],[42.5,1010,395,.57],[46,1030,236,.62],[50,1030,236,.62]],
 [[0,1030,236,.62],[2.5,856,141],[7,635,235],[11,608,245],[14.2,690,154],[18,745,218],[20.6,759,367],[23,618,223],[26,730,305],[30,600,219],[34.4,537,341],[37,708,173],[40.8,678,270],[43.5,622,183],[49,640,211,.56],[55,640,211,.56]],
 [[0,640,211,.56],[4,891,115,.49],[11,1001,144,.49],[16,695,260,.61],[18,585,299,.63],[22,622,193,.73],[28,675,230,.66],[33,614,357,.68],[37,677,226,.71],[43,631,184,.68],[48,645,258,.65],[52,640,218,.64],[55,640,218,.64]],
 [[0,640,218,.64],[1.4,624,251],[3,500,140],[5,610,195],[7,712,117],[10,745,150],[14,617,339],[18,601,441],[19.9,627,403],[21.4,715,145],[24,741,239],[26.2,628,115],[31,564,135],[34,632,245],[39.1,624,175],[41,766,125],[44,845,218],[47,690,332],[51,640,438],[55,640,438]],
 [[0,640,438],[1.1,646,185],[3,828,135],[6,690,114],[9,604,230],[12,661,436],[16,679,253],[21,695,214],[27,765,243],[33,662,184],[39,683,241],[45,725,284],[50,725,284]],
 [[0,725,284],[3,782,186],[7,1070,127],[11,774,153],[15,660,202,.38],[17.2,650,283,.31],[17.21,232,212,.57],[20,665,112],[25,982,144],[28.8,1260,102,.46],[28.81,245,146,.41],[34,545,140,.39],[41,858,119,.39],[48,983,131,.4],[55,974,119,.36]],
 [[0,974,119,.36],[6,773,120,.43],[11,433,131,.52],[15,221,157,.58],[18.8,566,160],[22,672,146],[25,587,182],[27,582,143],[29,686,219],[31.5,607,353],[35.21,662,526],[35.22,662,526,0],[55,662,526,0]],null
];
const blocking=[
 [[0,318,928],[6,411,850],[11,293,728],[14,301,769],[17,443,766],[25,392,832],[30,335,838],[37,363,864],[39.8,389,817],[44,318,796]],
 [[0,318,796],[4,394,828],[10,378,923],[14,404,962],[18,330,873],[23.2,412,962],[28,326,905],[34,380,912],[39,437,851],[46,356,918]],
 [[0,356,918],[4,408,830],[10,397,852],[15,318,980],[20,384,887],[28,337,936],[33,417,834],[39,294,937],[43,318,901],[48,356,918]],
 [[0,356,918],[1.25,310,803],[4.7,386,948],[8,481,989],[12,322,858],[16.8,371,863],[20,349,950],[23.9,479,919],[29,337,834],[34,470,888],[38.7,389,887],[41,574,970],[45,389,1003],[49,330,823],[52,362,919]],
 [[0,362,919],[2,464,914],[8,368,922],[12,437,857],[15,429,890],[21,356,918],[27,488,945],[32,448,928],[38,493,923],[43,515,974],[47,500,948]],
 [[0,500,948],[4,437,913],[9,614,880],[12,454,949],[16,548,794],[17.21,210,518],[20,430,784],[24,581,964],[27.6,1029,1366],[28.8,1343,1638],[28.81,380,769],[32,291,626],[36,470,830],[42,304,937],[48,355,925]],
 [[0,355,925],[5,424,895],[10,296,783],[15,438,806],[18,352,700],[22,470,888],[25,365,844],[28,548,943],[32,329,953],[36,423,886],[39,372,913],[45,409,839],[50,355,925]],
 [[0,355,925],[6,436,824],[10,350,913],[14,450,845],[18,370,850],[21,519,941],[25,352,892],[30,449,803],[34,378,864],[37,417,923],[39,431,870],[42,477,817]]
];
const hits=[[],[20.6,34.4,40.8],[],[1.4,5,19.9,24,39.1],[1.1],[2],[25.0],[]];
function state(index,time,lines=[]){
  const t=Math.min(time,lengths[index]), n=index+1, last=t>lengths[index]-2;
  let bg=n>6||n===6&&t>=28.8?'yard':n===6&&t>=17.2?'deck':n===6?'windy':'sunny';
  const wind=n===6?(bg==='windy'?1:bg==='deck'?.7:.12):0;
  const f=flights[index],pt=f&&sample(f,t,'flight');
  const ball=pt&&{x:pt[0]+Math.sin(t*1.8)*5,y:pt[1]+5*Math.cos(t*2.2),size:pt[2],roll:4*Math.sin(t*1.5),squish:0};
  const d=blocking[index],positions=sample(d,t),prev=sample(d,t-.12),next=sample(d,t+.12);
  function make(i){
    const velocity=(next[i]-prev[i])/.24;
    let walk=clamp((Math.abs(velocity)-4)/54);
    const scale=(i?.735:.9)*(bg==='deck'?.87:1);
    const x=positions[i];
    return {x,y:bg==='deck'?654:635,scale,pose:'idle',walk,stride:t*1.91+i*.5,lean:walk*3,dip:0,lift:0,tilt:0,mouth:0};
  }
  const A=make(0),B=make(1);
  let tx=ball?.x??640,ty=ball?.y??250;
  const only=(from,to)=>t>=from&&t<to;
  const show=(p,from,to)=>{if(only(from,to))p.pose='show'};
  const bend=(p,from,to)=>{if(only(from,to)){p.dip=Math.sin(PI*(t-from)/(to-from));p.lean+=9*p.dip}};
  function jump(p,at,h=96,span=1){
    let k=(t-at)*2/span;
    if(k>=-1.72&&k<-1){p.dip=Math.sin((k+1.72)*PI/.72);p.lean=p.dip*9}
    if(Math.abs(k)<=1){p.pose='jump';p.lift=(1-k*k)*h;p.lean=k*4}
    if(k>1&&k<1.55){p.dip=.65*Math.sin((k-1)*PI/.55)}
  }
  let car=null,block=null,leaf=null,burst=null;
  if(n===1){
    const [x]=sample([[0,529],[4,552],[6,541],[9,601],[11,503],[13,524],[21,506]],t);
    car=[x,682];block=[678,680,'gold'];
    if(t<13||only(22.4,37)){tx=t>30?692:x;ty=598}
    bend(B,0,5);bend(A,4,8);bend(B,8,13);show(A,5,8);show(A,22,26);show(A,31,35);
    if(only(15,22)||t>37)B.flip=true;
    if(only(27,30)||only(35.6,37.2))B.lean=7*Math.sin(12*t);
    if(t>=40)A.pose='across';
    B.wow=only(14,15.5)||only(38.5,39.5);
  } else if(n===2){
    show(A,4.8,9);show(B,0,3);show(A,25,27);
    for(const [p,at] of [[B,20.6],[A,34.4]]){
      const k=t-at;
      if(k>-.2&&k<1){p.lean=-9*Math.sin(Math.PI*(k+.2)/1.2);p.closed=k<.23;p.wow=true}
    }
    jump(B,40.8,58); if(t>44){tx=642;ty=324;A.tilt=-3;B.tilt=5}
  } else if(n===3){
    block=[613,644,'blue'];
    if(t<14||only(29,32)){tx=613;ty=595}
    show(A,.3,4);show(B,5.2,8);show(A,9,12.8);bend(A,1.1,5);bend(B,6,11.7);
    A.wow=only(15.5,17);B.wow=only(14.5,16.3);show(A,18.3,23);show(B,24,26.8);
    show(A,29,31.5);if(only(34.6,36.3))B.lean=5*Math.sin(t*12);
    jump(B,41.2,43);show(A,39,44.3);show(B,44.4,47);show(A,49,51.8);
  } else if(n===4){
    jump(B,1.4,79);jump(A,5,83);bend(A,13.8,20.6);
    if(only(17,20.2)) A.pose='across';
    jump(B,24,99);jump(A,39.1,94);jump(B,46.3,67);jump(B,48.4,29);
    show(A,27,31);show(A,51,55.1);B.wow=only(14,16.4)||only(49,51);
  } else if(n===5){
    jump(A,1.05,87);jump(B,5.7,48);bend(B,13,18);bend(A,10,13);
    if(t>21){tx=250;ty=305;A.flip=true}
    show(A,27,32);show(B,33,36);show(A,38,42);if(t>=44) A.pose='across';
  } else if(n===6){
    A.flip=t<4;B.flip=only(7,11)||only(17.2,28.8);
    if(only(17.2,28.8)){jump(A,20.7,77);jump(B,24.3,66)}
    if(only(28.8,34))A.flip=true;
    show(A,4.5,7.6);show(B,28.9,32);show(A,33,36);
    if(t>=37){
      const [x,y]=sample([[37,327,60],[40,645,364],[44,543,399],[47,690,345],[50,643,365]],t);
      leaf=[x,y];tx=x;ty=y;A.ooo=only(44,47);B.ooo=t>=49;
    }
  } else if(n===7){
    if(t<9)leaf=[642+255*Math.sin(t*.58),365-t*52];
    if(t<5){tx=leaf[0];ty=leaf[1]}
    show(B,9,12.5);if(only(12,17))A.flip=true;
    show(B,14.2,17.4);jump(A,25,76);jump(B,28,57);
    if(t>=35.22){
      burst=[662,526,t-35.22];tx=662;ty=526;
      A.wow=B.wow=only(35.22,37.5);A.closed=B.closed=only(35.22,35.46);
      if(only(38.7,48)){B.sad=true;A.sad=t<40||t>42;A.lean=4;B.lean=-6}
      if(t>49){tx=640;ty=345}
    }
  } else {
    tx=A.x;ty=320-A.lift;
    if(t<5.3){B.sad=true;A.sad=true;tx=639;ty=575}
    if(only(5.8,9.4))A.pose='show';
    if(only(10,13.4))A.wow=true;
    if(t>12){jump(A,15,116,2);jump(A,19.8,66,1.4);jump(A,23,154,2.5);jump(A,26.9,120,2.1);bend(A,28.8,32.2);
      ty=340-A.lift; if(only(26,32)) B.pose='across';
      if(t>=33){tx=B.x;ty=294;A.pose='across'}
      jump(B,37.5,77);jump(B,40,129,1.5);jump(A,42.5,70);jump(B,42.5,70);
      if(t>=43.6){A.pose='show';B.pose='show';A.tilt=5;B.tilt=-5}
    }
  }
  for(const at of hits[index]) ball.squish=Math.max(ball.squish,1-clamp(Math.abs(t-at)*4.6));
  for(const [p,id] of [[A,'A'],[B,'B']]){
    const dx=(p.flip?-1:1)*(tx-p.x);
    p.dx=clamp(dx/225,-1,1);p.dy=clamp((ty-(p.y-339*p.scale-p.lift))/175,-1,1);
    p.tilt+=(id==='B'?-1:1)*p.dy*4.8;
    const line=lines.find(l=>l[1]===id && l[0]<=t&&t<l[0]+l[4]);
    if(line){p.mouth=Number(line[5][Math.floor((t-line[0])*30)]||0)/9;p.ooo=p.ooo||['oh','ohno','ooh','whoosh','blow','no','nono'].includes(line[2]);p.tilt+=Math.sin((t-line[0])*6)*2.2;p.sad=false}
    if(last&&n!==8){p.walk=0;p.lean=0}
  }
  const list=shots[index];let j=0;while(list[j+1]&&t>=list[j+1][0])j++;
  let [start,cx,cy,z,z2,pan=0]=list[j];
  const prog=ease((t-start)/((list[j+1]?.[0]||lengths[index])-start));
  const scale=mix(z,z2,prog);cx=clamp(cx+prog*pan,640/scale,1280-640/scale);cy=clamp(cy,360/scale,720-360/scale);
  // Keep the balloon inside the top edge in the moving lens.
  const inspectBlock=n===3&&only(3.7,8.7);
  if(ball&&ball.size&&n!==1&&!inspectBlock)cy=Math.max(360/scale,Math.min(cy,ball.y-136*ball.size-11+360/scale));
  return {n,t,bg,wind,A,B,ball,car,block,leaf,burst,fan:n===5||n===6&&bg==='windy',camera:[cx,cy,scale]};
}
function props(c,S) {
  if(S.block) {
    const [x,y,color]=S.block;
    c.save();c.translate(x,y);oval(c,0,1,69,10,'#67453039');
    // Let the object on the rug answer the spoken colour with a little rocking motion.
    if(color==='blue'&&S.n===3){
      for(const beat of [5.83,11.2]){
        const u=clamp((S.t-beat)/1.28);
        if(u<=0||u>=1)continue;
        const a=.22*Math.sin(2*Math.PI*u)*(1-u),side=a>0?24:-58;
        c.translate(side,0);c.rotate(a);c.translate(-side,0);
        c.save();c.globalAlpha=Math.sin(Math.PI*u);
        for(let k=0;k<3;k++){
          const ang=-.86+k*.74;
          c.beginPath();c.moveTo(-10+82*Math.sin(ang),-63-76*Math.cos(ang));
          c.lineTo(-10+(96+u*14)*Math.sin(ang),-63-(87+u*14)*Math.cos(ang));
          stroke(c,'#fff9cc',6);
        }
        c.restore();
      }
    }
    const box=([[a,b],[d,e],[f,g],[h,i]],col)=>{
      c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.lineTo(f,g);c.lineTo(h,i);c.closePath();c.fillStyle=col;c.fill();
      stroke(c,color==='blue'?'#295e8d':'#bc7333',3);
    };
    const blue=color==='blue';
    box([[-58,-86],[24,-81],[24,0],[-58,-5]],blue?'#64bafa':'#ffdb53');
    box([[24,-81],[54,-97],[54,-14],[24,0]],blue?'#3a89cd':'#efb136');
    box([[-58,-86],[-29,-102],[54,-97],[24,-81]],blue?'#aae3ff':'#fff395');
    c.restore();
  }
  if(S.car){
    const [x,y]=S.car;
    c.save();c.translate(x,y);oval(c,0,0,96,12,'#67453043');
    c.beginPath();c.moveTo(-79,-20);c.bezierCurveTo(-89,-65,-66,-56,-52,-59);c.bezierCurveTo(-22,-114,31,-106,49,-61);
    c.bezierCurveTo(85,-62,90,-40,81,-21);c.closePath();c.fillStyle='#50bafa';c.fill();stroke(c,'#315783',4);
    c.beginPath();c.moveTo(-36,-62);c.quadraticCurveTo(0,-115,34,-61);c.closePath();c.fillStyle='#ebffff';c.fill();stroke(c,'#315783',3);
    for(const x of [-51,51]){oval(c,x,-19,21,21,'#283e60');oval(c,x,-19,10,10,'#b4eafa')}
    oval(c,-74,-44,8,8,'#ffe59a');c.restore();
  }
}
function backdrop(c,G,S){
  const {n,t,bg,wind}=S;
  const img=G['bg_'+bg];
  c.drawImage(img,0,0,1280,720);
  if(G['soft_'+bg] && S.camera[2]>1.22 && n!==1){
    c.save();c.globalAlpha=clamp((S.camera[2]-1.22)*2.15)*.92;
    c.drawImage(G['soft_'+bg],0,0);c.restore();
  }
  // Separate curtain movement on the windy take, feathered at the tieback.
  if(bg==='windy'){
    for(const [x,w] of [[376,199],[834,173]]){
      for(let y=220;y<397;y+=2){
        const offset=(y-220)/177,dx=Math.sin(t*3.7+offset*2)*7*offset;
        c.drawImage(img,x*1.05,y*1.05,w*1.05,2.1,x+dx,y,w,2);
      }
    }
  }
  if(n===1&&S.ball){
    P.balloon(c,G,S.ball,t);
    // Occlude the balloon with the back of the sofa.
    c.save();c.beginPath();c.moveTo(864,720);c.lineTo(864,440);c.lineTo(912,405);c.quadraticCurveTo(927,371,979,378);c.lineTo(1114,396);c.lineTo(1250,454);c.lineTo(1280,720);c.closePath();c.clip();c.drawImage(img,0,0,1280,720);c.restore();
  }
  if(bg==='sunny'||bg==='windy'){
    const a=.068+.021*Math.sin(t);
    for(const [x,w] of [[552,48],[622,118],[804,57]]){
      c.beginPath();c.moveTo(x,190);c.lineTo(x+w,190);c.lineTo(x+w-185,688);c.lineTo(x-244,688);c.closePath();c.fillStyle='rgba(255,254,208,'+a+')';c.fill();
    }
  }
  P.motes(c,t,wind);
  if(S.fan) P.fan(c,G,wind,t);
  if(wind)for(let j=0;j<6;j++) P.leaf(c,324+((t*167+j*175)%1100),248+Math.sin(t*3+j*6.7)*101+13*j,t+j,.26);
  P.shadow(c,S.A);P.shadow(c,S.B);

}
function front(c,G,S){
  props(c,S);
  if(S.n!==1)P.balloon(c,G,S.ball,S.t);
  // On the contact frames the raised paw overlaps the very edge of the ball.
  if(S.ball&&S.ball.squish>0)for(const id of ['A','B']){
    const a=S[id];
    if(a.pose!=='jump')continue;
    c.save();c.translate(a.x,a.y-a.lift);c.scale(a.scale,a.scale);
    const g=P.grids[id]; c.translate(-g.x,-g.y);
    c.translate(g.x,g.y-280);c.rotate(a.lean*Math.PI/180);c.translate(-g.x,280-g.y);
    if(id==='A')c.drawImage(G.bluey_jump,405,188,85,78,405,188,85,78);
    else c.drawImage(G.bingo_cheer,56,205,96,93,56,205,96,93);
    c.restore();
  }
  if(S.leaf)P.leaf(c,...S.leaf,S.t);
  if(S.burst){
    const [x,y,d]=S.burst;
    if(d>=0&&d<.87){
      c.save();c.globalAlpha=1-d/.87;
      for(let k=0;k<12;k++) {
        let a=k*PI/6,r=40+148*ease(d/.8);
        oval(c,x+Math.cos(a)*r,y+Math.sin(a)*r,15,6,['#ff634e','#fffadc','#ffca4c'][k%3],a);
      }
      c.restore();
    }
    c.save();c.translate(x,y+85);
    oval(c,0,5,39,5,'#87522844');oval(c,-5,1,28,9,'#f76563');oval(c,19,-1,9,6,'#bc4243');c.restore();
  }
}
function paint(c,G,S){
  c.save();
  const [x,y,zoom]=S.camera;
  c.translate(640,360);c.scale(zoom,zoom);c.translate(-x,-y);
  backdrop(c,G,S);
  for(const id of ['A','B'])P.actor(c,G,id,S[id],S.t);
  front(c,G,S);c.restore();
}
function cover(clock){
  const s=state(6,0);s.leaf=null;
  s.ball={x:889+Math.sin(clock*1.3)*10,y:162+9*Math.cos(clock*1.86),size:.89};
  Object.assign(s.A,{x:674,y:649,scale:1.07,pose:'show',dx:.8,dy:-.9,tilt:-4,mouth:.8});
  Object.assign(s.B,{x:1080,y:639,scale:.83,pose:'jump',lift:14+14*Math.sin(3.3*clock),lean:2.4});
  return s;
}
scope.SunnyStage={state,cover,paint,backdrop,front,files,actions,urls,lengths};
})(typeof window==='undefined'?globalThis:window);
