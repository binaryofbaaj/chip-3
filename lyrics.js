// Lyric timing follows the media clock, including pauses, seeks and rate changes.
const words=$('words'),verses=$('verses');
let sourceTrack,lines=[],activeLine=-2,manualUntil=0,searchRequest;
const lyricCache=new Map();
function lyricId(song){
  return 'chip-3.lyrics.'+(song.file?JSON.stringify([song.file.name,song.file.size,song.file.lastModified]):song.src)
}
function parseLrc(text){
  const offset=Number(text.match(/\[offset:([+-]?\d+)\]/i)?.[1]||0)/1000;
  const result=[];
  for(const line of text.split(/\r?\n/)){
    const timing=/\[(\d{1,3}):([0-5]\d(?:[.:]\d{1,3})?)\]/g;
    const content=line.replace(timing,'').replace(/<\d+:\d+(?:\.\d+)?>/g,'').trim();
    for(const match of line.matchAll(timing)){
      const at=Number(match[1])*60+Number(match[2].replace(':','.'))-offset;
      result.push({at:Math.max(0,at),text:content||'• • •'})
    }
  }
  return result.sort((a,b)=>a.at-b.at)
}
function wordMessage(text){
  lines=[];verses.replaceChildren();
  const p=document.createElement('p');p.textContent=text;verses.append(p);
  verses.scrollTop=0
}
function centerLine(i,instant=false){
  const line=verses.children[Math.max(i,0)];
  if(!line)return;
  const y=line.offsetTop+Math.min(line.offsetHeight/2,verses.clientHeight*.3)-verses.clientHeight*.44;
  verses.scrollTo({top:y,behavior:instant||reduced.matches?'instant':'smooth'})
}
function syncLine(force=false){
  if(!lines.length||words.hidden)return;
  let lo=0,hi=lines.length;
  while(lo<hi){
    const m=(lo+hi)>>1;
    if(lines[m].at<=music.currentTime+.035)lo=m+1;else hi=m
  }
  const next=lo-1;
  if(next===activeLine&&!force)return;
  verses.children[activeLine]?.removeAttribute('aria-current');
  activeLine=next;
  verses.children[next]?.setAttribute('aria-current','true');
  if(force||performance.now()>manualUntil)centerLine(next,force)
}
function showWords(data){
  $('wordSource').textContent=data.source;
  lines=parseLrc(data.sync||'');
  if(!lines.length){wordMessage(data.plain||'No time stamps found. Load a timed .lrc file.');return}
  activeLine=-2;manualUntil=0;verses.replaceChildren();
  for(const line of lines){
    const el=document.createElement('button');
    const timestamp=stamp(line.at).padStart(5,'0');
    const copy=document.createElement('span');
    copy.textContent=line.text;
    el.append(copy);
    el.setAttribute('aria-label',timestamp+' '+line.text);
    el.title='Seek to '+timestamp;
    el.onclick=()=>{
      manualUntil=0;music.currentTime=line.at;progress();syncLine(true)
    };
    verses.append(el)
  }
  syncLine(true)
}
function cancelSearch(){
  searchRequest?.abort();searchRequest=null;$('lookup').disabled=false
}
async function findWords(){
  cancelSearch();
  const song=tracks[index],key=lyricId(song);
  const request=new AbortController();searchRequest=request;
  const timeout=setTimeout(()=>request.abort(),10000);
  $('wordSource').textContent='LRCLIB';
  $('lookup').disabled=true;
  wordMessage('Looking for lyrics…');
  try{
    const raw=song.title.replaceAll('_',' ').replace(/\s+/g,' ').trim();
    const parts=raw.split(' - ');
    const artist=song.file?parts.length>1?parts.shift():'':song.artist;
    const title=parts.join(' - ');
    const params=new URLSearchParams({track_name:title});
    if(artist)params.set('artist_name',artist);
    const res=await fetch('https://lrclib.net/api/search?'+params,{signal:request.signal,credentials:'omit',referrerPolicy:'no-referrer'});
    if(!res.ok)throw Error('Lookup failed');
    const records=await res.json();
    if(searchRequest!==request)return;
    const clean=v=>String(v).toLowerCase().replace(/[^\p{Letter}\p{Number}]/gu,'');
    const duration=Number.isFinite(music.duration)?music.duration:song.seconds;
    const matches=records.filter(r=>clean(r.trackName)===clean(title)&&
      (!artist||clean(r.artistName)===clean(artist))&&
      (duration<=1||Math.abs(r.duration-duration)<4)&&
      (r.syncedLyrics||r.plainLyrics));
    const best=matches.find(r=>r.syncedLyrics)||matches[0];
    if(!best){wordMessage('No matching lyrics found. Load a timed .lrc file for this song.');return}
    const data={sync:best.syncedLyrics,plain:best.plainLyrics,source:best.syncedLyrics?'LRCLIB · Synced':'LRCLIB · Plain text'};
    lyricCache.set(key,data);showWords(data)
  }catch{
    if(searchRequest===request)wordMessage('Lyrics service unavailable. Try again or load a local .lrc file.')
  }finally{
    clearTimeout(timeout);
    if(searchRequest===request)cancelSearch()
  }
}
function refreshWords(){
  cancelSearch();sourceTrack=tracks[index];
  const key=lyricId(sourceTrack);
  $('wordSource').textContent='';
  const instrumental=!!sourceTrack.bpm;
  $('lookup').hidden=instrumental;
  const data=lyricCache.get(key)||readPrefForLyrics(key);
  if(data)showWords(data);
  else if(instrumental)wordMessage('Instrumental  ♪');
  else if(sourceTrack.src==='music/deserve-you.m4a')findWords();
  else wordMessage('Choose Find lyrics to search LRCLIB by song name, or load a timed .lrc file.')
}
function readPrefForLyrics(key){
  try{return JSON.parse(localStorage.getItem(key))}catch{return null}
}
$('lookup').onclick=findWords;
$('importLrc').onclick=()=>$('lrcFile').click();
$('lrcFile').onchange=async e=>{
  const file=e.target.files[0],song=tracks[index];e.target.value='';
  if(!file)return;
  if(file.size>524288){notice('Choose a lyrics file smaller than 512 KB');return}
  try{
    const sync=await file.text();
    if(song!==tracks[index]||words.hidden)return;
    if(!parseLrc(sync).length){notice('Choose an LRC file with [mm:ss] time stamps');return}
    cancelSearch();
    const key=lyricId(song),data={sync,source:'Local · Synced'};
    lyricCache.set(key,data);showWords(data);
    try{localStorage.setItem(key,JSON.stringify(data))}catch{notice('Lyrics loaded for this visit only')}
  }catch{notice('Could not read this lyrics file')}
};
function toggleLyrics(on){
  words.hidden=!on;
  document.body.classList.toggle('reading',on);
  $('lyrics').setAttribute('aria-expanded',String(on));
  if(on)refreshWords();else cancelSearch()
}
$('lyrics').onclick=()=>toggleLyrics(words.hidden);
$('closeWords').onclick=()=>toggleLyrics(false);
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!modal.open&&!hub.open&&!words.hidden)toggleLyrics(false)
});
for(const event of ['wheel','touchstart','pointerdown','keydown']){
  verses.addEventListener(event,()=>manualUntil=performance.now()+3200,{passive:true})
}
setInterval(()=>{
  if(words.hidden)return;
  if(sourceTrack!==tracks[index]){refreshWords();return}
  if(manualUntil&&performance.now()>manualUntil){manualUntil=0;centerLine(activeLine)}
  syncLine()
},90);

// Keep notices, lyric viewport and streaming panels outside the player controls.
function measurePanels(){
  const bounds=(localPanel.hidden?external:localPanel).getBoundingClientRect();
  const top=Math.max(...['header','nav'].map(s=>document.querySelector(s).getBoundingClientRect().bottom));
  const css=document.documentElement.style;
  css.setProperty('--bar-edge',Math.ceil(innerHeight-bounds.top)+'px');
  css.setProperty('--head-edge',Math.ceil(top)+'px');
  css.setProperty('--half-clock',Math.ceil(document.querySelector('.clock').offsetHeight/2)+'px');
  css.setProperty('--verse-space',round(verses.clientHeight*.44)+'px');
  if(!words.hidden&&lines.length)centerLine(activeLine,true)
}
const watcher=new ResizeObserver(measurePanels);
for(const panel of [localPanel,document.querySelector('header'),document.querySelector('nav'),verses])watcher.observe(panel);
watcher.observe(external);
watcher.observe(document.querySelector('.clock'));
addEventListener('resize',measurePanels);
measurePanels()
