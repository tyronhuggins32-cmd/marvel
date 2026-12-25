#!/usr/bin/env python3
"""Offline original character dialogue; no network requests, no browser speech."""
import argparse, json, subprocess, time, pathlib, os, fcntl
import numpy as np
import onnxruntime as ort
from kokoro_onnx import Kokoro
import soundfile as sf

root=pathlib.Path(__file__).resolve().parents[1]
p=argparse.ArgumentParser()
p.add_argument('--model',required=True);p.add_argument('--voices',required=True)
p.add_argument('--threads',type=int,default=4);p.add_argument('--max-new',type=int,default=40)
p.add_argument('--start-group',choices=['story','ambient'],default='story');p.add_argument('--resident-extras',action='store_true')
args=p.parse_args()
lock=(root/'.voice-render256.lock').open('a')
try:fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
except BlockingIOError:raise SystemExit('Another voice render is already running; wait or inspect the journal.')
# All are the model's permitted stock styles or blends, not copies of human actors.
cast={
'sharon':('af_bella',1.01),'tiny':('am_onyx:0.85+am_fenrir:0.15',.94),'rollins':('am_michael:0.65+am_onyx:0.35',.96),
'emmett':('am_eric',.97),'barney':('am_santa:0.45+am_michael:0.55',.92),'cook':('am_echo',.92),'jack':('am_liam',.96),
'julie':('af_nicole',1.03),'operator':('af_aoede',1.0),'johnny':('am_puck',1.07),'reed':('am_michael',.98),
'ben':('am_fenrir',.92),'sue':('af_heart',.96),'skrull':('bm_lewis:0.65+am_onyx:0.35',.94),'guard':('am_echo:0.4+am_liam:0.6',1.02),
'martha':('af_sarah',.94),'eli':('am_eric:0.3+am_liam:0.7',1.01),'ruth':('af_sarah:0.35+af_heart:0.65',.98),
'frank':('am_onyx',.97),'nora':('af_nova',1.03),'cal':('am_puck:0.5+am_echo:0.5',1.04),'civilian':('am_adam:0.45+am_michael:0.55',.99),'guest':('af_river:0.3+af_aoede:0.7',.98),
'crystal':('af_bella:0.3+af_nova:0.7',1.01),'medusa':('af_kore',.96),'karnak':('bm_fable',.96),'gorgon':('am_fenrir:0.4+am_onyx:0.6',.96),'triton':('bm_george',.95),'mayor':('am_santa:0.25+am_onyx:0.75',.94),
'jules':('am_puck:0.3+am_eric:0.7',.99),'helen':('af_heart:0.4+af_kore:0.6',.96),'liam':('am_liam:0.5+am_michael:0.5',1.03),'dora':('af_nicole:0.4+af_sarah:0.6',.97),'miles':('am_fenrir:0.2+am_puck:0.8',1.02),'inez':('af_aoede:0.25+af_bella:0.75',.92),'walter':('am_michael:0.3+am_santa:0.7',.91),
}
# Exact current story cue texts from the owner's existing adaptation.
inventory=json.loads((root/'voice-casting227.json').read_text())['characters']
groups={k:[dict(q,speaker=k) for q in c['cues']] for k,c in inventory.items()}
# Existing free-roam and royal dialogue from the game's source, not invented generic substitutes.
ambient={
'martha':['Morning. The streets have been strange lately.','Be careful near the crossroads.'],
'eli':['Did you see that flying overhead?','I should get back to work.'],
'ruth':['That was quite a landing!','I hope everyone is all right.'],
'frank':['Easy with the cars, big guy.','You heroes certainly keep this town busy.'],
'nora':['Is that the Human Torch?','I have never seen anything like it.'],
'cal':["Hey! Watch where you're going!",'You all right over there?'],
'civilian':["Look, it's the Fantastic Four!",'Something odd is going on around here.'],
'guest':['Did you hear that?', "I think I'll stay inside."],
'crystal':['Welcome to Attilan! We have been preparing the celebrations all morning. The colors of the city are especially lovely today.'],
'medusa':['Welcome to our wedding.'],
'karnak':['Our customs are often unfamiliar to visitors. Take a moment to observe the ornamental patterns; each one has a meaning.'],
'gorgon':['You have arrived just in time. I am helping move the wedding decorations; there is no shortage of things to do!'],
'triton':['The gardens are quiet today. The aquatic sculpture catches the palace light beautifully; you should see it before the festival ends.']
}
for speaker,lines in ambient.items():
 groups[speaker]=[dict(speaker=speaker,text=line,id=f'v256-{speaker}-{i+1}',file=f'{speaker}/v256-{speaker}-{i+1}.ogg') for i,line in enumerate(lines)]

# One exact, recognizable cue per speaker as early as possible. Then fill scene continuity.
first_ids={'sharon':'A17-opening-05','tiny':'A17-opening-20','rollins':'A17-23-17usdaa','emmett':'A17-08-mroyx0','barney':'A17-09-m6kw8o','cook':'A17-11-1uw8sg0','jack':'A17-11-hr574u','julie':'A17-19-yrja0i','operator':'A17-18-1uaq4qt','johnny':'A17-27-1n9pwbc','reed':'A17-22-1q29vsp','ben':'A17-26-11d5dta','sue':'A17-22-1ke61qx','skrull':'A17-30-rhe1ym','guard':'A17-38-deelzz'}
for speaker,g in groups.items():
 if speaker in first_ids:
  g.sort(key=lambda q:0 if q['id']==first_ids[speaker] else 1)
story_order=['sharon','johnny','ben','reed','sue','julie','tiny','rollins','emmett','barney','cook','jack','operator','skrull','guard']
roam_order=list(ambient)
order=story_order+roam_order if args.start_group=='story' else roam_order+story_order
queue=[groups[s][i] for i in range(max(map(len,groups.values()))) for s in order if i<len(groups[s])]
# Optional exact lines of the named core residents, plus the Mayor's finale.
residents={'martha':'The milk tasted strange yesterday.','eli':"My neighbor hasn't come outside since the delivery.",'ruth':'The trucks all came from the processing plant.','frank':'Something is happening to the people here.','nora':'Check the kitchen. I left the carton there.','cal':"Please don't wreck our town.",'mayor':'The Fantastic Four have saved our town.','jules':'The bakery clerk saw a milk truck after midnight.','helen':"There's a locked storeroom behind the market.",'liam':'My sister found strange markings on the cartons.','dora':'A delivery driver was asking about the old dairy.','miles':'Did you see the orange light above the countryside?','inez':'Our pharmacist said some residents need urgent help.','walter':'The mayor has been keeping records at the square.'}
if args.resident_extras:
 queue=[dict(speaker=speaker,text=line,id=f'v256-resident-{speaker}',file=f'{speaker}/v256-resident-{speaker}.ogg') for speaker,line in residents.items()]

audio_root=root/'audio'/'voices'; audio_root.mkdir(parents=True,exist_ok=True)
journal=root/'voice-render256.jsonl'; manifest=root/'recorded-voices227.js'
completed={}
if journal.exists():
 for line in journal.read_text().splitlines():
  try:
   q=json.loads(line)
   if (audio_root/q['file']).is_file():completed[q['id']]=q
  except (ValueError,KeyError):pass

o=ort.SessionOptions();o.intra_op_num_threads=args.threads;o.inter_op_num_threads=1;o.execution_mode=ort.ExecutionMode.ORT_SEQUENTIAL
k=Kokoro.from_session(ort.InferenceSession(args.model,sess_options=o,providers=['CPUExecutionProvider']),args.voices)
def get_style(spec):
 return sum(k.voices[x.split(':')[0]]*float(x.split(':')[1] if ':' in x else 1.0) for x in spec.split('+'))
def save_manifest():
 temp=manifest.with_suffix('.js.tmp')
 temp.write_text('// Local Kokoro-82M original neural speech. No browser speech. See VOICE-PACK-256.md.\nexport const RECORDED_VOICES227=Object.freeze('+json.dumps(list(completed.values()),ensure_ascii=False,indent=2)+');\n')
 os.replace(temp,manifest)
n=0
for q in queue:
 if q['id'] in completed:continue
 if n>=args.max_new:break
 speaker=q['speaker']; style,pace=cast[speaker]; t=time.time()
 # Keep exact display text; only normalize typographical curly apostrophes for phonemization.
 spoken=q['text'].replace('’',"'").replace('‘',"'").replace('“','"').replace('”','"')
 style_vec=get_style(style)
 try:
  a,sr=k.create(spoken,voice=style_vec,speed=pace,lang='en-us')
  if a.size<sr*.12 or not np.isfinite(a).all():raise ValueError('bad signal')
  peak=float(np.abs(a).max())
  if peak<.008:raise ValueError('near silent')
  # Gentle fixed normalization with peak protection, retaining prosody and breaths.
  a=(a*min(1.65,0.82/peak)).astype(np.float32)
  file=audio_root/q['file'];file.parent.mkdir(parents=True,exist_ok=True)
  wav=file.with_suffix('.wav.tmp');sf.write(wav,a,sr,format='WAV')
  tmp=file.with_suffix('.tmp.ogg')
  subprocess.run(['ffmpeg','-nostdin','-hide_banner','-loglevel','error','-y','-i',str(wav),'-c:a','libvorbis','-q:a','3','-ac','1',str(tmp)],check=True)
  wav.unlink();os.replace(tmp,file)
  record={**{x:q[x] for x in ('id','speaker','text','file')},'duration':round(a.size/sr,3),'voice':style,'model':'Kokoro-82M v1.0 offline','synthetic':True}
  with journal.open('a') as f:f.write(json.dumps(record,ensure_ascii=False)+'\n')
  completed[q['id']]=record;save_manifest();n+=1
  print('OK',q['id'],speaker,'secs',record['duration'],'render',round(time.time()-t,1),'bytes',file.stat().st_size,flush=True)
 except Exception as e:print('FAIL',q['id'],str(e),flush=True)
print('COMPLETED',len(completed),'total; this pass',sum(q['id'] in completed for q in queue),'of',len(queue),flush=True)
