const hub=$('hub');
Object.assign(paths,{
 palette:'M12 3a9 9 0 100 18c5 0-1-6 4-6 8 0 6-12-4-12ZM7 12h.1M10 8h.1M15 8h.1M18 11h.1',
 paw:'M6 17q6-12 12 0c2 7-4 2-6 3-2-1-8 4-6-3ZM5 9a1.6 2 0 110 4 1.6 2 0 110-4M19 9a1.6 2 0 110 4 1.6 2 0 110-4M9 4a1.6 2 0 110 4 1.6 2 0 110-4M15 4a1.6 2 0 110 4 1.6 2 0 110-4'
});
$('themes').innerHTML=icon('palette');$('pets').innerHTML=icon('paw');
function openHub(panel,title){
  for(const name of ['study','theme','pet'])$(name+'Panel').hidden=name!==panel;
  $('hubTitle').textContent=title;hub.showModal()
}
$('dismiss').onclick=()=>hub.close();
hub.onclick=e=>{
  const r=hub.getBoundingClientRect();
  if(e.target===hub&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))hub.close()
};
$('themes').onclick=()=>{
  const items=[['Snowfall','Classic · winter cabin','#14143d','#8973be','#c7b2ff'],...worlds];
  $('themePanel').replaceChildren();
  items.forEach(([name,caption],i)=>{
    const id=i?i+9:0, row=document.createElement('button');
    row.innerHTML='<span class="swatch"></span><span>'+name+'<small>'+caption+'</small></span>';
    row.firstChild.style.backgroundPosition='center '+(20*i)+'%';
    row.setAttribute('aria-pressed',String(scene===id));
    row.onclick=()=>{chooseRoom(id);hub.close()};$('themePanel').append(row)
  });
  openHub('theme','Themes')
};
function readPref(key,fallback){
  try{return JSON.parse(localStorage.getItem('snowfall.'+key))??fallback}catch{return fallback}
}
function storePref(key,value){
  try{localStorage.setItem('snowfall.'+key,JSON.stringify(value))}catch{}
}
let session=readPref('focus',null),bell;
function prepareBell(){
  try{bell??=new AudioContext();bell.resume().catch(()=>{})}catch{}
}
function ring(){
  if(!bell||bell.state!=='running')return;
  [659,988].forEach((hz,i)=>{
    const v=bell.createOscillator(),env=bell.createGain(),at=bell.currentTime+i*.18;
    v.frequency.value=hz;env.gain.setValueAtTime(0,at);
    env.gain.linearRampToValueAtTime(.075,at+.015);env.gain.exponentialRampToValueAtTime(.0001,at+1.1);
    v.connect(env).connect(bell.destination);v.start(at);v.stop(at+1.2)
  })
}
function today(){
  const key=new Date().toDateString(),saved=readPref('today',{});
  return saved.key===key?saved:{key,count:0,minutes:0}
}
function phaseLength(){return 60000*(session.break?session.rest:session.work)}
function leftMs(){return session.until?Math.max(0,session.until-Date.now()):session.left}
function changePhase(done){
  if(done&&!session.break){
    const score=today();score.count++;score.minutes+=session.work;
    storePref('today',score);session.round++
  }
  session.break=!session.break;
  session.left=phaseLength();
  // Start a break at the actual deadline. Never count unattended focus blocks.
  session.until=session.break?(done?session.until:Date.now())+session.left:0;
  if(done&&session.until&&session.until<=Date.now()){
    session.break=false;session.left=phaseLength();session.until=0
  }
  if(done){ring();notice(session.break?'Focus complete · enjoy your break':'Ready for your next round?')}
  storePref('focus',session);drawStudy()
}
function drawStudy(){
  $('plan').hidden=!!session;$('session').hidden=!session;
  $('quick').hidden=$('stage').hidden=!session;$('date').hidden=!!session;
  const stats=today();
  $('stats').textContent='Today · '+stats.count+' completed · '+stats.minutes+' min focused';
  if(!session){
    studyTime='';$('study').innerHTML=icon('study')+'Study with me';
    document.title='chip-3 — Lo-fi radio'
  }else{
    if(session.until&&leftMs()===0){changePhase(true);return}
    const phase=session.break?'Break':'Focus', action=session.until?'Pause':'Start';
    const secs=Math.ceil(leftMs()/1000);
    studyTime=stamp(secs).padStart(5,'0');
    $('stage').textContent=phase+' · Round '+(session.break?session.round:session.round+1)+(session.until?'':' · Paused');
    $('stage').style.setProperty('--progress',100*(1-leftMs()/phaseLength())+'%');
    $('task').textContent=session.task||'Study with me';
    $('remaining').textContent=phase+' · '+studyTime;
    $('resume').textContent=action+' '+phase.toLowerCase();
    $('skip').textContent=session.break?'Skip break':'Take break';
    button($('quick'),session.until?'pause':'play',action+' timer');
    $('study').innerHTML=icon('study')+'<span></span>';
    $('study').lastChild.textContent=session.task||'Session';
    document.title=studyTime+' · '+phase+' · chip-3'
  }
  clockTick()
}
function toggleStudy(){
  if(!session)return;
  if(session.until&&leftMs()===0){changePhase(true);return}
  prepareBell();session.left=leftMs();session.until=session.until?0:Date.now()+session.left;
  storePref('focus',session);drawStudy()
}
$('quick').onclick=toggleStudy;
$('resume').onclick=()=>{toggleStudy();hub.close()};
$('end').onclick=()=>{session=null;storePref('focus',null);drawStudy()};
$('skip').onclick=()=>{changePhase(false);hub.close()};
$('study').onclick=()=>{drawStudy();openHub('study','Study with me')};
function highlightPreset(){
  document.querySelectorAll('[data-min]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.min===[$('work').value,$('rest').value].join(','))))
}
document.querySelectorAll('[data-min]').forEach(b=>b.onclick=()=>{
  [$('work').value,$('rest').value]=b.dataset.min.split(',');highlightPreset()
});
$('work').oninput=$('rest').oninput=highlightPreset;
$('plan').onsubmit=e=>{
  e.preventDefault();prepareBell();
  const work=Number($('work').value),rest=Number($('rest').value);
  session={work,rest,task:$('goal').value.trim(),round:0,break:false,left:work*60000,until:Date.now()+work*60000};
  storePref('focus',session);hub.close();drawStudy()
};
highlightPreset();drawStudy();
setInterval(()=>{if(session)drawStudy()},1000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&session)drawStudy()})
