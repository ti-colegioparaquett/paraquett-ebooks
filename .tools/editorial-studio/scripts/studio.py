#!/usr/bin/env python3
"""Baseline local export and opt-in audio synthesis; run with Python 3.10+."""
import argparse, json, os, pathlib, shutil, subprocess, tempfile, wave

def run(*args): subprocess.run([str(a) for a in args], check=True)
def load(path): return json.loads(pathlib.Path(path).read_text(encoding='utf-8'))
def require(name):
    if not shutil.which(name): raise SystemExit(f'Missing dependency: {name}')

def export(a):
    require('pandoc'); source=pathlib.Path(a.source).resolve(); out=pathlib.Path(a.output).resolve(); out.parent.mkdir(parents=True,exist_ok=True)
    cmd=['pandoc',source,'--standalone','--resource-path',source.parent,'-o',out]
    if out.suffix in ('.html','.epub'):
        css=pathlib.Path(a.css or pathlib.Path(__file__).resolve().parents[1]/'templates/style.css').resolve(); cmd+=['--css',css]
        if out.suffix=='.html': cmd+=['--embed-resources']
    if out.suffix=='.pdf': cmd+=['--pdf-engine',a.pdf_engine]
    if a.reference_doc: cmd+=['--reference-doc',a.reference_doc]
    run(*cmd)

def audio(a):
    require('ffmpeg'); conf=load(a.project); p=conf['providers']; provider=p['audio']; voices=p.get('voice_map',{}); turns=load(a.dialogue)
    if not isinstance(turns,list) or not turns or any(not isinstance(t.get('text'),str) or not t['text'].strip() or not t.get('speaker') for t in turns): raise SystemExit('Invalid dialogue JSON')
    if provider not in ('local','gemini'): raise SystemExit('Provider not implemented; use manual import or build adapter')
    if provider=='gemini':
        if not (p.get('allow_external_upload') and p.get('allow_paid') and p.get('budget_limit',0)>0 and a.approve_external): raise SystemExit('External audio requires explicit approval and positive budget; provider-side spend cap must be configured separately')
        from google import genai
        key=os.environ.get(p.get('api_key_env','GEMINI_API_KEY')); model=p.get('audio_model')
        if not key or not model: raise SystemExit('Set API key and TTS model')
        client=genai.Client(api_key=key)
    out=pathlib.Path(a.output).resolve(); out.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        d=pathlib.Path(tmp); files=[]
        for i,t in enumerate(turns):
            voice=voices.get(t['speaker']); raw=d/f'{i}.wav'; norm=d/f'n{i}.wav'
            text=t['text']
            for k,v in p.get('pronunciations',{}).items(): text=text.replace(k,v)  # respelling only for synthesis; transcript keeps the original
            if provider=='local':
                textfile=d/f'{i}.txt'; textfile.write_text(text,encoding='utf-8')
                if shutil.which('say'):
                    raw=d/f'{i}.aiff'; run('say',*(['-v',voice] if voice else []),'-f',textfile,'-o',raw)
                else:
                    require('espeak'); run('espeak','-v',voice or conf.get('language','en').lower(),'-f',textfile,'-w',raw)
            else:
                if not voice: raise SystemExit('Set a voice for each speaker')
                r=client.models.generate_content(model=model,contents=text,config={'response_modalities':['AUDIO'],'speech_config':{'voice_config':{'prebuilt_voice_config':{'voice_name':voice}}}})
                part=next((x.inline_data for x in r.candidates[0].content.parts if x.inline_data),None)
                if part is None: raise RuntimeError('No audio response')
                mime=part.mime_type or ''; data=part.data
                if 'wav' in mime: raw.write_bytes(data)
                elif 'pcm' in mime.lower() or 'l16' in mime.lower():
                    import re
                    rate=re.search(r'rate=(\d+)',mime); rate=int(rate.group(1)) if rate else 24000
                    with wave.open(str(raw),'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate); w.writeframes(data)
                else: raise RuntimeError(f'Unsupported audio type {mime}')
            run('ffmpeg','-loglevel','error','-y','-i',raw,'-af','apad=pad_dur=0.25','-ar','24000','-ac','1','-c:a','pcm_s16le',norm); files.append(norm)
        listing=d/'concat.txt'; listing.write_text(''.join(f"file '{f.name}'\n" for f in files))
        run('ffmpeg','-loglevel','error','-y','-f','concat','-safe','0','-i',listing,'-af','loudnorm=I=-19:TP=-1.5:LRA=11',out)

def main():
    parser=argparse.ArgumentParser(); sub=parser.add_subparsers(dest='cmd',required=True)
    e=sub.add_parser('export'); e.add_argument('source'); e.add_argument('output'); e.add_argument('--css'); e.add_argument('--pdf-engine',default='xelatex'); e.add_argument('--reference-doc'); e.set_defaults(func=export)
    s=sub.add_parser('audio'); s.add_argument('project'); s.add_argument('dialogue'); s.add_argument('output'); s.add_argument('--approve-external',action='store_true'); s.set_defaults(func=audio)
    a=parser.parse_args(); a.func(a)
if __name__=='__main__': main()
