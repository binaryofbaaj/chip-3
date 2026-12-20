// Browser audio analysis. Never route file:// recordings through a cross-origin node.
let audioContext,analyser,bins,reactive=true;
let bass=0,mids=0,high=0;
function startAnalysis(opening=false){
  if(location.protocol==='file:'&&!tracks[index].imported)return;
  try{
    audioContext??=new AudioContext();
    // Connecting a media element to a suspended context cuts off native sound.
    // Keep the bundled track's precomputed visualizer until the context runs.
    if(audioContext.state!=='running'){
      if(!opening)audioContext.resume().then(()=>{
        if(audioContext.state==='running'&&!music.paused)startAnalysis()
      }).catch(()=>notice('Audio effects unavailable'))
      return
    }
    if(!analyser){
      const a=audioContext.createAnalyser();
      a.fftSize=2048;a.smoothingTimeConstant=.55;
      bins=new Float32Array(a.frequencyBinCount);
      audioContext.createMediaElementSource(music).connect(a);
      a.connect(audioContext.destination);analyser=a
    }
  }catch{notice('Audio analysis unavailable in this browser')}
}
function levels(){
  let low=0,mid=0,hi=0;
  if(reactive&&!music.paused&&!music.muted&&music.volume>0&&!reduced.matches){
    if(!tracks[index].imported&&(location.protocol==='file:'||!analyser||audioContext.state!=='running')){
      const data=offlineLevels[tracks[index].levelId]||"",pos=floor(music.currentTime*25)*3;
      [low,mid,hi]=[0,1,2].map(i=>(data.charCodeAt(pos+i)||0)/255)
    }else if(analyser){
      analyser.getFloatFrequencyData(bins);
      const hz=audioContext.sampleRate/analyser.fftSize;
      function power(from,to,scale){
        let sum=0;
        for(let i=Math.ceil(from/hz);i<Math.min(bins.length,to/hz);i++)sum+=10**(bins[i]/10);
        return Math.min(1,Math.sqrt(sum)*scale)
      }
      low=power(30,165,11);mid=power(165,2000,14);hi=power(2000,10500,55)
    }
  }
  bass+=(low-bass)*(low>bass?.78:.31);
  mids+=(mid-mids)*.46;high+=(hi-high)*.6
}
function pulse(){
  if(bass+mids+high<.01)return;
  function glow(x,y,r,color,strength){
    const f=ctx.createRadialGradient(x,y,0,x,y,r);
    f.addColorStop(0,color);f.addColorStop(1,color+'00');
    ctx.globalAlpha=strength;ctx.fillStyle=f;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.globalAlpha=1
  }
  if(scene>=10){
    glow(W*.5,H*.58,78+40*bass,worlds[scene-10][4],bass*.45);
    glow(W*.74,H*.31,37,worlds[scene-10][4],high*.43)
  }else if(scene>=7){
    glow(W/2-54,H*.7-43,42,'#ffed84',bass*.68);
    glow(W/2+42,H*.7-51,13,'#fff8d8',high*.83);
    glow(W/2-15,H*.7-22,32,'#bcf6ff',mids*.38)
  }else if(scene===0){
    glow(W*.51-20,H*.68-17,42,'#ffae4d',bass*.65);
    glow(W*.51+24,H*.68-14,30,'#ffcc62',mids*.56)
  }else if(scene===1){
    for(let j=0;j<9;j++)glow(W*(j+.5)/9,H*(.54+.1*sin(j*5)),26,j%2?'#ff769a':'#94d6ff',[bass,mids,high][j%3]*.65)
  }else{
    glow(W*.74,H*(scene<4?.23:.33),54+bass*28,'#fff4b2',.55*bass);
    glow(W*.48,H*.6,85,'#ffdec8',mids*.41)
  }
}
