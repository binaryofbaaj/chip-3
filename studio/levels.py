"""Fallback envelopes for browsers that isolate file:// media from Web Audio."""
from pathlib import Path
import array, base64, json, subprocess, math
root = Path(__file__).resolve().parent.parent
tracks = ['']
def envelope(filename):
    pcm = subprocess.check_output(['ffmpeg','-loglevel','error','-i',str(root/'music'/filename),'-ac','1','-ar','8000','-f','f32le','-'])
    samples=array.array('f',pcm)
    data=bytearray()
    lo=mid=0
    for i in range(0,len(samples),320):
        power=[0,0,0]
        for x in samples[i:i+320]:
            lo+=.09*(x-lo)
            mid+=.62*(x-mid)
            power[0]+=lo*lo
            power[1]+=(mid-lo)**2
            power[2]+=(x-mid)**2
        for p,scale in zip(power,(5,7,40)):
            data.append(min(255,round(math.sqrt(p/320)*255*scale)))
    return base64.b64encode(data).decode()

for n in range(4):
    tracks.append(envelope(f'{n}.mp3'))
if (root/'music/deserve-you.m4a').is_file():
    intro = {'title':'Deserve You','artist':'Justin Bieber','seconds':187,
             'src':'music/deserve-you.m4a','levelId':0}
    (root/'music/opening.js').write_text('globalThis.chipOpening='+json.dumps(intro)+';\n'
        +'offlineLevels[0]=atob('+json.dumps(envelope('deserve-you.m4a'))+');\n')
(root/'levels.js').write_text('const offlineLevels='+json.dumps(tracks)+'.map(s=>atob(s));\n')
