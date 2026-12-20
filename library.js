const external=$('external'), localPanel=document.querySelector('.player');
$('react').onclick=()=>{
  reactive=!reactive;
  $('react').setAttribute('aria-pressed',String(reactive));
  notice(reduced.matches?'Motion is disabled in system settings':reactive?'Music effects on':'Music effects off')
};
function openSources(stream){
  show(stream?'Link a music player':'Add music',[]);
  $('problem').textContent='';$('sources').hidden=false;
  $('localChoice').hidden=stream;
  $('moreSources').open=false;
  $('musicMenu').hidden=stream;
  if(!stream){resetComposer();renderLists();renderFiles()}
  $(stream?'link':'newList').focus()
}
$('add').onclick=()=>openSources(false);
$('swap').onclick=()=>openSources(true);
$('browse').onclick=()=>$('files').click();
// Preserve the existing playlist database and keep individual imports independent.
let fileDB;
function audioStore(op,...args){
  if(!fileDB)fileDB=new Promise((resolve,reject)=>{
    const request=indexedDB.open('chip-3-audio',1);
    request.onupgradeneeded=()=>request.result.createObjectStore('songs');
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error)
  });
  return fileDB.then(db=>new Promise((resolve,reject)=>{
    const tx=db.transaction('songs',op==='getAll'?'readonly':'readwrite');
    const req=tx.objectStore('songs')[op](...args);
    tx.oncomplete=()=>resolve(req.result);
    tx.onabort=()=>reject(tx.error||req.error)
  }))
}
function localSong(file){
  const id=JSON.stringify([file.name,file.size,file.lastModified]);
  let track=allSongs.find(item=>item.fileId===id);
  if(!track){
    track={file,fileId:id,title:file.name.replace(/\.[^.]+$/,''),artist:'Local audio',
      seconds:1,src:URL.createObjectURL(file),imported:true};
    allSongs.push(track)
  }
  return track
}
async function restoreAudio(){
  try{
    for(const file of await audioStore('getAll'))localSong(file).saved=true;
    renderFiles()
  }catch{
    $('fileRows').textContent='Browser storage is unavailable.'
  }
}
function renderFiles(){
  const rows=$('fileRows');rows.replaceChildren();
  const songs=allSongs.filter(t=>t.fileId);
  if(!songs.length){rows.textContent='No imported files yet.';return}
  for(const track of songs){
    const row=document.createElement('div'),start=document.createElement('button'),remove=document.createElement('button');
    start.type=remove.type='button';
    start.textContent=track.title+(track.saved?'':' (this tab)');
    start.onclick=()=>switchQueue(allSongs,'',allSongs.indexOf(track));
    remove.textContent='Remove';
    remove.onclick=async()=>{
      if(!confirm('Remove “'+track.title+'” from this browser’s library? Original files and saved playlists stay intact.'))return;
      try{
        if(track.saved)await audioStore('delete',track.fileId);
        const pos=allSongs.indexOf(track);
        if(pos<0)return;
        if(tracks===allSongs){
          if(index===pos){music.pause();loadTrack(0,false)}
          else if(index>pos)index--
        }
        allSongs.splice(pos,1);URL.revokeObjectURL(track.src);renderFiles()
      }catch{notice('Unable to remove this file.')}
    };
    row.append(start,remove);rows.append(row)
  }
}
function addSongs(files){
  const songs=Array.from(files).filter(f=>f.type.startsWith('audio/')||/\.(mp3|wav|flac|m4a|ogg|aac|opus)$/i.test(f.name));
  if(!songs.length){notice('Choose an audio file');return}
  const items=[...new Set(songs.map(localSong))];
  switchQueue(allSongs,'',allSongs.indexOf(items[0]));
  const pending=items.filter(t=>!t.saved);
  if(!pending.length){notice('Already in your library');return}
  Promise.allSettled(pending.map(async track=>{
    await audioStore('put',track.file,track.fileId);
    track.saved=true
  })).then(results=>{
    const failed=results.filter(item=>item.status==='rejected').length;
    notice(failed?'Storage unavailable for '+failed+' file(s) · this tab only':'Saved to your library');
    renderFiles()
  })
}
restoreAudio();
$('files').onchange=e=>{if(e.target.files.length)addSongs(e.target.files);e.target.value=''};
document.addEventListener('dragover',e=>{if(e.dataTransfer.types.includes('Files'))e.preventDefault()});
document.addEventListener('drop',e=>{
  if(e.dataTransfer.files.length){e.preventDefault();addSongs(e.dataTransfer.files)}
});
function streamURL(text){
  let url;
  try{url=new URL(text.trim())}catch{return}
  // Optional official self-host setup, only when explicitly entered.
  if(localStation&&url.origin==='http://localhost:3000'&&!url.username&&!url.password)
    return ['Monochrome',url.href,640];
  if(url.protocol!=='https:')return;
  const host=url.hostname.replace(/^www\./,''),parts=url.pathname.split('/').filter(Boolean);
  if(host==='monochrome.st'&& !url.port && !url.username && !url.password){
    if(parts.length===0||['track','album','artist','playlist','userplaylist','mix','library','search'].includes(parts[0])){
      return ['Monochrome',url.href,640]
    }
  }
  if(host==='open.spotify.com'){
    if(parts[0]?.startsWith('intl-'))parts.shift();
    const [kind,id]=parts;
    if(['track','playlist','album'].includes(kind)&&/^[A-Za-z0-9]{22}$/.test(id||''))
      return ['Spotify','https://open.spotify.com/embed/'+kind+'/'+id,kind==='track'?152:352]
  }
  if(!['youtube.com','music.youtube.com','m.youtube.com','youtu.be'].includes(host))return;
  const id=host==='youtu.be'?parts[0]:url.searchParams.get('v'),list=url.searchParams.get('list');
  const base='https://www.youtube.com/embed/';
  if(/^[\w-]{11}$/.test(id||''))return ['YouTube',base+id+(/^[\w-]{8,100}$/.test(list||'')?'?list='+list:''),270];
  if(parts[0]==='playlist'&&/^[\w-]{8,100}$/.test(list||''))return ['YouTube',base+'videoseries?list='+list,270]
}
function closeStream(){
  $('embed').replaceChildren();external.hidden=true;localPanel.hidden=false;
  external.classList.remove('monochrome','mini');
  $('react').disabled=false
}
$('return').onclick=closeStream;
$('sources').onsubmit=e=>{
  e.preventDefault();
  const source=streamURL($('link').value);
  if(!source){$('problem').textContent='Use a monochrome.st, Spotify or YouTube Music track or playlist link.';return}
  openStream(source)
};
function openStream(source){
  if(location.protocol==='file:'&&source[0]!=='Monochrome'){
    $('moreSources').open=true;
    $('problem').textContent='To stream, double-click Start FM.command in the SnowfallFM folder, then paste your link in the new tab.';
    return
  }
  const [provider,url,height]=source;
  const mono=provider==='Monochrome';
  external.classList.toggle('monochrome',mono);
  external.classList.remove('mini');
  $('resetWindow').hidden=$('shrink').hidden=$('monoHome').hidden=!mono;
  button($('shrink'),'collapsePanel','Minimize');
  if(mono){
    $('monoHome').onclick=()=>openStream(streamURL(new URL('/',url).href));
    try{localStorage.setItem('chip-3.mono',url)}catch{}
    monoCaption()
  }
  const frame=document.createElement('iframe');
  // Keep Monochrome in this frame, including when the provider requests a new tab.
  // No popup or parent-navigation permissions are granted.
  if(mono)frame.setAttribute('sandbox','allow-scripts allow-same-origin allow-forms allow-modals allow-downloads allow-presentation');
  frame.title=provider+' player';frame.src=url;frame.height=height;
  frame.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';
  frame.referrerPolicy='strict-origin-when-cross-origin';
  if(!$('words').hidden)$('closeWords').click();
  music.pause();modal.close();localPanel.hidden=true;external.hidden=false;
  const badge=$('provider');
  badge.title=provider;badge.setAttribute('aria-label',provider);
  if(mono){
    badge.setAttribute('role','img');
    badge.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M8 2H22V16H16V22H2V8H8ZM8 8V16H16V8Z"/></svg>'
  }else{
    badge.removeAttribute('role');badge.textContent=provider
  }
  $('embed').replaceChildren(frame);
  $('react').disabled=true;
  if(mono)fitMonoWindow()
};

function lastMono(){
  let saved;
  try{saved=streamURL(localStorage.getItem('chip-3.mono')||'')}catch{}
  return saved?.[0]==='Monochrome'?saved:streamURL('https://monochrome.st/')
}
function monoCaption(){
  const saved=lastMono();
  if(new URL(saved[1]).origin==='http://localhost:3000'){
    $('monoCaption').textContent='Open your local Monochrome instance on port 3000.';return
  }
  $('monoCaption').textContent=new URL(saved[1]).pathname==='/'?
    'Browse and listen in a panel inside chip-3.':'Reopen your last Monochrome link inside chip-3.'
}
monoCaption();
$('monoOpen').onclick=()=>openStream(lastMono());
$('shrink').onclick=()=>{
  const small=external.classList.toggle('mini');
  button($('shrink'),small?'growPanel':'collapsePanel',small?'Expand':'Minimize');
  if(!small)fitMonoWindow()
};

// The server only lists files in the project’s dedicated music folder.
async function scanCollection(manual=false){
  const status=$('collectionStatus');
  if(!localStation&&location.protocol!=='file:'){$('collection').hidden=true;return}
  if(location.protocol==='file:'){
    status.textContent='Open Start FM.command for the permanent playlist.';
    $('scan').disabled=true;
    return
  }
  $('scan').disabled=true;
  try{
    const response=await fetch('collection.json',{cache:'no-store'});
    if(!response.ok)throw new Error('Library unavailable');
    const records=await response.json();
    const before=allSongs.length;
    const existing=new Set(allSongs.map(track=>track.src));
    for(const entry of records){
      if(!existing.has(entry.src))allSongs.push(entry)
    }
    status.textContent=records.length+' in folder · '+(allSongs.length-before)+' added';
    if(manual&&records.length){
      modal.close();$('playlist').click()
    }
  }catch{
    status.textContent='Restart Start FM.command to load the music folder.'
  }finally{
    $('scan').disabled=false
  }
}
$('scan').onclick=()=>scanCollection(true);
scanCollection();

// Keep saved audio in the browser. Use references for files already on the station.
let listDB;
function database(){
  if(!listDB)listDB=new Promise((resolve,reject)=>{
    const request=indexedDB.open('snowfall-playlists',1);
    request.onupgradeneeded=()=>request.result.createObjectStore('lists');
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error)
  });
  return listDB
}
async function listOp(op,...args){
  const db=await database();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('lists',op==='get'||op==='getAllKeys'?'readonly':'readwrite');
    const req=tx.objectStore('lists')[op](...args);
    tx.oncomplete=()=>resolve(req.result);
    tx.onabort=()=>reject(tx.error||req.error)
  })
}
function switchQueue(songs,name='',first=0){
  if(!songs.length)return;
  if(modal.open)modal.close();
  closeStream();
  const previous=tracks[index],old=tracks;
  tracks=songs;queueName=name;
  loadTrack(first,true,previous);
  if(old!==allSongs&&old!==songs){
    for(const track of old)if(track.imported)URL.revokeObjectURL(track.src)
  }
}
$('station').onclick=()=>switchQueue(allSongs);
function resetComposer(){
  $('composer').hidden=true;$('newList').hidden=false;
  $('station').hidden=tracks===allSongs;
  $('sources').hidden=false;$('savedLists').hidden=false;
  $('saveStatus').textContent='';$('listFiles').value='';
  $('picks').replaceChildren()
}
function setListMode(link){
  $('songChoices').hidden=link;
  $('playlistURL').hidden=!link;
  $('playlistURL').disabled=!link;
  $('playlistURL').required=link;
  $('fileMode').setAttribute('aria-pressed',String(!link));
  $('urlMode').setAttribute('aria-pressed',String(link));
  $('saveInfo').textContent=link?'Paste a Monochrome, Spotify or YouTube Music playlist link. Monochrome opens here after saving.':'Selected files are saved in this browser on this device.';
  $('saveStatus').textContent=''
}
function composeList(){
  $('saveStatus').textContent='';
  $('station').hidden=$('newList').hidden=$('sources').hidden=$('savedLists').hidden=true;
  $('composer').hidden=false;
  $('listName').value=$('playlistURL').value=$('listFiles').value='';
  $('selection').textContent='';
  $('picks').replaceChildren();
  allSongs.forEach((track,i)=>{
    const label=document.createElement('label'),check=document.createElement('input');
    check.type='checkbox';check.value=i;
    label.append(check,track.title);$('picks').append(label)
  });
  setListMode(false);$('listName').focus()
}
$('newList').onclick=composeList;
$('fileMode').onclick=()=>setListMode(false);
$('urlMode').onclick=()=>setListMode(true);
$('cancelList').onclick=resetComposer;
$('pickSongs').onclick=()=>$('listFiles').click();
$('listFiles').onchange=()=>{
  const count=$('listFiles').files.length;
  $('selection').textContent=count?count+' file'+(count===1?'':'s')+' selected':''
};
$('composer').onsubmit=async e=>{
  e.preventDefault();
  const name=$('listName').value.trim(),status=$('saveStatus');
  if(!name){status.textContent='Enter a playlist name.';return}
  let record;
  if(!$('playlistURL').hidden){
    const link=$('playlistURL').value.trim();
    const source=streamURL(link);
    if(!source||!/(?:\/(?:user)?playlist\/|[?&]list=)/.test(source[1])){
      status.textContent='Paste a supported playlist link, including the playlist ID.';return
    }
    record={link}
  }else{
    const songs=Array.from($('picks').querySelectorAll('input:checked'),check=>{
      const song=allSongs[Number(check.value)];
      return song.imported?{file:song.file}:{...song}
    });
    for(const file of $('listFiles').files){
      if(file.type.startsWith('audio/')||/\.(mp3|m4a|flac|wav|ogg|aac|opus)$/i.test(file.name))songs.push({file})
    }
    if(!songs.length){status.textContent='Choose audio files or select songs from your library.';return}
    record={songs}
  }
  $('saveList').disabled=true;status.textContent='Saving…';
  try{
    await listOp('add',record,name);
    const source=record.link&&streamURL(record.link);
    if(source?.[0]==='Monochrome'&&modal.open&&!$('composer').hidden){
      resetComposer();
      openStream(source);
      notice('Playlist saved in chip-3')
    }else{
      resetComposer();await renderLists();
      status.textContent='Saved. Select the playlist to play it.'
    }
  }catch(err){
    status.textContent=err.name==='ConstraintError'?'That name is already in use. Try another name.':'Could not save. Check storage space and site permissions.'
  }finally{$('saveList').disabled=false}
};
async function playList(name){
  try{
    const record=await listOp('get',name);
    if(record.link){
      const source=streamURL(record.link);
      if(!source)throw Error('Unsupported link');
      openStream(source);return
    }
    const songs=record.songs.map(song=>song.file?{
      title:song.file.name.replace(/\.[^.]+$/,''),seconds:1,artist:name,
      imported:true,src:URL.createObjectURL(song.file)
    }:song);
    switchQueue(songs,name)
  }catch{$('saveStatus').textContent='Could not open this playlist.'}
}
async function renderLists(){
  const container=$('savedLists');
  container.replaceChildren();
  try{
    const names=await listOp('getAllKeys');
    container.replaceChildren();
    for(const name of names){
      const row=document.createElement('div'),start=document.createElement('button'),remove=document.createElement('button');
      start.textContent='▶  '+name;start.onclick=()=>playList(name);
      remove.textContent='Delete';remove.setAttribute('aria-label','Delete '+name);
      remove.onclick=async()=>{
        if(!confirm('Delete “'+name+'” and its browser copies? Original files will stay on your device.'))return;
        try{await listOp('delete',name);await renderLists()}
        catch{$('saveStatus').textContent='Unable to delete playlist.'}
      };
      row.append(start,remove);container.append(row)
    }
  }catch{$('saveStatus').textContent='Enable browser storage to save playlists.'}
}

// Monochrome floats independently of the page. Resize the existing iframe in place.
const monoKey='chip-3.monoBounds';
let monoBounds=null,windowDrag=null;
try{
  const saved=JSON.parse(localStorage.getItem(monoKey));
  if(saved&&['left','top','width','height'].every(k=>Number.isFinite(saved[k])))monoBounds=saved
}catch{}

function panelLimits(){
  const head=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--head-edge'))||0;
  const top=Math.min(head+10,Math.max(8,innerHeight-308));
  return {left:8,top,right:innerWidth-8,bottom:innerHeight-8,
          minW:Math.min(360,innerWidth-16),minH:Math.min(280,innerHeight-8-top)}
}
function panelRect(rect,edge,dx,dy,limit){
  const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
  let w=clamp(rect.width,limit.minW,limit.right-limit.left);
  let h=clamp(rect.height,limit.minH,limit.bottom-limit.top);
  let x=clamp(rect.left,limit.left,limit.right-w);
  let y=clamp(rect.top,limit.top,limit.bottom-h);
  if(edge==='move'){
    x=clamp(x+dx,limit.left,limit.right-w);
    y=clamp(y+dy,limit.top,limit.bottom-h)
  }else{
    const right=x+w,bottom=y+h;
    if(edge.includes('w')){x=clamp(x+dx,limit.left,right-limit.minW);w=right-x}
    if(edge.includes('n')){y=clamp(y+dy,limit.top,bottom-limit.minH);h=bottom-y}
    if(edge.includes('e'))w=clamp(w+dx,limit.minW,limit.right-x);
    if(edge.includes('s'))h=clamp(h+dy,limit.minH,limit.bottom-y)
  }
  return {left:x,top:y,width:w,height:h}
}
function drawPanel(rect){
  for(const prop of ['left','top','width','height']){
    external.style.setProperty('--mono-'+prop,rect[prop]+'px')
  }
  external.classList.add('sized')
}
function fitMonoWindow(){
  if(monoBounds&&!external.hidden&&external.classList.contains('monochrome')&&!external.classList.contains('mini')){
    drawPanel(panelRect(monoBounds,'',0,0,panelLimits()))
  }
}
function resetMonoWindow(){
  monoBounds=null;
  external.classList.remove('sized');
  try{localStorage.removeItem(monoKey)}catch{}
}
function beginPanelDrag(e,edge){
  if(e.button!==0||windowDrag||!external.classList.contains('monochrome')||external.classList.contains('mini'))return;
  if(edge==='move'&&e.target.closest('button,a'))return;
  e.preventDefault();
  const handle=e.currentTarget;
  handle.setPointerCapture(e.pointerId);
  windowDrag={edge,handle,id:e.pointerId,x:e.clientX,y:e.clientY,rect:external.getBoundingClientRect(),limit:panelLimits()};
  external.classList.add('dragging')
}
function dragPanel(e){
  const d=windowDrag;
  if(!d||e.pointerId!==d.id)return;
  const dx=e.clientX-d.x,dy=e.clientY-d.y;
  if(!d.moved&&Math.abs(dx)+Math.abs(dy)<2)return;
  d.moved=true;
  monoBounds=panelRect(d.rect,d.edge,dx,dy,d.limit);
  drawPanel(monoBounds)
}
function endPanelDrag(e){
  const d=windowDrag;
  if(!d||(e.pointerId!=null&&e.pointerId!==d.id))return;
  windowDrag=null;
  external.classList.remove('dragging');
  if(d.handle.hasPointerCapture(d.id))d.handle.releasePointerCapture(d.id);
  if(d.moved)try{localStorage.setItem(monoKey,JSON.stringify(monoBounds))}catch{}
}
for(const side of ['n','e','s','w','nw','ne','se','sw']){
  const grip=document.createElement('span');
  grip.className='resizeEdge '+side;
  grip.title='Drag to resize';
  grip.setAttribute('aria-hidden','true');
  grip.onpointerdown=e=>beginPanelDrag(e,side);
  external.append(grip)
}
$('streamBar').onpointerdown=e=>beginPanelDrag(e,'move');
$('streamBar').ondblclick=e=>{
  if(external.classList.contains('monochrome')&&!e.target.closest('a,button'))resetMonoWindow()
};
$('resetWindow').onclick=resetMonoWindow;
external.addEventListener('pointermove',dragPanel);
for(const event of ['pointerup','pointercancel','lostpointercapture'])external.addEventListener(event,endPanelDrag);
addEventListener('blur',endPanelDrag);
addEventListener('resize',()=>requestAnimationFrame(fitMonoWindow));
