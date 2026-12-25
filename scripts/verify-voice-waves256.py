#!/usr/bin/env python3
"""Check rendered files for format, clipping, silence, and timing, not artistic quality."""
from pathlib import Path
import sys,json,numpy as np,soundfile as sf
root=Path(__file__).resolve().parents[1]
rows=[json.loads(l) for l in (root/'voice-render256.jsonl').read_text().splitlines()]
stats=[]
for q in rows:
 f=root/'audio'/'voices'/q['file']
 a,sr=sf.read(f,dtype='float32')
 assert a.ndim==1 and sr==24000 and np.isfinite(a).all(),q['id']
 peak=float(np.abs(a).max())
 rms=float(np.sqrt(np.mean(a*a)))
 assert .008<peak<.995 and rms>.007,q['id']
 assert abs(len(a)/sr-q['duration'])<.075,q['id']
 stats.append((peak,rms,len(a)/sr,f.stat().st_size))
print(json.dumps({'status':'PASS','clips':len(stats),'speakers':len(set(q['speaker'] for q in rows)),'seconds':round(sum(t[2] for t in stats),2),'bytes':sum(t[3] for t in stats),'peakMin':round(min(t[0] for t in stats),4),'peakMax':round(max(t[0] for t in stats),4),'rmsMin':round(min(t[1] for t in stats),4),'rmsMax':round(max(t[1] for t in stats),4)},indent=2))
