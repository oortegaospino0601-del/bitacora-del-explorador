import json, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
K=sys.argv[1]; out=sys.argv[2]
g=json.load(open('guion.json'))
k=Kokoro(K+'/kokoro-v1.0.onnx',K+'/voices-v1.0.bin')
SR=24000
def trim(x,thr=0.006):
    i=np.where(np.abs(x)>thr)[0]
    if len(i)==0: return x
    pad=int(0.03*SR); return x[max(0,i[0]-pad):i[-1]+pad]
audio=[np.zeros(int(0.12*SR))]; t=0.12; T=[]
for si,s in enumerate(g['sentences']):
    S={'id':s['id'],'clauses':[]}
    for ci,c in enumerate(s['clauses']):
        tts=c.replace('live','laiv')
        a,sr=k.create(tts,voice=g['voice'],speed=g['speed'],lang='es'); a=trim(a)
        st=t; audio.append(a); t+=len(a)/SR
        S['clauses'].append({'text':c,'start':round(st,3),'end':round(t,3)})
        last=ci==len(s['clauses'])-1
        gap=0.0 if last else (0.10 if c.endswith(',') or c.endswith(':') else 0.22)
        audio.append(np.zeros(int(gap*SR))); t+=gap
    gap={'hook':0.25,'falla':0.45,'vacia':0.35,'puerta':0.9,'valor':0.3}.get(s['id'],0.28)
    if si==len(g['sentences'])-1: gap=1.6
    S['start']=S['clauses'][0]['start']; S['end']=S['clauses'][-1]['end']
    audio.append(np.zeros(int(gap*SR))); t+=gap
    T.append(S)
y=np.concatenate(audio).astype(np.float32)
y=y/np.max(np.abs(y))*0.89
sf.write(out+'/voz.wav',y,SR)
json.dump({'total':round(t,3),'sentences':T},open(out+'/timing.json','w'),ensure_ascii=False,indent=1)
print('total',round(t,2))
for S in T: print(S['id'],S['start'],S['end'],[c['start'] for c in S['clauses']])
