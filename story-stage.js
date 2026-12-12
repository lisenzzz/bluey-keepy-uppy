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
function sample(keys,t){
  let i=0;while(keys[i+1] && keys[i+1][0]<=t)i++;
  const a=keys[i], b=keys[i+1]||a,u=clamp((t-a[0])/(b[0]-a[0]||1));
  const p=ease(u);
  return a.slice(1).map((n,j)=>mix(n,b[j+1],p));
}
const flights=[
 [[0,1050,524,.44],[13,1050,524,.44],[14.4,1050,295,.55],[16.4,1050,482,.55],[20,1050,482,.55],[21.6,1040,318,.56],[23.3,1040,480,.56],[37,1020,480,.56],[39.8,1020,290,.57],[42.5,1010,395,.57],[46,1030,236,.62],[50,1030,236,.62]],
 [[0,1030,236,.62],[2.5,856,141],[7,635,235],[11,608,245],[14.2,690,154],[18,745,218],[20.6,745,386],[23,618,223],[26,730,305],[30,600,219],[34.4,551,348],[37,708,173],[40.8,670,242],[43.5,622,183],[49,640,211,.56],[55,640,211,.56]],
 [[0,640,211,.56],[4,891,115,.49],[11,1001,144,.49],[16,695,260,.61],[18,585,299,.63],[22,622,193,.73],[28,675,230,.66],[33,614,357,.68],[37,677,226,.71],[43,631,184,.68],[48,645,258,.65],[52,640,218,.64],[55,640,218,.64]],
 [[0,640,218,.64],[1.4,614,239],[3,500,140],[5,610,195],[7,712,117],[10,745,150],[14,617,339],[18,599,386],[19.9,657,455],[21.4,715,145],[24,739,221],[26.2,628,115],[31,564,135],[34,633,165],[37,590,147],[39.1,613,176],[41,766,125],[44,845,218],[47,690,332],[51,640,438],[55,640,438]],
 [[0,640,438],[1.1,646,185],[3,828,135],[6,690,114],[9,604,230],[12,634,446],[16,679,253],[21,695,214],[27,765,243],[33,662,184],[39,683,241],[45,725,284],[50,725,284]],
 [[0,725,284],[3,782,186],[7,1070,127],[11,774,153],[15,660,202,.38],[17.19,650,283,.31],[17.2,511,200,.57],[20,714,122],[25,978,135],[28.79,1202,132,.46],[28.8,245,146,.41],[34,545,140,.39],[41,858,119,.39],[48,983,131,.4],[55,974,119,.36]],
 [[0,974,119,.36],[6,773,120,.43],[11,433,131,.52],[15,221,157,.58],[18.8,566,160],[22,672,146],[25,585,193],[27,582,143],[29,686,219],[31.5,607,353],[35.21,662,526],[35.22,662,526,0],[55,662,526,0]],null
];
// Actor marks, measured on the stage floor, not in camera coordinates.
// The first pair is the entry pose. Each following cue gives the start/end
// of a move, the landing mark, an optional new heading and number of steps.
// The pauses between moves matter as much as the moves themselves.
const tracks=[
 [
  [[318,.55],[3.35,4.58,403],[8.4,9.68,298],[14.48,15.83,420,.62],[22.66,23.55,370],[30.3,31.14,335],[37.74,38.55,399],[42.59,43.63,318,.55]],
  [[928,-.53],[.35,1.48,850],[7.16,8.62,738],[14.62,15.51,763,.57],[21.2,22.31,826,-.46],[36.82,37.81,853,.62],[41.46,42.54,796,-.53]]
 ],[
  [[318,.55],[4.72,5.75,395],[15.1,16.2,352],[23.4,24.5,410],[30.9,32.1,382,.61],[37.82,38.8,439],[44,45.23,356,.55]],
  [[796,-.53],[2.94,4.16,866],[9.69,10.9,951],[17.33,18.61,886,-.6],[22.18,23.16,951],[28.72,29.56,902],[38,39.04,855],[43.1,44.2,918,-.53]]
 ],[
  [[356,.55],[.73,1.59,405],[12.8,14.02,322],[17.5,18.41,387],[26.83,27.8,338],[29.38,30.46,417],[36.81,38.02,313],[46.1,46.97,356]],
  [[918,-.53],[3.62,4.74,838],[11.71,13.25,974],[18.08,19.46,887],[23.26,24.05,935],[30.6,31.8,847],[37.16,38.32,939],[47.94,48.66,918]]
 ],[
  [[356,.55],[2.58,3.57,390],[6.99,8.14,464],[10.42,12.08,326],[16.06,17.03,394],[21.37,22.53,475],[27.3,28.94,335],[32.5,34.04,452],[36.58,37.54,391],[39.75,41.41,548,.7],[42.67,44.38,383,.55],[46.1,46.97,320],[49.6,50.58,362]],
  [[918,-.53],[0,.795,804,-.56,3],[2.95,4.51,945],[8.86,10.05,867],[17.04,18.2,947],[21.14,22.08,925],[27.45,28.76,837],[32.3,33.45,892],[39.53,40.67,975],[43.9,45.58,844],[50.26,51.47,919,-.53]]
 ],[
  [[362,.55],[3.8,4.8,437],[7.65,8.68,376],[11.66,12.77,433],[20.2,21.37,368,-.54],[26.06,27.41,512,-.62],[31.5,32.38,466,-.35],[37,37.98,514,-.6],[42.4,43.29,496,-.51],[47.74,48.71,500,.47]],
  [[919,-.53],[9.6,10.62,857],[14.3,15.39,918],[26.17,27.04,961],[31.31,32.33,901],[40.51,41.65,972],[45.79,46.58,948]]
 ],[
  [[500,.47],[1.22,2.07,447],[6.34,8.03,591],[10.24,11.74,465],[14.17,15.59,558,.8],
   [17.2,17.2,232,.88],[17.29,19.77,477,.84,7],[21.38,23.77,652,.83,5],[24.05,27.95,830,.93,6],
   [28.8,28.8,395,-.56],[29.18,30.47,301,-.63],[32,33.9,445,.59],[39.33,40.98,322],[47.43,48.38,355,.55]],
  [[948,-.53],[6.55,7.85,877,.55],[10.5,11.52,942,-.52],[14.42,16.06,799,.62],
   [17.2,17.2,566,.85],[17.36,20.63,853,.94,9],[21.02,23.31,955,.84,4],[25.01,28.02,1103,.9,5],
   [28.8,28.8,767,-.63],[29.91,31.57,638,-.59],[33.83,35.87,827,-.48],[40.66,42.06,936],[46.95,47.72,925,-.53]]
 ],[
  [[355,.55],[1.7,2.76,425],[7.29,8.74,311,-.42],[12.35,13.92,436,-.62],[17.9,19.07,355,.56],[20,21.57,458],[22.26,23.52,363],[26.04,27.62,511],[29.6,31.5,365],[32.08,33.1,427],[42.72,43.73,379],[48.56,49.3,355,.55]],
  [[925,-.53],[6.77,8.52,792],[15.5,16.85,721],[20.12,22.03,880],[25.41,26.73,938],[31.89,33.01,877],[38,39.34,921],[43.47,44.7,832],[48.39,49.68,925]]
 ],[
  [[355,.55],[3.78,5.05,428],[8.84,10.06,358,.25],[11.7,12.79,466,.48],[16,17.43,385],[20.48,21.39,485],[24.25,25.22,398],[31.14,32.39,460,.56],[37.32,38.24,432],[40.54,41.43,467,.29]],
  [[925,-.53],[4.55,5.87,826],[8.21,9.55,907],[12.88,13.99,849],[18.51,19.91,951],[23.5,24.74,889],[28.28,29.62,802],[34.66,36.04,897,-.34],[38.2,39.15,847],[40.72,41.55,806,-.26]]
 ]
];
const unit=x=>Math.max(0,Math.min(1,x));
function ramp(x){const u=unit(x);return u*u*(3-2*u)}
const windowed=(t,start,stop,fade)=>ramp((t-start)/fade)*ramp((stop-t)/fade);
const peak=(t,at,left,right=left)=>ramp(1-Math.abs(t-at)/(t<at?left:right));
function footwork([entry,...steps],t,scale){
  let [x,heading]=entry;
  const rest={x,heading,walk:0,weight:0,sway:0,rise:0,swing:0,push:0,stride:0};
  function footprint(side,mark,angle){
    return {x:mark+side*42*scale*Math.cos(angle),z:-side*42*scale*Math.sin(angle),angle};
  }
  for(const [start,end,to,turn=heading,count] of steps){
    if(t<start)break;
    if(t>=end){x=to;heading=turn;continue}
    const dist=to-x,sign=Math.sign(dist)||1,duration=end-start;
    const num=count||Math.max(2,Math.ceil(Math.abs(dist)/(scale*54))+1);
    const pitch=dist/(num-1);
    const progress=(t-start)*num/duration;
    const i=Math.floor(progress),v=progress-i;
    const n=progress<1?.5*progress*progress:progress>num-1?num-1-.5*(num-progress)**2:progress-.5;
    const px=x+pitch*n;
    const side=(i%2?-sign:sign);
    const intensity=unit(Math.max(Math.abs(pitch)/60/scale,Math.abs(heading-turn)*.62));
    const speed=unit(.32+.75*intensity);
    const weight=windowed(progress,0,num,.91);
    const swing=Math.sin(Math.PI*v),push=sign*weight*speed;
    const yawAt=k=>mix(heading,turn,ramp(k/(num-1)));
    const feet=[-1,1].map(foot=>{
      const plant=k=>footprint(foot,x+pitch*k,yawAt(k));
      if(side!==foot)return {...plant(i),up:0,roll:0,peel:0,planted:true};
      const a=plant(Math.max(0,i-1)),b=plant(Math.min(num-1,i+1));
      const u=ramp((v-.04)/.90);
      const h=swing*swing*speed;
      return {x:mix(a.x,b.x,u)+foot*scale*7*h,
        z:mix(a.z,b.z,u)+scale*9*h,angle:mix(a.angle,b.angle,u),
        up:(17+15*intensity)*h,roll:foot*.066*h,peel:Math.sin(2*Math.PI*v)*swing*.36*speed,planted:false};
    });
    // A world-space support point is held while the pelvis crosses the foot.
    // The swing leg alone advances. Side transfer anticipates toe-off.
    return {x:px,heading:mix(heading,turn,ramp(progress/num)),walk:weight*speed,feet,push,
      stride:progress*.5,weight:-side*swing*weight,
      sway:-side*weight*swing*(6+3*intensity),rise:weight*(swing*swing*10-4)*speed,
      swing:side*Math.cos(Math.PI*v)*weight*speed};
  }
  return {...rest,x,heading,feet:[-1,1].map(side=>({...footprint(side,x,heading),up:0,peel:0,roll:0,planted:true}))};
}

// Wind-up, release, asymmetric flight, heel contact and recovery. Retain a
// longer float only for the final game where the actor plays a balloon.
function leap(actor,t,at,height,span=1){
  const half=.292*Math.sqrt(height/80)*Math.pow(span,.39);
  const start=at-half,end=at+half*1.09;
  const weight=unit(Math.sqrt(height/80));
  if(t<start-.46 || t>end+.57)return;
  const load=peak(t,start-.115,.34,.135)*weight;
  const land=peak(t,end+.094,.125,.29)*weight;
  const inAir=t>=start&&t<end;
  const f=(t-start)/(end-start);
  const u=(t-at)/(at-start);
  const prep=peak(t,start-.36,.09,.15);
  actor.load=load;
  actor.land=land;
  actor.sweep=inAir?(1-2*f)*Math.sin(Math.PI*f):0;
  actor.kick=inAir?Math.sin(Math.PI*f):0;
  actor.dip+=1.04*load+.96*land-.16*peak(t,end+.4,.146,.165)*weight-.09*prep;
  actor.lean+=6*load+4.7*land+(inAir?u*actor.kick*3:0);
  actor.lift=inAir?Math.max(0,(1-((t-at)/(t<at?half:half*1.09))**2)*height):0;
  if(t>=start-.188&&t<end-.015)actor.pose='jump';
}

// The paw and the balloon use the same beat, height and lateral mark.
// Before a hit the hand aims ahead. After it the wrist follows through.
const impulses=[
 [],[[20.6,1,'nose'],[34.4,0,'nose'],[40.8,1]],
 [],[[1.4,1],[5,0],[19.9,0,'scoop'],[24,1],[39.1,0]],
 [[12,1,'scoop']],[],[[25,0]],[]
];
function floatAt(index,t){
  const keys=flights[index];
  if(!keys)return null;
  let k=0;while(k+1<keys.length&&t>=keys[k+1][0])k++;
  const a=keys[k],b=keys[k+1]||a,dt=b[0]-a[0];
  const u=dt>0?unit((t-a[0])/dt):0;
  const value=(p,c)=>p[c]??.63;
  const slopes=(i,c,out)=>{
    const p=keys[i],q=keys[i-1],r=keys[i+1];
    const speed=(x,y)=>(value(y,c)-value(x,c))/(y[0]-x[0]);
    const before=q&&p[0]-q[0]>.06?speed(q,p):0;
    const after=r&&r[0]-p[0]>.06?speed(p,r):0;
    if(c!==3&&impulses[index].some(hit=>hit[0]===p[0])){
      const v=out?after:before;
      return v*(c===2?(out?2.48:1.27):1.33);
    }
    if(!q||p[0]-q[0]<.06)return after*(index===4?2.16:1);
    if(!r||r[0]-p[0]<.06)return r?before:0;
    return before*after>0?2*before*after/(before+after):0;
  };
  const at=c=>{
    if(dt<.06)return value(a,c);
    return mix(value(a,c),value(b,c),ramp(u))+
      dt*u*(1-u)*((1-u)*slopes(k,c,true)-u*slopes(k+1,c,false));
  };
  const size=at(3);
  const breath=windowed(t,0,lengths[index],1.4);
  let squish=0,roll=0,loose=1,hit=null;
  for(const [beat,id,mode] of impulses[index]){
    const delta=t-beat;
    if(Math.abs(delta)>.74)continue;
    const compression=peak(delta,.026,.105,.145);
    squish=compress(delta,compression,mode);
    roll+=Math.sin(delta*14)*peak(delta,.02,.27,.58)*(id?5:-5);
    loose=1-peak(delta,0,.58);
    const key=keys.find(key=>key[0]===beat);
    hit={at:beat,delta,id,mode,x:key[1],y:key[2]};
  }
  const d=hit?.delta??0;
  const away=d>0&&hit.mode!=='nose'?(1-Math.exp(-d*13))*ramp(1-d/.74):0;
  const dy=3*breath*loose*Math.sin(2.27*t+.37)-away*(hit?.mode==='scoop'?23:18);
  const dx=5*breath*loose*Math.sin(1.69*t)+away*(hit?.id?-11:11);
  return {x:at(1)+dx,y:at(2)+dy,size,hit,roll:roll+breath*(3.6*Math.sin(t*1.95)+1.3*Math.sin(t*3.26)),squish};
}
function compress(delta,c,mode){
  return (c-.22*peak(delta,.202,.096,.178)+.052*peak(delta,.413,.12,.13))*(mode==='nose'?.56:.87);
}

// Weighted audio envelope. Closing two lips needs a quiet instant, even
// when the vowel that follows a stop is very loud.
function enunciate(samples,at) {
  const q=Math.floor(at),u=at-q;
  const read=i=>Number(samples[i]||0)/9;
  const envelope=i=>read(i-1)*.21+read(i)*.52+read(i+1)*.22+read(i+2)*.05;
  return mix(envelope(q),envelope(q+1),u);
}
const vowels={
  what:[.33],nose:[.54],yournose:[.48,.68],mynose:[.53,.7],blue:[.51],blueb:[.53],bluecar:[.26],
  blueblock:[.23],blueq:[.74],oh:[.54],ohno:[.15,.78],ooh:[.44],no:[.6],nono:[.19,.75],nored:[.2],
  balloon:[.65],balloonb:[.74],ball2:[.66],redball:[.8],myball:[.78],up2:[.78],whoosh:[.52],
  blow:[.5,.75],pop:[.43],popb:[.43],softly:[.44],hooray:[.85],idea:[.65],down:[.46],
  down2:[.65],downb:[.55],tired:[.09],no2:[.15,.78],out:[.29],on:[.4],beback:[.79],beball:[.78]
};
function playLine(a,line,time,listener){
  const [start,id,key,,len,samples]=line;
  const period=time-start;
  const hold=windowed(period,-.37,len+.44,.38);
  const energy=peak(period,.14,.35,.44)+.37*peak(period,len*.82,.22,.38);
  if(listener){
    a.reply=peak(period,len+.18,.33,.48)*.85;
    return;
  }
  a.emphasis=Math.min(1,energy);
  a.mouth=enunciate(samples,period*30+.31);
  let round=0;
  for(const centre of vowels[key]||[])round=Math.max(round,peak(period,len*centre,.165,.19));
  a.round=round*.86*ramp(a.mouth*2.4);
  if(period>0&&period<len)a.sad=false;
  const ask=key==='yournose'||key==='blueq'||key==='on'||key==='what'||key==='fanb'||key==='wherered';
  const nod=key==='yes'||key==='yesred'||key==='yesfan';
  const no=key==='nono'||key==='nored'||key==='no';
  a.nod=(nod?1.5:.64)*(-peak(period,-.1,.23,.22)+peak(period,.23,.24,.35)-.26*peak(period,.56,.16,.22));
  a.shake=no?.17*Math.sin(10.86*period)*hold:0;
  a.tilt+=(id==='A'?1:-1)*((ask?5:1.75)*hold+1.2*energy);
}

function state(index,time,lines=[]){
  const t=Math.min(time,lengths[index]), n=index+1, last=t>lengths[index]-2;
  let bg=n>6||n===6&&t>=28.8?'yard':n===6&&t>=17.2?'deck':n===6?'windy':'sunny';
  const wind=n===6?(bg==='windy'?1:bg==='deck'?.7:.12):0;
  const ball=floatAt(index,t);
  function make(i){
    const scale=(i?.735:.9)*(bg==='deck'?.87:1);
    const path=footwork(tracks[index][i],t,scale/.9*(i?.981:1));
    return {...path,y:bg==='deck'?654:635,scale,pose:'idle',lean:0,dip:0,lift:0,tilt:0,mouth:0};
  }
  const A=make(0),B=make(1);
  let tx=ball?.x??640,ty=ball?.y??250;
  const only=(from,to)=>t>=from&&t<to;
  const show=(p,from,to)=>{if(only(from,to))p.pose='show'};
  const bend=(p,from,to)=>{if(only(from,to)){p.dip=Math.sin(PI*(t-from)/(to-from));p.lean+=9*p.dip}};
  const jump=(actor,at,h=96,span=1)=>leap(actor,t,at,h,span);
  let car=null,block=null,leaf=null,burst=null;
  if(n===1){
    const [x]=sample([[0,529],[4,552],[6,541],[9,601],[11,503],[13,524],[21,506]],t);
    car=[x,682];block=[678,680,'gold'];
    if(t<13||only(22.4,37)){tx=t>30?692:x;ty=598}
    bend(B,0,5);bend(A,4,8);bend(B,8,13);show(A,5,8);show(A,22,26);show(A,31,35);

    if(only(27,30)||only(35.6,37.2))B.lean=-2*peak(t,28.42,.42,.51);
    if(t>=40)A.pose='across';
    B.wow=only(14,15.5)||only(38.5,39.5);
  } else if(n===2){
    show(A,4.8,9);show(B,0,3);show(A,25,27);
    for(const [p,at] of [[B,20.6],[A,34.4]]){
      const k=t-at;
      if(k>-.6&&k<1.15){
        p.lean=3.2*peak(k,-.115,.37,.2)-8.6*peak(k,.22,.24,.56);
        p.squint=windowed(k,-.098,.325,.105);
        p.wow=k>-.03&&k<.89;
      }
    }
    jump(B,40.8,58); if(t>44){tx=642;ty=324;A.tilt=-3;B.tilt=5}
  } else if(n===3){
    block=[613,644,'blue'];
    if(t<14||only(29,32)){tx=613;ty=595}
    show(A,.3,4);show(B,5.2,8);show(A,9,12.8);bend(A,1.1,5);bend(B,6,11.7);
    A.wow=only(15.5,17);B.wow=only(14.5,16.3);show(A,18.3,23);show(B,24,26.8);
    show(A,29,31.5);
    jump(B,41.2,43);show(A,39,44.3);show(B,44.4,47);show(A,49,51.8);
  } else if(n===4){
    jump(B,1.4,79);jump(A,5,83);bend(A,13.8,20.6);
    if(only(17,20.2)) A.pose='across';
    A.dip+=.75*peak(t,19.74,.75,.48);
    A.lean+=6.8*peak(t,19.76,.61,.43);
    A.tilt+=3.2*peak(t,19.76,.5,.47);
    jump(B,24,99);jump(A,39.1,94);jump(B,46.3,67);jump(B,48.4,29);
    show(A,27,31);show(A,51,55.1);B.wow=only(14,16.4)||only(49,51);
  } else if(n===5){
    jump(A,1.05,87);jump(B,5.7,48);bend(B,11,16.8);bend(A,10,13);
    if(t>21){tx=250;ty=305}
    B.dip+=.57*peak(t,11.89,.54,.43);
    B.lean+=4.2*peak(t,11.89,.46,.49);
    show(A,27,32);show(B,33,36);show(A,38,42);if(t>=44) A.pose='across';
  } else if(n===6){
    if(only(17.2,28.8)){jump(A,20.7,77);jump(B,24.3,66)}
    show(A,4.5,7.6);show(B,28.9,32);show(A,33,36);
    if(t>=37){
      const [x,y]=sample([[37,327,60],[40,645,364],[44,543,399],[47,690,345],[50,643,365]],t);
      leaf=[x,y];tx=x;ty=y;A.ooo=only(44,47);B.ooo=t>=49;
    }
  } else if(n===7){
    if(t<9)leaf=[642+255*Math.sin(t*.58),365-t*52];
    if(t<5){tx=leaf[0];ty=leaf[1]}
    show(B,9,12.5);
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
    if(t>12){jump(A,15,116,2);jump(A,19.8,66,1.4);jump(A,23,138,2.15);jump(A,26.9,120,2.1);bend(A,28.8,32.2);
      ty=340-A.lift; if(only(26,32)) B.pose='across';
      if(t>=33){tx=B.x;ty=294;A.pose='across'}
      jump(B,37.5,77);jump(B,40,129,1.5);jump(A,42.5,70);jump(B,42.5,70);
      if(t>=43.6){A.pose='show';B.pose='show';A.tilt=5;B.tilt=-5}
    }
  }
  const speaking=lines.find(l=>t>=l[0]-.37 && t<l[0]+l[4]+.69);
  for(const [p,id,other] of [[A,'A',B],[B,'B',A]]){
    const little=id==='B';
    p.flip=little?p.heading>0:p.heading<0;
    let ox=tx,oy=ty;
    // Follow the speaker with the eyes first. Never steal attention from
    // an impending tap, the falling balloon or a new vocabulary object.
    if(speaking){
      const listener=speaking[1]!==id;
      playLine(p,speaking,t,listener);
      if(listener&&(!ball?.hit)&&!(n===4||n===6||n===7&&t<35.5)){
        const dt=t-speaking[0],magnitude=windowed(dt,-.18,speaking[4]+.4,.32);
        const follow=['what','wherered','yournose','yes','listen','lips','nono','no','blueq','nored','tired','idea','yesfan','on','turn','me','wait','lookme','gone','softly'].includes(speaking[2])?1:.32;
        ox=mix(ox,other.x,magnitude*follow);oy=mix(oy,other.y-other.scale*357-other.lift,magnitude*follow);
      }
    }
    if(n===1 && t>13 && t<15.4 && little){ox=A.x;oy=289}
    if(n===8 && t>5.3 && t<33 && !little){ox=B.x;oy=301}
    const dx=(p.flip?-1:1)*(ox-p.x);
    p.dx=clamp(dx/215,-1,1);p.dy=clamp((oy-(p.y-339*p.scale-p.lift))/175,-1,1);
    p.tilt+=(little?-1:1)*p.dy*3.2;
    if(ball?.hit){
      p.attention=windowed(ball.hit.delta,-.71,.64,.25);
      if(ball.hit.id===Number(little))p.strike=ball.hit;
    }
    if(last&&n!==8)p.lean*=ramp((lengths[index]-t)/2);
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
  s.A.feet=s.B.feet=null;s.A.hold=s.B.hold=true;
  s.A.heading=.45;s.B.heading=-.45;
  const hop={lean:0,dip:0,pose:'idle',lift:0};
  leap(hop,clock%5.7,2.35,56);Object.assign(s.B,hop);
  s.ball={x:889+Math.sin(clock*1.3)*10,y:162+9*Math.cos(clock*1.86),size:.89};
  Object.assign(s.A,{x:674,y:649,scale:1.07,pose:'show',dx:.8,dy:-.9,tilt:-4,mouth:.8});
  Object.assign(s.B,{x:1080,y:639,scale:.83,pose:'jump',lean:hop.lean+1.6});
  return s;
}
scope.SunnyStage={state,enunciate,leap,footwork,cover,paint,backdrop,front,files,actions,urls,lengths};
})(typeof window==='undefined'?globalThis:window);
