const $=id=>document.getElementById(id);
const paths={
 home:'M3 11 12 3l9 8M5 10v11h5v-7h4v7h5V10',
 linkMusic:'M10 13a5 5 0 0 0 7.1 0l3-3A5 5 0 0 0 13 3l-1.8 1.8M14 11a5 5 0 0 0-7.1 0l-3 3A5 5 0 0 0 11 21l1.8-1.8',
 resetPanel:'M4 4v6h6M4 10a8.2 8.2 0 1 1 1.5 7',
 collapsePanel:'M5 16h14',
 growPanel:'M14 4h6v6M20 4l-6 6M4 14v6h6m-6 0 6-6',
 wave:'M3 10v4m4-8v12m5-16v20m5-16v12m4-8v4',
 plus:'M12 4v16M4 12h16',
 sun:'M17 12a5 5 0 11-10 0 5 5 0 0110 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
 study:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',
 terminal:'M4 5l7 7-7 7m9 0h8',
 timer:'M9 2h6m-3 0v3m6 2 2-2m-8 4v5m8-1a8 8 0 1 1-16 0 8 8 0 1 1 16 0',
 keys:'M2 5h20v14H2zM6 9h.1M10 9h.1M14 9h.1M18 9h.1M6 12h.1M10 12h.1M14 12h.1M18 12h.1M8 15h8',
 expand:'M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5',
 exit:'M8 4v5H3m18 0h-5V4m0 16v-5h5M3 15h5v5',
 snow:'M12 2v20M9 4l3 3 3-3M9 20l3-3 3 3M3 7l18 10M3 17 21 7M3 11l4-2-1-4m12 14-1-4 4-2M3 13l4 2-1 4M18 5l-1 4 4 2',
 rain:'M6 15a4 4 0 010-8 6 6 0 0111 0 4 4 0 010 8M9 14l-2 5m6-4-2 6m6-4-1 3',
 star:'M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5Z',
 aurora:'M3 7q4-4 9 0t9 0M3 12q4-4 9 0t9 0M3 17q4-4 9 0t9 0',
 volume:'M3 9h4l5-4v14l-5-4H3zM16 9q3 3 0 6m3-9q6 6 0 12',
 silent:'M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5',
 list:'M3 6h17M3 12h10M3 18h9m5-4 5 3-5 3Z',
 close:'M5 5l14 14M5 19 19 5',
 play:'M6 3L21 12 6 21Z',pause:'M5 4h5v16H5zM14 4h5v16h-5z',
 next:'M4 5l11 7-11 7ZM17 5h3v14h-3z',prev:'M20 5L9 12l11 7ZM4 5h3v14H4z'
};
function icon(name){
  const solid=['play','pause','prev','next'].includes(name);
  return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(solid?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(solid?.6:1.8)+'" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[name]+'"/></svg>'
}
function button(el,name,label){
  el.innerHTML=icon(name);el.title=label;el.setAttribute('aria-label',label)
}
document.querySelectorAll('[data-icon]').forEach(el=>button(el,el.dataset.icon,el.getAttribute('aria-label')));
const allSongs=[
  {title:'Deserve You',artist:'Justin Bieber',seconds:187,src:'music/deserve-you.m4a'},
  {title:'Midnight Cocoa',bpm:76,seconds:129,src:'music/0.mp3'},
  {title:'Last Train Home',bpm:84,seconds:117,src:'music/1.mp3'},
  {title:'Still Water',bpm:68,seconds:144,src:'music/2.mp3'},
  {title:'Paper Lanterns',bpm:81,seconds:121,src:'music/3.mp3'}
];
allSongs.forEach((song,i)=>song.levelId=i);
const localStation=['localhost','127.0.0.1'].includes(location.hostname);
let tracks=allSongs,queueName='';
let music=$('music');
const volume=$('volume'),seek=$('seek'),modal=document.querySelector('dialog');
let index=0,timerEnd=0,toastTimeout;
function notice(msg){
  const currentDialog=document.querySelector('dialog[open]');
  if(!currentDialog?.open&&!$('external').hidden){
    $('streamStatus').textContent=msg;
    clearTimeout(toastTimeout);toastTimeout=setTimeout(()=>$('streamStatus').textContent='',3000);
    $('notice').textContent='';return
  }
  $('streamStatus').textContent='';
  if(currentDialog?.open)currentDialog.prepend($('notice'));
  else if($('notice').parentElement?.tagName==='DIALOG')document.body.append($('notice'));
  $('notice').textContent=msg;
  clearTimeout(toastTimeout);toastTimeout=setTimeout(()=>$('notice').textContent='',2600)
}
// Each row is a five-bit mask. Use flat square strokes at display resolution.
const masks=[
 [14,17,17,17,17,17,14],[4,12,4,4,4,4,14],[14,17,1,6,8,16,31],
 [30,1,1,14,1,1,30],[2,6,10,18,31,2,2],[31,16,16,30,1,1,30],
 [14,16,16,30,17,17,14],[31,1,2,4,8,8,8],[14,17,17,14,17,17,14],[14,17,17,15,1,1,14]
];
let lastTime='',studyTime='';
function clockTick(){
  const now=new Date(), time=studyTime||now.toTimeString().slice(0,5);
  if(time!==lastTime){
    const c=$('digits').getContext('2d');
    c.clearRect(0,0,29,7);c.fillStyle='#f5edff';
    [...time].forEach((d,i)=>{
      if(i===2){c.fillRect(14,1,1,1);c.fillRect(14,5,1,1);return}
      masks[d].forEach((bits,y)=>{
        for(let x=0;x<5;x++)if(bits&(16>>x))c.fillRect([0,7,0,17,24][i]+x,y,1,1)
      })
    });
    $('digits').setAttribute('aria-label',time);lastTime=time;
    $('date').textContent=now.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'});
    $('date').dateTime=now.toISOString()
  }
  if(timerEnd&&Date.now()>=timerEnd){
    setTimer(0);closeStream();music.pause();notice('Sleep timer ended')
  }
}
clockTick();setInterval(clockTick,1000);
function cover(){
  const c=$('album').getContext('2d');
  const bg=c.createLinearGradient(0,0,0,28);
  bg.addColorStop(0,['#45347f','#331844','#133d65','#253267'][index%4]);
  bg.addColorStop(.72,['#fc98ac','#ff955b','#65d5cf','#ec91ec'][index%4]);
  bg.addColorStop(1,'#ffcd91');c.fillStyle=bg;c.fillRect(0,0,36,36);
  c.fillStyle='#ffedc5';
  for(let y=-5;y<=5;y++){
    let w=Math.round(Math.sqrt(28-y*y));c.fillRect(23-w,14+y,w*2+1,1)
  }
  for(let i=0;i<13;i++)c.fillRect((i*17)%36,(i*i)%11,1,1);
  for(let j=0;j<3;j++){
    c.fillStyle=['#89578c','#483769','#1c1b42'][j];
    for(let x=0;x<36;x++){
      let y=round(20+j*4+4*sin(x*.21+index+j*4)+sin(x*2));
      c.fillRect(x,y,1,36)
    }
  }
  c.fillStyle='#11132a';
  for(let x of [1,4,8,13,30,34]){
    for(let y=0;y<15;y++){
      let w=floor(y*.23);c.fillRect(x-w,y+18+x%7,2*w+1,1)
    }
  }
}
function stamp(t){return floor(t/60)+':'+String(floor(t%60)).padStart(2,'0')}
function fill(el){el.style.setProperty('--fill',el.value/el.max*100+'%')}
function progress(){
  seek.max=Number.isFinite(music.duration)?music.duration:tracks[index].seconds;
  seek.value=music.currentTime;fill(seek);
  $('position').textContent=stamp(music.currentTime);$('duration').textContent=stamp(seek.max);
  seek.setAttribute('aria-valuetext',stamp(music.currentTime)+' of '+stamp(seek.max))
}
// Use the same logical track for both encodings and old saved playlists.
const openingM4a='music/deserve-you.m4a',openingMp3='music/deserve-you.mp3';
let alternateSource='',requestedPlay=false,waitingForGesture=false;
function retryEncoding(){
  if(!alternateSource)return false;
  const next=alternateSource;
  alternateSource='';
  const resume=requestedPlay;
  music.src=next;
  if(resume)play(true);
  return true
}
function playbackFailed(){
  requestedPlay=waitingForGesture=false;
  button($('play'),'play','Play');
  $('startHint').textContent='↻ Retry audio';
  $('startHint').hidden=false;
  notice('Could not load '+tracks[index].title+'. Check the connection and retry.')
}
function play(opening=false){
  if(music.error&&!opening)loadTrack(index,false);
  waitingForGesture=false;
  requestedPlay=true;
  const current=music,src=current.src;
  // Request native playback in the click handler before doing any audio analysis.
  const started=current.play();
  if(!opening)startAnalysis();
  started.then(()=>{
    if(opening&&current===music&&src===music.src&&!music.paused)startAnalysis(true)
  }).catch(err=>{
    if(current!==music||src!==music.src||err.name==='AbortError')return;
    if(err.name==='NotAllowedError'){
      requestedPlay=false;
      waitingForGesture=tracks[index].src===openingM4a;
      button($('play'),'play','Play');
      $('startHint').textContent=waitingForGesture?'▶ Play Deserve You':'▶ Press play';
      $('startHint').hidden=false;
      if(waitingForGesture)notice('Autoplay blocked. Tap the scene or press Space to play.')
    }else if(!retryEncoding())playbackFailed()
  })
}
function loadTrack(i,start=true,previous=tracks[index]){
  const nextIndex=(i+tracks.length)%tracks.length;
  if(location.protocol==='file:'&&!!previous.imported!==!!tracks[nextIndex].imported){
    // Isolate local file URLs from the Web Audio graph used by blob URLs.
    music.pause();
    const fresh=music.cloneNode(false);
    fresh.volume=music.volume;fresh.muted=music.muted;
    music.replaceWith(fresh);music=fresh;bindAudio();
    analyser?.disconnect();analyser=null
  }
  index=nextIndex;
  $('title').textContent=tracks[index].title;$('artist').textContent=tracks[index].artist||'chip-3';
  waitingForGesture=false;requestedPlay=start;
  $('startHint').hidden=true;
  const song=tracks[index];
  const hosted=location.protocol==='https:'&&!localStation;
  alternateSource=song.src===openingM4a?(hosted?openingM4a:openingMp3):'';
  music.src=song.src===openingM4a&&hosted?openingMp3:song.src;
  cover();progress();
  if(start)play()
}
function toggle(){music.paused?play():music.pause()}
function bindAudio(){
music.onplay=()=>{waitingForGesture=false;$('startHint').hidden=true;button($('play'),'pause','Pause')};
music.onpause=()=>{
  if(music.paused&&!music.error)requestedPlay=false;
  button($('play'),'play','Play')
};
music.onerror=()=>{
  if(!music.error||music.error.code===1)return;
  if(!retryEncoding())playbackFailed()
};
music.onended=()=>loadTrack(index+1);
music.ontimeupdate=progress;
music.onloadedmetadata=()=>{
  if(Number.isFinite(music.duration))tracks[index].seconds=music.duration;
  progress()
};
}
bindAudio();
seek.oninput=()=>{music.currentTime=Number(seek.value);progress()};
$('play').onclick=toggle;
$('prev').onclick=()=>loadTrack(index-1);
$('next').onclick=()=>loadTrack(index+1);
function syncVolume(){
  const muted=music.muted||music.volume===0;
  button($('mute'),muted?'silent':'volume',muted?'Unmute':'Mute');
  volume.value=music.muted?0:music.volume;fill(volume)
}
volume.oninput=()=>{music.muted=false;music.volume=Number(volume.value);syncVolume()};
$('mute').onclick=()=>{
  if(music.volume===0){music.volume=.7;music.muted=false}else music.muted=!music.muted;
  syncVolume()
};
volume.oninput();loadTrack(0,false);
$('startHint').onclick=()=>play();
// A trusted scene click also works on touchscreens. Leave transport, links
// and dialogs to their own handlers, and never restart a deliberate pause.
document.addEventListener('click',e=>{
  if(!waitingForGesture||!e.isTrusted||!music.paused||!$('external').hidden)return;
  if(e.target.closest('.transport,.audio,#actions,input,a,dialog,#external'))return;
  play()
});
play(true);
function chooseRoom(i){
  scene=(i+rooms.length)%rooms.length;
  const palette=worlds[scene-10];
  document.body.style.setProperty('--lilac',palette?.[4]||'#c7b2ff');
  document.body.style.setProperty('--ink',palette?.[5]||'#0c0d22');
  const sceneIcon=icon(['snow','rain','star','aurora','sun','sun','sun','study','study','study'][scene]||'star');
  $('room').innerHTML=sceneIcon+rooms[scene];
  $('lyricScene').innerHTML=sceneIcon;
  paint()
}
$('forward').onclick=()=>chooseRoom(scene+1);
$('back').onclick=()=>chooseRoom(scene-1);
chooseRoom(0);
$('terminal').onclick=()=>{
  ascii=!ascii;$('terminal').setAttribute('aria-pressed',String(ascii));paint()
};
function show(title,items,select,active){
  $('musicMenu').hidden=true;$('sources').hidden=true;
  $('heading').textContent=title;$('options').replaceChildren();
  items.forEach(([label,detail],i)=>{
    const row=document.createElement(select?'button':'div');
    row.textContent=label;
    const info=document.createElement(select?'small':'kbd');info.textContent=detail;row.append(info);
    if(select){
      row.setAttribute('aria-pressed',String(i===active));
      row.onclick=()=>{modal.close();select(i)}
    }
    $('options').append(row)
  });
  modal.showModal()
}
$('close').onclick=()=>modal.close();
modal.onclick=e=>{
  if(e.target!==modal)return;
  const r=modal.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()
};
$('playlist').onclick=()=>{show(queueName||'Playlist',tracks.map(({title,bpm,seconds,artist})=>[title,(bpm?bpm+' BPM':artist)+(seconds>1?' · '+stamp(seconds):'')]),i=>{closeStream();loadTrack(i)},index);
  const edit=document.createElement('button');
  edit.textContent='+ Add playlist';edit.onclick=()=>{modal.close();openSources(false);composeList()};
  $('options').append(edit);
  if(queueName){
    const back=document.createElement('button');
    back.textContent='Return to all songs';back.onclick=()=>switchQueue(allSongs);
    $('options').append(back)
  }
};
$('room').onclick=()=>show('Scenes',rooms.map((name,i)=>[name,i===scene?'Selected':i>=10?'Theme':i>=7?'Study':i>=4?'Day':'Night']),chooseRoom,scene);
function setTimer(min){
  timerEnd=min?Date.now()+min*60000:0;
  $('timer').setAttribute('aria-pressed',String(!!min));
  if(min)notice('Music will pause in '+min+' minutes')
}
$('timer').onclick=()=>{
  const times=[15,30,45,60,0];
  show('Sleep timer',times.map(n=>[n?n+' minutes':'Off',!n&&timerEnd?Math.ceil((timerEnd-Date.now())/60000)+' min left':'']),i=>setTimer(times[i]),timerEnd?-1:4)
};
$('keys').onclick=()=>show('Keyboard shortcuts',[
 ['Play / pause','Space'],['Change track','← →'],['Lyrics','L'],['Change scene','S'],['Study with me','D'],['Themes','H'],['Pet','B'],['ASCII mode','A'],['Playlist','P'],['Add music','+'],['Music effects','V'],['Mute','M'],['Sleep timer','T'],['Full screen','F'],['Shortcuts','?']
]);
$('expand').onclick=async()=>{
  try{
    if(document.fullscreenElement)await document.exitFullscreen();
    else await document.documentElement.requestFullscreen()
  }catch{notice('Full screen is unavailable in this browser')}
};
if(!document.fullscreenEnabled)$('expand').hidden=true;
document.onfullscreenchange=()=>button($('expand'),document.fullscreenElement?'exit':'expand',document.fullscreenElement?'Exit full screen':'Full screen');
document.addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]')||e.metaKey||e.ctrlKey||e.altKey||(e.target.tagName==='INPUT'&&e.key.startsWith('Arrow')))return;
  const keys={l:'lyrics',d:'study',h:'themes',b:'pets','+':'add',v:'react',arrowleft:'prev',arrowright:'next',s:'forward',a:'terminal',p:'playlist',m:'mute',t:'timer',f:'expand','?':'keys',' ':'play'};
  const id=keys[e.key.toLowerCase()];
  if(e.key===' '&&e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible'))return;
  if(!$('external').hidden&&['prev','next','play','mute','lyrics'].includes(id))return;
  if(id){e.preventDefault();if(!e.repeat)$(id).click()}
});
