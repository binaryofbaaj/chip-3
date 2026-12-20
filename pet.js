const pets=[
  ['Mochi','Cat','#ffe8cf','#cb926e'],
  ['Sora','Fox','#ffab61','#c55448'],
  ['Bean','Bunny','#fff5f5','#e4b9d3']
];
const petLayer=$('petLayer'),buddy=$('buddy'),treat=$('treat');
let kind=readPref('pet',0),visible=readPref('visible',true);
let px=innerWidth*.19,py=innerHeight*.67,tx=px,ty=py,dir=1,drag=null;
let mode='roam',waitUntil=performance.now()+2300,heartUntil=0,lastStep=0,moving=false;
function sprite(canvas,n,t,walking,sleep,happy){
  const c=canvas.getContext('2d'),[, ,fur,shade]=pets[n];
  const outline='#31223e',pink='#ff82a3',cream='#fff7e6';
  c.clearRect(0,0,32,30);
  const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
  function oval(x,y,w,h,color){
    for(let i=-h;i<=h;i++){
      const d=round(w*Math.sqrt(1-i*i/(h*h)));rect(x-d,y+i,d*2+1,1,color)
    }
  }
  const step=walking?round(sin(t*13)):0;
  oval(16,27,11,1,'#17112550');
  c.save();c.translate(0,sleep?3:walking?-Math.abs(step):round(sin(t*2)*.55));
  if(n===2){oval(6,20,4,4,outline);oval(6,20,3,3,cream)}
  else for(let j=0;j<2;j++)for(let k=0;k<10;k++){
    const x=9-round(6*sin(k*.23)),y=22-k+round(sin(t*3)*k/6),r=(n===1?3:2)-j;
    oval(x,y,Math.min(r,x),r,j?k>7?cream:shade:outline)
  }
  oval(15,20,10,6,outline);oval(15,20,9,5,fur);
  for(let i=0;i<3;i++){
    const y=24+(i===1?-step:step)-(sleep?2:0);
    rect(8+i*6,y-1,5,4,outline);rect(9+i*6,y-1,3,3,cream)
  }
  rect(14,19,10,3,'#9354c1');rect(21,21,2,2,'#ffc55d');
  for(const x of [13,24]){
    if(n===2){
      oval(x,7,3,7,outline);oval(x,7,2,6,fur);rect(x-1,3,2,7,pink)
    }else{
      for(let j=0;j<7;j++){
        const width=1+floor(j*.6);
        rect(x-width,4+j,width*2+1,1,outline);
        if(j>1)rect(x-width+1,4+j,width*2-1,1,j>3?pink:fur)
      }
    }
  }
  oval(19,14,10,7,outline);oval(19,14,9,6,fur);
  if(n===0)for(let x=16;x<22;x+=2)rect(x,8,1,3,shade);
  if(n===1)for(let x of [14,24])oval(x,16,4,3,cream);
  for(let x of [15,23]){
    if(sleep||t%4.6<.15||happy){
      rect(x-1,14,4,1,outline);
      if(happy){rect(x-1,15,1,1,outline);rect(x+2,15,1,1,outline)}
    }else{rect(x,12,2,4,outline);rect(x,12,1,1,cream)}
    rect(x+(x<19?-2:1),16,3,1,pink)
  }
  rect(19,15,2,1,outline);rect(18,16,1,1,outline);rect(21,16,1,1,outline);
  c.restore();
  if(happy){for(let j=0;j<4;j++)rect(4+j,4+j,7-2*j,pink);rect(4,3,3,1,pink);rect(8,3,3,1,pink)}
  else if(sleep){rect(3,3,5,1,cream);rect(3,7,5,1,cream);for(let i=0;i<3;i++)rect(6-i,4+i,1,1,cream)}
}
function clampPet(value,max){return Math.min(max-37,Math.max(37,value))}
function target(x,y){
  tx=clampPet(x,innerWidth);ty=clampPet(y,innerHeight);
  if(reduced.matches){px=tx;py=ty}
}
function behave(next){
  mode=next;treat.hidden=next!=='snack';
  if(next==='roam'){target(px,py);waitUntil=performance.now()+1700}
  if(next==='nap')target(px,py);
  if(next==='call')target(innerWidth*.5,innerHeight*.66)
}
function toss(x,y){
  if(!visible)return;
  behave('snack');target(x,y);
  treat.style.left=tx+'px';treat.style.top=ty+'px'
}
// Native dialogs sit above every z-index. Keep the pet in the browser's
// top layer while a dialog is open, with input reserved for the dialog.
function syncPetLayer(){
  if(!petLayer.showPopover)return;
  if(visible&&(hub.open||modal.open)){
    if(!petLayer.popover){
      petLayer.popover='manual';
      petLayer.showPopover()
    }
  }else if(petLayer.popover)petLayer.removeAttribute('popover')
}
function petLoop(ms){
  requestAnimationFrame(petLoop);
  if(!visible||ms-lastStep<33)return;
  const dt=Math.min(.075,(ms-lastStep)/1000);lastStep=ms;
  syncPetLayer();
  if(!drag){
    if(mode==='roam'&&ms>waitUntil&&!moving&&!reduced.matches){
      target(Math.random()*innerWidth,Math.random()*innerHeight);
      waitUntil=ms+2300
    }
    const d=Math.hypot(tx-px,ty-py);
    if(d>2&&!reduced.matches){
      const factor=Math.min(1,dt*(mode==='roam'?64:225)/d);
      if(Math.abs(tx-px)>2)dir=tx>px?1:-1;
      px+=(tx-px)*factor;py+=(ty-py)*factor;moving=true
    }else{
      if(moving)waitUntil=ms+1500+Math.random()*4900;
      moving=false;
      if(mode==='snack'||mode==='call'){heartUntil=ms+1800;behave('roam')}
    }
  }
  const nap=mode==='nap'||(mode==='roam'&&!moving&&waitUntil-ms>4650);
  sprite($('sprite'),kind,reduced.matches?1:ms/1000,moving&&!drag&&!nap,nap,ms<heartUntil);
  // Let controls receive clicks as the pet walks across them.
  const crossing=moving&&!drag&&document.elementsFromPoint(px,py).some(el=>
    el.closest('button:not(#buddy),input,a,iframe,.resizeEdge,#streamBar'));
  buddy.style.pointerEvents=crossing?'none':'';
  buddy.style.transform='translate3d('+round(px)+'px,'+round(py)+'px,0) translate(-50%,-50%) scaleX('+dir+')'
}
function syncPet(){
  buddy.hidden=!visible;
  syncPetLayer();
  if(!visible){treat.hidden=true;behave('roam')}
  buddy.setAttribute('aria-label','Pet '+pets[kind][0]);
  $('visibility').textContent=visible?'Hide companion':'Show companion';
  $('follow').textContent=mode==='follow'?'Roam freely':'Follow me';
  $('nap').textContent=mode==='nap'?'Wake up':'Take a nap';
  storePref('pet',kind);storePref('visible',visible)
}
$('pets').onclick=()=>{
  $('companions').replaceChildren();
  pets.forEach(([name,species],i)=>{
    const b=document.createElement('button'),preview=document.createElement('canvas');
    preview.width=32;preview.height=30;sprite(preview,i,1,false,false,false);
    b.append(preview,name);b.title=species;b.setAttribute('aria-pressed',String(i===kind&&visible));
    b.onclick=()=>{kind=i;visible=true;behave('roam');heartUntil=performance.now()+1600;syncPet();hub.close()};
    $('companions').append(b)
  });
  syncPet();openHub('pet','Study companion')
};
for(const id of ['nap','follow','call','feed','visibility']){
  $(id).onclick=()=>{
    visible=id==='visibility'?!visible:true;
    if(id==='feed')toss(innerWidth*(.22+Math.random()*.56),innerHeight*.59);
    else if(id!=='visibility')behave(mode===id?'roam':id);
    syncPet();hub.close()
  }
}
buddy.onpointerdown=e=>{
  buddy.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY};behave('roam')
};
document.addEventListener('pointermove',e=>{
  if(drag){target(e.clientX,e.clientY);px=tx;py=ty}
  else if(mode==='follow')target(e.clientX-44,e.clientY+42)
});
buddy.onpointerup=buddy.onpointercancel=()=>{
  drag=null;waitUntil=performance.now()+2300
};
buddy.onclick=()=>{heartUntil=performance.now()+1600;behave('roam')};
document.addEventListener('dblclick',e=>{
  if(!modal.open&&!hub.open&&!e.target.closest('button,input,header,.player,#external'))toss(e.clientX,e.clientY)
});
addEventListener('resize',()=>{
  px=clampPet(px,innerWidth);py=clampPet(py,innerHeight);behave('roam')
});
syncPet();requestAnimationFrame(petLoop);
