"""Render a lesson into an unused output directory. No TTS or network access."""
import json, re, wave, subprocess as sp, sys, html
from pathlib import Path
root=Path(__file__).resolve().parent
fps=20
def check(ok,msg):
    if not ok:raise ValueError(msg)
def stamp(s):
    n=round(s*1000)
    return f'{n//3600000:02d}:{n//60000%60:02d}:{n//1000%60:02d},{n%1000:03d}'
def escape(s):
    return re.sub(r'([\\=#;])',r'\\\1',s.replace('\n',' '))
def build(src,out):
    book=json.loads((src/'lesson.json').read_text(encoding='utf8'))
    beats=book['beats'];lang=book['lang']
    check(re.fullmatch('[a-z]{3}',lang) and beats and (src/'scene.js').is_file(),'Check lang, beats, scene.js')
    check(beats[0].get('chapter'),'Set a chapter on the first beat')
    check(not out.exists() or not any(out.iterdir()),'Choose an unused output directory')
    (out/'proof').mkdir(parents=True)
    idx=0;ids=set();caps=[];chapters=[];asks=[]
    with wave.open(str(out/'track.wav'),'wb') as w:
        w.setparams((1,2,24000,0,'NONE','not compressed'))
        for b in beats:
            k=b['id'];hold=float(b.get('hold',.5))
            check(k not in ids and re.fullmatch('[A-Za-z0-9_-]+',k) and hold>=0 and b['text'],k)
            ids.add(k)
            with wave.open(str(src/'audio'/(k+'.wav')),'rb') as f:
                check(f.getparams()[:3]==(1,2,24000),f'{k} needs 24 kHz signed 16-bit mono PCM')
                pcm=f.readframes(f.getnframes())
            samples=len(pcm)//2;check(samples>0,k)
            frames=(samples+round(hold*24000)+1199)//1200
            w.writeframes(pcm+bytes((frames*1200-samples)*2))
            start=idx/fps;end=(idx+frames)/fps
            b.update(frame=idx,frames=frames,voice=samples/24000,duration=frames/fps)
            if b.get('chapter'):chapters.append([start,b['chapter']])
            if 'question' in b:
                q=b['question'];check(hold>=1 and 0<=q['answer']<len(q['choices']),k)
                asks.append(dict(q,time=start+b['voice']+.18))
            caps.append([start,end-.02,b['text']]);idx+=frames
    book.update(frames=idx,fps=fps)
    (out/'timing.json').write_text(json.dumps(book,ensure_ascii=False,indent=2),encoding='utf8')
    srt=''.join(f'{i}\n{stamp(a)} --> {stamp(b)}\n{line}\n\n' for i,(a,b,line) in enumerate(caps,1))
    (out/'captions.srt').write_text(srt,encoding='utf8')
    (out/'captions.vtt').write_text('WEBVTT\n\n'+re.sub(r'(\d\d:\d\d:\d\d),',r'\1.',srt),encoding='utf8')
    meta=[';FFMETADATA1','title='+escape(book['title'])]
    for i,(a,title) in enumerate(chapters):
        z=chapters[i+1][0] if i+1<len(chapters) else idx/fps
        meta+=['[CHAPTER]','TIMEBASE=1/1000','START='+str(round(a*1000)),'END='+str(round(z*1000)),'title='+escape(title)]
    (out/'chapters.txt').write_text('\n'.join(meta)+'\n',encoding='utf8')
    with sp.Popen(['node',str(root/'render.cjs'),str(src),str(out)],stdout=sp.PIPE) as node:
        try:
            res=sp.run(['ffmpeg','-nostdin','-v','error','-xerror','-f','image2pipe','-framerate',str(fps),
             '-vcodec','mjpeg','-i','pipe:0','-i','track.wav','-i','captions.srt','-f','ffmetadata','-i','chapters.txt',
             '-map','0:v','-map','1:a','-map','2:s','-map_metadata','3','-map_chapters','3','-vf',
             'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-threads','2',
             '-preset','veryfast','-crf','18','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709',
             '-c:a','aac','-b:a','128k','-c:s','mov_text','-metadata:s:a:0','language='+lang,
             '-metadata:s:s:0','language='+lang,'-disposition:s:0','0','-movflags','+faststart','lesson.mp4'],
             stdin=node.stdout,cwd=out)
        finally:node.stdout.close()
        check(node.wait()==0 and res.returncode==0,'Render failed')
    info=json.loads(sp.check_output(['ffprobe','-v','error','-of','json','-show_streams','-show_chapters','lesson.mp4'],cwd=out))
    streams={s['codec_type']:s for s in info['streams']}
    check(int(streams['video']['nb_frames'])==idx and len(info['chapters'])==len(chapters),'Frame or chapter count mismatch')
    for key in ('audio','video','subtitle'):check(abs(float(streams[key]['duration'])-idx/fps)<.08,key)
    sp.run(['ffmpeg','-v','error','-xerror','-i','lesson.mp4','-f','null','-'],cwd=out,check=True)
    p=(root.parent/'assets'/'player.html').read_text(encoding='utf8')
    d=json.dumps(dict(chapters=chapters,caps=caps,asks=asks,lang=lang),ensure_ascii=False).replace('<',r'\u003c')
    (out/'watch.html').write_text(p.replace('PLAYER_DATA',d).replace('LESSON_TITLE',html.escape(book['title'])),encoding='utf8')
    print(out/'lesson.mp4',idx,'frames',idx/fps,'seconds')
if __name__=='__main__':
    if len(sys.argv)!=3:raise SystemExit('python3 build.py LESSON_FOLDER NEW_OUTPUT_FOLDER')
    build(*[Path(x).resolve() for x in sys.argv[1:]])
