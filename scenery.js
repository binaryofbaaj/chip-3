// A low resolution landscape, painted once per scene, with a separate weather pass.
const view = document.querySelector('#world'), ctx = view.getContext('2d');
const layer = document.createElement('canvas'), g = layer.getContext('2d');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const rooms = ['Snowfall', 'Rainy city', 'Fireflies', 'Aurora','Sea breeze','Sakura','Wind farm','Sunny study','Night study','Library',...worlds.map(item=>item[0])];
let W,H,scene=0,seed,flakes,smoke,ascii=false,chars;
function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const sin=Math.sin, floor=Math.floor, round=Math.round;
function box(x,y,w,h,c){
  g.fillStyle=c; g.fillRect(round(x),round(y),round(w),round(h));
}
function line(x,y,X,Y,c,n=1){
  const d=Math.ceil(Math.max(Math.abs(X-x),Math.abs(Y-y),1));
  for(let i=0;i<=d;i++)box(x+(X-x)*i/d,y+(Y-y)*i/d,n,n,c)
}
function disc(x,y,r,c){
  for(let i=-r;i<=r;i++){
    const d=floor(Math.sqrt(r*r-i*i));
    box(x-d,y+i,d*2+1,1,c)
  }
}
function halo(x,y,r,c){
  const f=g.createRadialGradient(x,y,0,x,y,r);
  f.addColorStop(0,c);f.addColorStop(1,c.slice(0,7)+'00');
  box(x-r,y-r,r*2,r*2,f)
}
function star(x,y,n,c){
  box(x-n,y,2*n+1,1,c);box(x,y-n,1,n*2+1,c)
}
function sky(){
  const colors=[
    ['#090d28','#29295e','#8664ab','#ffc1ce'],
    ['#0b0c23','#362252','#97517e','#ffaf94'],
    ['#090e24','#183957','#447787','#efaa8a'],
    ['#080d22','#14305b','#238194','#91e8ce']
  ][scene];
  let f=g.createLinearGradient(0,0,0,H*.65);
  colors.forEach((c,i)=>f.addColorStop([0,.49,.82,1][i],c));
  box(0,0,W,H,f);
  if(scene===3){
    for(let x=0;x<W;x++){
      const y=H*(.32+.10*sin(x*.017)+.04*sin(x*.03));
      const a=g.createLinearGradient(0,y-rand()*16-54,0,y+10);
      a.addColorStop(0,'#40ffe000');a.addColorStop(.83,'#64ffcb77');a.addColorStop(1,'#43dbc000');
      box(x,0,1,H,a)
    }
  }
  for(let i=0;i<W*.54;i++){
    let x=rand()*W,y=rand()*.56*H;
    if(Math.abs(x-W/2)<69&&y>H*.13&&y<H*.36)continue;
    if(i%16===0)star(x,y,i%48?1:2,'#d3caff');
    else box(x,y,1,1,['#7d75ac','#afa4dc','#e5daff'][i%3])
  }
  let x=round(W*(W<300?.84:.743)),y=round(H*(W<300?.31:.229)),r=W<300?10:15;
  halo(x,y,3*r,'#f4b8ff38');
  for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){
    if(i*i+j*j<=r*r&&(scene!==0||(i-r*.46)**2+(j+r*.36)**2>r*r*.85))
      box(x+i,y+j,1,1,j>r*.6?'#ffd4c5':'#ffebd6')
  }
  for(let i=0;i<28;i++){
    const x=rand()*W,y=(rand()*.26+.31)*H;
    for(let j=0;j<12;j++)box(x+rand()*47,y-rand()*4,rand()*28+1,1+rand()*2,'#bd98ed19')
  }
}
function mountains(base,amp,shade,light){
  let offset=rand()*90,rough=0;
  for(let x=0;x<W;x++){
    rough=rough*.91+rand()*2-1;
    const a=x+offset;
    let y=round(H*base+amp*(.7*sin(.032*a)+.29*sin(.084*a)+.10*sin(.22*a))+rough);
    box(x,y,1,H-y,shade);
    const d=sin(.032*a+1.57)+.5*sin(.084*a+1.57);
    if(d>-.2)box(x,y,1,(d+.2)*(rand()*4+6),light);
    if(rand()>.63)line(x,y,x-6,y+8,light)
  }
}
function pine(x,b,h,ink,snow,edge){
  let t=b-h;
  box(x-h*.014,t,h*.027+1,h,ink);
  for(let k=0;k<10;k++){
    let y=t+h*k*.083,w=h*(.038+k*.019);
    for(let s of [-1,1]){
      let len=w*(.75+rand()*.48);
      for(let j=0;j<len;j++){
        let a=y+j*.91+rand()*h*.017;
        let deep=(1-j/len)*h*.18+rand()*h*.039;
        box(x+s*j,a,1,deep+1,ink);
        if(snow&&j>len*.14){
          box(x+s*j,a,1,1+deep*.39,snow);
          if(rand()>.29)box(x+s*j,a-1,1,1+deep*.13,edge)
        }
      }
    }
  }
}
function forest(base,ht,c){
  for(let x=0;x<W;x+=2+rand()*3){
    const y=H*base+sin(x*.039)*6;
    box(x,y,6,H,c); pine(x,y+2,ht*(.25+rand()*.83),c)
  }
}
function cabin(cx,base){
  g.save();g.translate(round(cx),round(base));
  // Timber siding and deep eaves
  box(-46,-30,92,31,'#17132d');
  box(-43,-30,52,28,'#633853');box(9,-30,34,28,'#38223d');
  for(let y=-29;y<0;y+=3){
    box(-44,y,88,1,'#241931');box(-42,y+1,48,1,'#92505a');
    for(let j=0;j<9;j++)box(rand()*80-42,y+1,rand()*6,1,'#42243d')
  }
  for(let x of [-44,5,41])box(x,-30,3,30,'#201529');
  for(let i=0;i<24;i++)box(-19-i,-51+i,2*i+1,1,i%3?'#71384a':'#341f38');
  box(24,-54,9,21,'#241830');box(25,-54,3,16,'#924d69');
  box(22,-56,13,4,'#18152e');box(22,-57,13,2,'#bbc4ff');
  smoke=[cx+28,base-58];
  // Snow drifting over the pitched roof
  for(let i=0;i<30;i++){
    const y=-55+i,x=-20+i;
    box(x,y,44,3,'#211933');box(x,y-3,44,4,i>24?'#737cc8':'#939de6');
    for(let j=0;j<5;j++)box(x+rand()*38,y-3,rand()*6,1,rand()>.45?'#abb5f5':'#8288d8');
  }
  line(-20,-58,23,-58,'#d1d2ff',2);
  for(let x=9;x<53;x++){
    box(x,-28,1,1+floor(rand()*4),'#a3adf3');
    if(rand()<.13)box(x,-27,1,rand()*6,'#c4caff')
  }
  for(let s of [-1,1]){
    for(let i=0;i<32;i++){
      const x=-20+s*i,y=-56+i;
      box(x,y,1,8,'#1e162d');box(x,y+5,1,1,'#d67b69');
      box(x,y-2,1,5,'#8c94dd');box(x,y-3,1,3+rand(),'#cdd2ff')
    }
  }
  function windowPane(x,y,w,h){
    box(x-2,y-2,w+4,h+4,'#291831');
    box(x,y,w,h,'#ff974d');box(x+1,y+1,w-2,h-2,'#ffd477');
    box(x+1,y+1,w-2,h*.38,'#fff4b3');
    box(x+w/2,y,1,h,'#7f3731');box(x,y+h/2,w,1,'#7f3731');
    box(x-2,y+h+1,w+4,1,'#b9b5ef');halo(x+w/2,y+h/2,w*1.7,'#ff842e70')
  }
  windowPane(-24,-39,9,8);windowPane(-39,-20,11,12);windowPane(-10,-20,10,12);
  windowPane(15,-20,18,12);
  box(-25,-23,13,22,'#22172a');box(-23,-21,9,20,'#9c5043');
  windowPane(-22,-19,7,8);box(-16,-7,1,2,'#ffda7a');
  for(let j=0;j<3;j++){
    box(-27-j,-2+j*2,17+j*2,2,'#393050');box(-27-j,-2+j*2,17+j*2,1,'#c8b7df')
  }
  for(let x=10;x<45;x+=4) {
    let y=-24+2*sin((x-10)*.1);
    box(x,y,1,2,'#ffe591');halo(x,y,4,'#ff852977')
  }
  g.restore()
}
function winter(){
  mountains(.515,25,'#49447e','#7167a9');
  mountains(.592,19,'#313467','#474987');
  forest(.66,36,'#252955');forest(.70,37,'#181d44');
  const b=round(H*.68),cx=round(W*.51);
  let f=g.createLinearGradient(0,b-12,0,H);
  f.addColorStop(0,'#9d9ae1');f.addColorStop(.42,'#51599e');f.addColorStop(1,'#1b1f48');
  box(0,b-11,W,H,f);
  for(let j=0;j<450;j++)box(rand()*W,b-11+rand()*H*.34,2+rand()*19,rand()*1.4,'#29296042');
  for(let j=0;j<H-b;j++){
    const x=cx-20+sin(j*.074)*j*.72;
    box(x-6-j*.28,b+j,13+j*.54+rand()*4,1,'#463d7f88');
    if(j%4===0)box(x+rand()*5,b+j,2,1,'#25264f')
  }
  for(let s of [-1,1]){
    for(let x=64;x<W*.57;x+=14+rand()*13)
      pine(cx+s*x,b-7+rand()*11,40+rand()*51,'#101433','#30346a','#686fb1')
  }
  cabin(cx,b);
  halo(cx-19,b,30,'#ffaf6b57');halo(cx+23,b-4,24,'#ff997343');
  for(let s of [-1,1]){
    let xx=cx+51*s,yy=b+11;
    for(let i=1;i<W/26;i++){
      let x=xx+s*22,y=yy+2+rand()*3;
      for(let j of [4,9]){
        line(xx,yy-j,x,y-j,'#201b3a',2);line(xx,yy-j-1,x,y-j-1,'#afb5f8')
      }
      box(xx-1,yy-12,4,14,'#211b3d');box(xx-2,yy-13,6,2,'#c9caff');
      xx=x;yy=y
    }
    for(let j=0;j<3;j++)pine(cx+s*(W*(.34+j*.078)),b+32+j*10,86+j*31+(s>0?16:0),'#0b102b','#202957','#414e8c');
    for(let j=0;j<W*.51;j++){
      let x=s===1?W-j-1:j;
      let y=b+H*.09+j*.28+sin(j*.093)*3;
      box(x,y,1,H,'#101432');box(x,y,1,rand()*3+1,'#333a72')
    }
  }
}
function city(){
  for(let row=0;row<3;row++){
    for(let x=0;x<W;){
      let w=round(12+rand()*29), y=floor(H*(.63+row*.1-rand()*.26));
      const color=['#402b57','#241d41','#10122e'][row];
      box(x,y,w,H,color);box(x+4,y-4,w/2,5,color);
      if(rand()<.57){box(x+7,y-21,1,18,color);box(x+7,y-22,1,2,'#ff767b')}
      for(let i=x+3;i<x+w-3;i+=5)for(let j=y+4;j<H;j+=6){
        if(rand()<.48)box(i,j,3,3,['#eb947e','#865283','#ffcc90','#6c76ad'][floor(rand()*4)])
      }
      x+=w+1
    }
  }
  for(let y=H*.75;y<H;y++)box(0,y,W,1,'#0c0c26');
  for(let i=0;i<1000;i++)box(rand()*W,H*(.75+rand()*.25),rand()*14,1,['#cb699843','#737bee44','#ee927733'][i%3]);
  for(let x=0;x<W;x++)for(let j=0;j<3;j++)box(x,H*.35+sin(Math.PI*x/W)*(30+j*6),1,1,'#10102b')
}
function lake(){
  mountains(.508,19,'#234361','#355773');
  forest(.61,31,'#102941');
  box(0,H*.61,W,H,'#22415e');
  for(let i=0;i<1400;i++){
    let x=rand()*W,y=H*(.61+.39*rand());
    box(x,y,rand()*14+1,1,Math.abs(x-W*.74)<rand()*24?'#ffe3b9aa':i%2?'#487492':'#162745')
  }
  for(let s of [-1,1])for(let i=0;i<W*.33;i++){
    let x=s<0?i:W-i-1,y=H*.63+i*.41;
    box(x,y,1,H,'#081927');
    if(i%12===0)pine(x,y,rand()*36+W*.24-i*.72,'#081927')
  }
}
function paint(){
  W=view.width=layer.width=round(innerWidth/innerHeight*270);
  H=view.height=layer.height=270;
  if(W<216){H=view.height=layer.height=round(innerHeight/innerWidth*216);W=view.width=layer.width=216}
  seed=154+scene;smoke=null;
  document.body.classList.toggle('day',scene>=4&&scene<=10&&scene!==8&&!ascii);
  if(scene>=10)cinema();else if(scene>=4)daylight();else sky();
  if(scene===0)winter();else if(scene===1)city();else if(scene<4)lake();
  flakes=Array.from({length:floor(W*(scene<2?.88:.24))},()=>[rand()*W,rand()*H,rand(),rand()*6]);
  if(ascii)makeText();
  frame(performance.now()/1000)
}
function makeText(){
  const pixels=g.getImageData(0,0,W,H).data;
  chars=document.createElement('canvas');chars.width=W*3;chars.height=H*3;
  const t=chars.getContext('2d');
  t.fillStyle='#080919';t.fillRect(0,0,W*3,H*3);
  t.font='bold 10px monospace';
  const map=' .:;~+*ox%#@';
  for(let y=0;y<H;y+=3)for(let x=0;x<W;x+=2){
    const i=4*(x+y*W),r=pixels[i],b=pixels[i+2],v=pixels[i+1];
    const k=scene>=4?1.07:1.65;
    t.fillStyle='rgb('+[r*k,v*k,b*k].join(',')+')';
    t.fillText(map[Math.min(11,floor((r+v+b)/(scene>=4?66:48)))],x*3,y*3+8)
  }
  view.width=W*3;view.height=H*3
}
function frame(t){
  ctx.setTransform(ascii?3:1,0,0,ascii?3:1,0,0);
  ctx.drawImage(ascii?chars:layer,0,0,W,H);
  levels();pulse();
  if(scene>=10){cinemaMotion(t);return}
  if(scene>=4){dayMotion(t,bass,high);return}
  if(smoke){
    for(let j=0;j<18;j++){
      let a=(j*2+t*5)%36;
      ctx.fillStyle='rgba(211,197,245,'+(.22-a*.006)+')';
      ctx.fillRect(round(smoke[0]+sin(a*.32-t)*2+a*.41)-2,round(smoke[1]-a)-2,5+floor(a/6),3)
    }
  }
  for(const [u,v,z,p] of flakes){
    let x=round(u+sin(t*.5+p)*(3+z*6+bass*3)), y=round((v+t*(5+z*14))%H);
    ctx.fillStyle='rgba(233,235,255,'+(.3+z*.65)+')';
    if(scene===0){
      ctx.fillRect(x,y,z+high*.20>.81?2:1,z+high*.20>.81?2:1);
      if(z>.966){ctx.fillRect(x-1,y,4,1);ctx.fillRect(x,y-1,1,4)}
    }else if(scene===1){
      y=round((v+t*(68+z*40))%H);
      ctx.fillStyle='#b3c1ff59';ctx.fillRect(x,y,1,round(2+z*6+high*6))
    }else{
      y=round(v+sin(t*.7+p)*6);
      ctx.fillStyle=(scene===2?'rgba(255,225,103,':'rgba(144,255,244,')+(.5+.48*sin(t*1.8+p)+high*.42)+')';
      if(scene===3&&y>H*.57)continue;
      ctx.fillRect(x,y,2+round(bass),2+round(bass))
    }
  }
}
let lastDraw=0;
function animate(ms){
  if(W&&!reduced.matches&&ms-lastDraw>41){frame(ms/1000);lastDraw=ms}
  requestAnimationFrame(animate)
}
addEventListener('resize',paint);
requestAnimationFrame(animate);
