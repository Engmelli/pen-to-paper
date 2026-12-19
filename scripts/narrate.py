"""Generate individual English Kokoro takes locally. Existing takes stay intact."""
import argparse, json, re, wave
from pathlib import Path
import numpy as np
from kokoro_onnx import Kokoro
parser=argparse.ArgumentParser()
parser.add_argument('lesson',type=Path)
parser.add_argument('--model-dir',type=Path,default=Path.home()/'.cache/kokoro')
args=parser.parse_args()
book=json.loads((args.lesson/'lesson.json').read_text(encoding='utf8'))
if book['lang']!='eng': raise SystemExit('Supply localized audio for this lesson.')
audio=args.lesson/'audio'
audio.mkdir(exist_ok=True)
k=Kokoro(str(args.model_dir/'kokoro-v1.0.onnx'),str(args.model_dir/'voices-v1.0.bin'))
for b in book['beats']:
    if not re.fullmatch('[A-Za-z0-9_-]+',b['id']):raise ValueError(b['id'])
    f=audio/(b['id']+'.wav')
    if f.exists():continue
    a,sr=k.create(b.get('spoken',b['text']),voice=book.get('voice','af_heart'),
                  speed=book.get('speed',.96),lang='en-us')
    if sr!=24000 or len(a)<480 or np.max(abs(a))<.005:raise ValueError(f)
    a=np.clip(a,-.99,.99)
    a[:96]*=np.linspace(0,1,96)
    a[-96:]*=np.linspace(1,0,96)
    with wave.open(str(f),'wb') as w:
        w.setparams((1,2,sr,0,'NONE','not compressed'))
        w.writeframes((a*32767).astype('<i2').tobytes())
    print(b['id'],round(len(a)/sr,2),flush=True)
