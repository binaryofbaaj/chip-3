// Daytime exteriors and the three study desks.
function daylight(){
  const [a,b]=[['#79c6ed','#fff9da'],['#f2bccc','#fff2d8'],['#99d8ed','#ffe8bc'],
    ['#f5b8b9','#ffedc6'],['#354273','#ad7f99'],['#9ccfc0','#fff3bf']][scene-4];
  let f=g.createLinearGradient(0,0,0,H*.66);
  f.addColorStop(0,a);f.addColorStop(1,b);box(0,0,W,H,f);
  const sx=round(W*.74),sy=round(H*.33);
  halo(sx,sy,42,'#fffadc89');disc(sx,sy,14,'#fff9d8');
  for(let j=0;j<W/37;j++){
    let x=rand()*W,y=(.29+rand()*.22)*H;
    for(let k=0;k<7;k++){
      let r=round(3+rand()*8);
      disc(x+k*5,y-r*.45,r,scene===8?'#847399':'#fff9e8')
    }
    box(x-12,y+1,58,3,scene===8?'#7d729a':'#ffece1')
  }
  if(scene>=7)desk();
  else if(scene===4)shore();
  else meadow()
}
function shore(){
  mountains(.57,8,'#739fb6','#97b5c3');
  let water=g.createLinearGradient(0,H*.57,0,H);
  water.addColorStop(0,'#69bbc5');water.addColorStop(.55,'#92e2cd');water.addColorStop(1,'#3a9ba7');
  box(0,H*.57,W,H,water);
  for(let i=0;i<W*3;i++)box(rand()*W,H*(.57+.43*rand()),rand()*10+1,1,i%3?'#fffbdd8a':'#2a93a459');
  const x=round(W*.27),y=round(H*.63);
  for(let i=0;i<x+30;i++){
    let h=round(y-6+sin(i*.12)*3+Math.max(i-x,0)*.58);
    box(i,h,1,y+18-h,'#986e62');box(i,h,1,5,'#82aa69');
    if(i%6<3)box(i,h+6,1,y+12-h,'#c99672')
  }
  g.save();g.translate(x,y-5);
  for(let j=0;j<48;j++){
    const w=7+floor(j/11),red=j%26<12;
    box(-w,j-48,2*w,1,red?'#db5852':'#fff3d3');box(-w,j-48,5,1,red?'#a7454f':'#ceb5ab')
  }
  box(-11,-50,22,3,'#4a4c65');box(-7,-60,14,10,'#3a5368');box(-5,-59,10,8,'#ffdf90');
  box(-1,-60,2,10,'#82535b');box(-1,-72,2,12,'#4a4052');
  for(let j=0;j<=9;j++)box(-j,-68+j,2*j+1,1,'#b8464d');
  for(let j=-38;j<=-8;j+=14)box(-2,j,4,6,'#414e65');
  g.restore();
  for(let i=0;i<3;i++){
    let X=W*(.59+.14*i),Y=H*(.65-.03*(i%2));
    box(X,Y,19,2,'#654761');box(X+7,Y-22,1,22,'#795565');
    for(let j=1;j<20;j++)box(X+9,Y-21+j,j*.48,1,'#fff9dc')
  }
}
function blossom(x,y,s){
  g.save();g.translate(round(x),round(y));g.scale(s,1);
  line(0,0,5,-47,'#654056',8);line(5,-40,38,-72,'#654056',5);
  line(5,-21,-25,-58,'#654056',6);line(13,-46,4,-85,'#654056',4);
  for(let j=0;j<88;j++){
    const a=rand()*6.28,d=rand();
    let u=sin(a)*49*d+7,v=Math.cos(a)*22*d-69,r=5+floor(rand()*10);
    disc(u,v,r,'#d36f91');disc(u,v-4,r-1,'#fca0b6');disc(u,v-8,r-3,'#ffd2d5');
    for(let k=0;k<8;k++)box(u+rand()*12-6,v-r+rand()*6,2,2,'#fff0de')
  }
  g.restore()
}
function meadow(){
  const pink=scene===5;
  mountains(.51,17,pink?'#bb97b1':'#79aaa5',pink?'#ffebe3':'#afd0bd');
  for(let j=0;j<4;j++){
    for(let x=0;x<W;x++){
      let y=H*(.56+.075*j)+sin(x*.022+2*j)*11+rand()*2;
      box(x,y,1,H,['#97bd88','#aacf76','#85af72','#598662'][j]);
      for(let k=0;k<4;k++)box(x,y+rand()*22,2,1,rand()<.7?'#dce58866':'#669a6d77')
    }
  }
  if(pink){
    for(let j=0;j<H*.37;j++){
      const x=W*.48+sin(j*.064)*j*.56;
      box(x-3-j*.4,H*.63+j,6+j*.82,1,'#f5c5a1')
    }
    blossom(W*.12,H*.72,1);blossom(W*.92,H*.68,-1)
  }else{
    for(let i=0;i<3;i++){
      let x=round(W*[.23,.72,.86][i]),y=round(H*(.62+.04*(i%2))),r=i?13:24;
      for(let j=0;j<r*1.6;j++)box(x-j*.08-1,y-r*1.6+j,2+j*.16,1,'#fffae2')
    }
  }
  for(let j=0;j<W*1.5;j++){
    const x=rand()*W,y=(.71+rand()*.27)*H;
    box(x,y,1,5,'#52844b');star(x,y,1+floor(rand()*2),['#fffac9','#ffb980','#f9b4be'][j%3]);box(x,y,1,1,'#bc7551')
  }
}
function books(x,y,count){
  for(let j=0;j<count;j++){
    let w=20+floor(rand()*10);
    box(x+j%3,y-j*5-5,w,5,['#aa5457','#517384','#c3915a','#4d877e'][j%4]);
    box(x+j%3+2,y-j*5-4,w-3,3,'#ffe2b8')
  }
}
function desk(){
  const night=scene===8,lib=scene===9;
  const y=round(H*.70),x=round(W/2),wall=night?'#352945':lib?'#527565':'#bd8175';
  if(night){
    for(let i=0;i<W;i+=20){
      let top=round(y-22-rand()*38);
      box(i,top,20,70,'#414266');
      for(let j=0;j<18;j++)box(i+3+j%3*6,top+5+floor(j/3)*8,3,4,rand()<.43?'#ffcc88':'#61628b')
    }
  }else{
    mountains(.54,13,lib?'#669f89':'#b7899a',lib?'#97ba89':'#e8b7a6');
    if(!lib)blossom(x-101,y+13,1);
    else forest(.68,40,'#497568')
  }
  for(let side of [-1,1]){
    for(let j=61;j<W/2;j+=87)box(x+j*side,0,5,y,wall);
    if(lib){
      box(side<0?0:x+86,0,W/2-86,y,'#49333b');
      for(let j=y;j>0;j-=35){
        for(let k=87;k<W/2;k+=6){
          let h=15+round(rand()*17),X=x+k*side;
          box(X,j-h,5,h,['#a45b4e','#997049','#7c9476','#dda467','#607078'][floor(rand()*5)]);
          box(X,j-h+4,5,1,'#f2c587')
        }
        box(side<0?0:x+83,j-3,W/2-83,4,'#835247')
      }
    }else{
      for(let j=0;j<W*.22;j++){
        let width=W*.22+sin(j*.12)*3;
        box(side<0?j:W-j-1,0,1,y-j/width*58,night?(j%17<9?'#43304e':'#533654'):(j%17<9?'#db918c':'#f5aba0'))
      }
    }
  }
  box(0,y-16,W,7,wall);box(0,y-9,W,H,night?'#36233c':'#a36454');
  g.save();g.translate(x,y);
  box(-W/2,0,W,7,night?'#90525c':'#e69f75');box(-W/2,7,W,5,'#713f42');
  books(-100,0,4);books(66,0,3);
  // Desk lamp
  line(-68,-3,-80,-42,'#513e51',3);line(-80,-42,-55,-61,'#513e51',3);
  box(-76,-4,20,4,'#573345');
  for(let j=0;j<13;j++)box(-60-j*.55,-62+j,11+j,1,night?'#e5985e':'#538082');
  box(-64,-49,20,2,'#fff2ae');halo(-54,-40,29,'#ffda7499');
  // Student with a different silhouette and palette in each room.
  const hair=night?'#25213a':lib?'#56333b':'#87404a',skin=night?'#df986e':lib?'#ae654a':'#ffd1a7';
  const knit=night?'#8a75ba':lib?'#efaa59':'#d75d70';
  disc(37,-52,23,hair);box(21,-54,38,41,hair);
  if(!lib)disc(53,-72,night?13:10,hair);
  if(lib)for(let j=0;j<15;j++)disc(36+sin(j)*22,-48+Math.cos(j)*22,8,hair);
  box(27,-43,13,17,skin);disc(32,-51,17,skin);box(14,-51,6,4,skin);
  for(let j=0;j<18;j++)box(14+j,-66,1,13-j*.55,hair);
  disc(44,-62,12,hair);box(42,-60,13,30,hair);
  box(20,-53,3,5,'#392439');box(18,-54,5,1,'#392439');box(20,-52,1,1,'#fff7d9');box(17,-46,6,2,'#f4867b');
  box(22,-41,4,1,'#933f47');box(26,-43,1,2,'#933f47');
  if(lib){
    for(let Y of [-57,-46])box(15,Y,15,1,'#463444');
    for(let X of [15,29])box(X,-57,1,12,'#463444');
    box(30,-54,12,1,'#463444')
  }
  for(let j=0;j<=17;j++)box(23+j,-55-Math.sqrt(289-(j-17)**2),3,3,'#ffe9c7');
  box(40,-70,3,21,'#ffe9c7');disc(42,-51,9,'#f8ccc1');disc(42,-51,6,knit);
  disc(36,-17,16,knit);box(20,-17,33,17,knit);box(24,-32,20,4,'#ffe5bb');
  line(32,-21,18,-7,knit,9);box(2,-10,29,9,knit);box(1,-10,5,9,'#ffe0b1');box(-6,-8,7,6,skin);
  line(38,-20,23,-7,night?'#ac94d9':lib?'#f7bf77':'#ee7986',5);
  box(7,-5,20,2,night?'#ac94d9':lib?'#f7bf77':'#ee7986');
  box(47,-26,13,26,'#573443');
  // Notebook computer, tea and a curled cat
  for(let j=0;j<29;j++)box(-46+j*.3,-32+j,39,1,night?'#655882':'#7d829f');
  disc(-22,-18,3,'#fff1d6');box(-37,-4,49,4,'#504660');
  box(-62,-13,12,13,'#ffdfa4');box(-65,-11,4,7,'#ffdfa4');
  disc(83,-22,9,'#e69555');disc(74,-22,7,'#ffbd79');
  for(let X of [68,76])box(X,-31,4,6,'#ffbd79');
  box(70,-22,3,1,'#65343a');box(76,-22,3,1,'#65343a');
  box(79,-19,13,3,'#ffcc8a');g.restore()
}
function dayMotion(t,bass,high){
  if(scene===6){
    for(let i=0;i<3;i++){
      const x=W*[.23,.72,.86][i],y=H*(.62+.04*(i%2)),r=i?13:24;
      ctx.save();ctx.translate(round(x),round(y-r*1.6));ctx.rotate(t*.48+i);
      ctx.fillStyle='#fff5db';
      for(let j=0;j<3;j++){
        ctx.fillRect(-1,-r,2,r);ctx.fillRect(0,-r,2,r*.52);ctx.rotate(Math.PI*2/3)
      }
      ctx.restore()
    }
  }
  if(scene>=7){
    for(let j=0;j<8;j++){
      let a=(j*2+t*6)%16;
      ctx.fillStyle='rgba(255,255,238,'+(.62-a*.035)+')';
      ctx.fillRect(round(W/2-57+sin(a*.6+t)*2),round(H*.70-15-a),2,2)
    }
  }
  for(const [u,v,z,p] of flakes){
    let x=round((u+t*(3+z*5))%W),y=round((v+t*(3+z*3))%H);
    if(scene===4){
      if(v<H*.58)continue;
      ctx.fillStyle='rgba(255,255,230,'+(.45+.45*sin(t*2+p)+high*.4)+')';
      ctx.fillRect(round(u),round(v),round(2+z*5+bass*4),1)
    }else if(scene===8){
      if(u<W*.23||u>W*.77||Math.abs(u-W/2)<62)continue;
      ctx.fillStyle='#deecff99';ctx.fillRect(round(u),round((v+t*72)%(H*.58)),1,5)
    }else{
      ctx.fillStyle=scene===5?'#ff87ab':'#fff6c2cc';
      ctx.fillRect(x+round(sin(t+p)*6),y,scene===5?3:1+round(high*2),scene===5?2:1)
    }
  }
}
