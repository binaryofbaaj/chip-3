// Original settings with their own sky, silhouette and interface palette.
const worlds=[
  ['Cloud post','Anime · floating gardens','#589cdb','#fff6d2','#9de7d9','#102d41'],
  ['Lantern line','Anime · summer railway','#544d91','#ffa577','#ffbd97','#301f43'],
  ['Distant orbit','Interstellar · cosmic drama','#050b18','#273a52','#ffd39a','#142336'],
  ['Red static','Stranger Things · supernatural mystery','#110d26','#e44b47','#ff9f9c','#290f21'],
  ['Owl tower','Harry Potter · magical school','#121638','#8781bc','#f5cf8d','#211932']
];
function cinema(){
  const [, ,top,bottom,accent]=worlds[scene-10];
  const gradient=g.createLinearGradient(0,0,0,H*.71);
  gradient.addColorStop(0,top);gradient.addColorStop(1,bottom);box(0,0,W,H,gradient);
  if(scene!==10)for(let i=0;i<W*.52;i++)star(rand()*W,rand()*H*.6,i%22?0:1,'#fae6d780');
  const x=round(W*.74),y=round(H*.31);
  if(scene!==12&&scene!==13){
    halo(x,y,53,accent+'99');disc(x,y,scene===11?19:13,'#fff4cf')
  }
  if(scene===10){
    for(let j=0;j<38;j++){
      let u=rand()*W,v=(.36+rand()*.64)*H;
      for(let i=0;i<6;i++)disc(u+i*6,v,4+floor(rand()*10),'#fff9e6')
    }
    for(const [cx,cy,r] of [[.15,.46,21],[.81,.56,32],[.4,.65,42]]){
      g.save();g.translate(round(cx*W),round(cy*H));
      for(let i=-r;i<=r;i++){
        let h=(r-Math.abs(i))*.8+rand()*6;
        box(i,0,1,h,i<0?'#695476':'#977279');box(i,-3,1,5+rand()*6,'#579772');
        box(i,-4,1,rand()*4,'#bfd76b');
        if(i%7===0)box(i,0,1,h+rand()*17,'#387e69')
      }
      box(-9,-16,19,12,'#fff1bf');box(-3,-12,5,8,'#754965');
      for(let i=0;i<=12;i++)box(-i,-28+i,i*2+1,1,'#d45d56');
      for(let i=0;i<3;i++)disc(12+i*3,-12,7,'#458872');
      box(-15,-29,1,25,'#554564');box(-15,-29,9,5,'#f89156');
      g.restore()
    }
  }else if(scene===11){
    mountains(.54,17,'#805475','#ba747d');forest(.65,22,'#48395c');
    const b=round(H*.69);
    box(0,b,W,H,'#201f3e');box(0,b-5,W,5,'#4f3655');
    for(let i=0;i<W;i+=47)box(i,b,6,H,'#130f2e');
    for(let i=10;i<W;i+=91){
      box(i,b-67,3,65,'#302943');box(i-4,b-60,15,2,'#302943');
      for(let j=0;j<91;j++)box(i+j,b-60+sin(j*Math.PI/91)*7,1,1,'#302943')
    }
    for(let i=0;i<3;i++){
      let a=round(W*.5)-111+i*75;
      box(a,b-32,73,27,'#75304e');box(a,b-32,73,3,'#e79776');
      for(let j=0;j<7;j++){
        box(a+3+j*10,b-26,7,11,'#ffdd89');
        if(j%3)disc(a+6+j*10,b-17,2,'#65415d')
      }
      box(a,b-12,73,2,'#fa9b4b')
    }
  }else if(scene===12){
    const cx=W*.51,cy=H*.57,r=round(Math.min(33,W*.106));
    halo(cx,cy,r*2.7,'#ffb568ab');
    for(let j=8;j>=1;j--)disc(cx,cy,r+j,j%2?'#ef9c53':'#ffc887');
    disc(cx,cy,r,'#060815');
    for(let i=-r*4;i<r*4;i++){
      const a=cy-i*.08;
      box(cx+i,a,1,1+rand()*3,'#ff9b50');box(cx+i,a,1,1,'#fff5da');
      if(Math.abs(i)>r)box(cx+i,a+sin(i/r)*7,1,1,'#ffba7688')
    }
    mountains(.805,14,'#10162a','#5a6d83')
  }else if(scene===13){
    for(let i=0;i<5;i++){
      let u=rand()*W,v=H*.38;
      for(let j=0;j<13;j++){
        let next=u+rand()*26-13;line(u,v,next,v+5,'#ffbe9177');v+=5;u=next
      }
    }
    forest(.67,38,'#641e38');forest(.74,33,'#230f27');
    const a=W*.52,b=H*.68;
    line(a-22,b,a-4,b-59,'#190e21',3);line(a+22,b,a+4,b-59,'#190e21',3);
    for(let i=0;i<5;i++){
      const d=20-i*3;line(a-d,b-i*10,a+d-3,b-i*10-10,'#190e21',2);
      line(a+d,b-i*10,a-d+3,b-i*10-10,'#190e21',2)
    }
    box(a-26,b-68,52,21,'#1b1026');box(a-28,b-71,56,4,'#2c172e');
    for(let i=0;i<27;i++)box(a-28+i,b-71-i*.41,56-i*2,1,'#271830');
    box(a,b-90,1,11,'#271830');halo(a,b-90,10,'#ff2f24ed')
  }else{
    mountains(.57,14,'#514878','#73618b');forest(.68,26,'#332b52');
    for(let j=-4;j<=4;j++){
      const a=round(W*.47)+j*18,b=round(H*.71),h=36+floor(rand()*25)+(j===0?21:0);
      box(a-10,b-h,21,h,'#282445');
      for(let k=0;k<=13;k++)box(a-k,b-h-22+k*1.7,k*2+1,2,'#181c39');
      box(a,b-h-29,1,9,'#282445');box(a,b-h-29,7,3,'#c06468');
      for(let i=0;i<3;i++)for(let k=0;k<h-10;k+=11)
        if(rand()>.3)box(a-7+i*6,b-h+k+4,3,6,'#ffc475')
    }
    forest(.79,32,'#121732')
  }
}
function cinemaMotion(t){
  for(const [u,v,z,p] of flakes){
    const x=round((u+t*(z+1)*3)%W),y=round(H-((v+t*(2+z*6))%H));
    ctx.fillStyle=worlds[scene-10][4];ctx.globalAlpha=.45+.43*sin(t+p);
    if(scene===11&&z>.82){ctx.fillRect(x,y,4,6);ctx.fillStyle='#fff3af';ctx.fillRect(x+1,y+1,2,4)}
    else ctx.fillRect(x,y,1+round(high+z),1+round(high));
    ctx.globalAlpha=1
  }
}
