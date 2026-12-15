from PIL import Image
import json,sys,zipfile,io
from pathlib import Path
out=Path('out');out.mkdir(exist_ok=True)
reports={}
for key in ['swain','nasus']:
    with zipfile.ZipFile(out/(key+'.zip')) as z:
        assert z.testzip()==None
        assert len(z.namelist())==15 and all('/' not in n for n in z.namelist())
        m=json.loads(z.read('动作清单.json'));clips=m['clips'];assert m['groups']==8 and len(clips)==10
        assert m['hero']==key and m['skill']==key+'-R' and clips[7]['seconds']==6
        for n in z.namelist():
            if '总览' in n:(out/(key+'_sheet.png')).write_bytes(z.read(n))
            if '立绘' in n:
                pic=Image.open(io.BytesIO(z.read(n)));assert pic.size==(1536,1536);assert pic.getchannel('A').getextrema()==(0,255)
            if n.endswith('.yiqi3.json'):assert json.loads(z.read(n))['design']['id']==key
        assert [a['events'][0]['at'] for a in clips[2:5]]==[.224 if key=='swain' else .316]*3
        assert clips[6]['events'][1]['type']=='killBeam'
        if key=='nasus':assert clips[6]['events'][1]['at']==.356
        records=[]
        for i,c in enumerate(clips):
            im=Image.open(io.BytesIO(z.read(c['file'])));assert im.mode=='RGBA' and im.size==(640,453)
            assert im.n_frames==c['frames'] and im.info['loop']==(1 if i==9 else 0) and abs(im.n_frames/30-c['seconds'])<.017
            used=0;mx=0;corners=0;var=set()
            for j in range(im.n_frames):
                im.seek(j);im.load();assert abs(im.info['duration']-1000/30)<.01
                a=im.getchannel('A');r=a.getextrema();assert r[0]==0
                opaque=1-a.histogram()[0]/(a.width*a.height);mx=max(mx,opaque)
                assert opaque<.9,(key,i,j,opaque)
                corners=max(corners,max(a.getpixel((x,y)) for x in (0,a.width-1) for y in (0,a.height-1)))
                if r[1]>0:used+=1
                if j%5==0:var.add(a.resize((24,18)).tobytes())
            assert used>im.n_frames*.72 and len(var)>3 and corners==0,(key,i,used,len(var),corners)
            if i==9:assert r[1]==0,(key,i,r)
            records.append(dict(clip=c['id'],frames=im.n_frames,visible=used,maxCoverage=round(mx,4),corners=corners,lastAlpha=r[1]))
        reports[key]=records;print(key,sum(x['frames'] for x in records),'frames',max(x['maxCoverage'] for x in records),records[-1])
(out/'decoded.json').write_text(json.dumps(reports,indent=2),encoding='utf8')
