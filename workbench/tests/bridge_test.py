"""Use a temporary configuration, loopback fixture provider and real Windows encryption."""
import sys, threading, tempfile, json, base64, urllib.request as req, urllib.error as err, zipfile,io,os,subprocess,secrets
from pathlib import Path
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
root=Path(__file__).resolve().parents[1];sys.path.insert(0,str(root))
import yiqi_bridge as w
from PIL import Image, ImageDraw
class Provider(BaseHTTPRequestHandler):
    def log_message(self,*args):pass
    def do_POST(self):self.do_GET()
    def do_GET(self):
        assert self.headers.get('Authorization')=='Bearer '+key
        d=json.loads(self.rfile.read(int(self.headers.get('content-length',0))) or '{}')
        code=200;endpoint=self.path.split('/')[-1];body={}
        if self.path.startswith('/401/'):code=401
        elif self.path.startswith('/429/'):code=429
        elif self.path.startswith('/bad/'):body='bad'
        elif endpoint=='models':body={'data':[{'id':'demo-png'},{'id':'demo-text'}]}
        elif endpoint=='generations':
            assert d['n']==1 and d['output_format']=='png' and d['background']=='transparent' and d['model']=='demo-png'
            body={'data':[{'b64_json':data}]}
        elif endpoint in ('responses','completions'):
            typ='responses' if endpoint=='responses' else 'chat';msg=d['input' if typ=='responses' else 'messages'][0]['content'];assert len(msg)==4 and d['model']=='demo-text'
            text=json.dumps({'suggestions':[None,{'key':'beat','value':.271,'why':'第 03 段适当延长准备动作'},{'key':'size','value':.94,'why':'第 08 段增加边缘留白'},{'key':'invalid','value':-1,'why':'skip'}]})
            if typ=='responses':
                assert not d['store'] and msg[1]['type']=='input_image';body={'output':[{'content':[{'type':'output_text','text':text}]}]}
            else:
                assert msg[1]['type']=='image_url';body={'choices':[{'message':{'content':text}}]}
        else:code=404
        out=json.dumps(body).encode() if body!='bad' else b'invalid';self.send_response(code);self.send_header('Content-Length',str(len(out)));self.end_headers();self.wfile.write(out)
        calls.append(endpoint)

def run(server):
    threading.Thread(target=server.serve_forever,daemon=True).start();return 'http://127.0.0.1:'+str(server.server_port)
def post(action,d={},code=200,origin=None):
    request=req.Request(url+'/api/'+action,data=json.dumps(d).encode(),headers={'X-YiQi':'studio','Content-Type':'application/json','Origin':origin or url})
    try:r=req.urlopen(request,timeout=10)
    except err.HTTPError as e:r=e
    raw=r.read();assert r.code==code,(action,r.code,code);assert key.encode() not in raw;return json.loads(raw)
def verify():
    global url
    assert not post('status')['ready'];post('status',{},403,'https://example.invalid');post('test',{},400)
    cfg={'base':mock+'/v1','key':key,'mode':'responses','image':'demo-png','text':'demo-text'}
    assert post('save',cfg)['ready'];assert key.encode() not in w.CONFIG.read_bytes();assert w.config()['key']==key
    for change in ({'base':'http://example.invalid'},{'base':mock+'/v2','key':''},{'text':''},{'mode':'no'},{'base':'https://example.invalid/v1/responses'}):post('save',{**cfg,**change},400)
    assert post('test')['count']==2
    post('review',{'prompt':'review','images':[]},400)
    for part in ('401','429','bad'):
        post('save',{**cfg,'base':mock+'/'+part});m=post('test',{},400);assert (part if part!='bad' else 'JSON') in m['error']
    post('save',{**cfg,'base':'http://127.0.0.1:1'});assert '网络' in post('test',{},400)['error']
    post('save',cfg);server.shutdown();server.server_close();again=w.start(root,0,media=media);url=run(again)
    try:
        assert post('status')['ready'] and post('test')['count']==2;assert not post('forget')['ready'];assert not w.CONFIG.exists()
        for path in ['/yiqi_bridge.py','/out/scan.json','/tests/workflow.cjs']:
            try:req.urlopen(url+path);raise AssertionError('unexpected file')
            except err.HTTPError as e:assert e.code==404
        print('DPAPI / restart / clear / 401 / 429 / bad JSON / offline / origin / routes OK',flush=True)
        env={**os.environ,'YIQI_TEST_KEY':key};subprocess.run(['node','tests/workflow.cjs',url,mock+'/v1',str(media)],cwd=root,env=env,check=True)
        assert not w.CONFIG.exists()
        for path in (root/'out').glob('workflow*'):
            assert key.encode() not in path.read_bytes()
            if path.suffix=='.zip':
                with zipfile.ZipFile(path) as z:
                    assert z.testzip() is None,(path,'bad CRC')
                    if 'batch-set' in path.name:assert len(z.namelist())==12
                    if 'batch-png' in path.name:assert len(z.namelist())==3
                    if 'batch-cloud' in path.name:assert len(z.namelist())==2
                    assert all('/' not in n for n in z.namelist())
        assert {'generations','responses','completions'}.issubset(calls);print('ZIP checks + no credentials OK',calls)
    finally:again.shutdown();again.server_close()
if __name__=='__main__':
    media=Path(sys.argv[1] if len(sys.argv)>1 else root)/'参考视频';assert media.is_dir(),'Supply path to installed workbench as argument'
    key=secrets.token_urlsafe(24);calls=[]
    im=Image.new('RGBA',(256,256));draw=ImageDraw.Draw(im);draw.ellipse((64,15,190,120),fill='#ffbb87');draw.polygon([(92,108),(168,108),(207,223),(47,223)],fill='#259590');draw.rectangle((102,122,152,165),fill='#efeccc');buf=io.BytesIO();im.save(buf,format='PNG');data=base64.b64encode(buf.getvalue()).decode()
    with tempfile.TemporaryDirectory() as tmp:
        w.CONFIG=Path(tmp)/'temp.dat';fixture=ThreadingHTTPServer(('127.0.0.1',0),Provider);mock=run(fixture);server=w.start(root,0,media=media);url=run(server)
        try:verify()
        finally:fixture.shutdown();fixture.server_close()
