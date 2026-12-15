"""Local workbench service with per-user encrypted Windows storage."""
from pathlib import Path
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
import ctypes,json,os,sys,tempfile,threading,urllib.request,urllib.error,urllib.parse,webbrowser,re
PAGE='YiQi英雄动效设计工作台_三步版.html'
ROOT=Path(__file__).resolve().parent
CONFIG=Path(os.environ.get('LOCALAPPDATA',Path.home()))/'YiQiStudio'/'provider.dat'
LOCK=threading.Lock()
class UserError(Exception):pass
class Blob(ctypes.Structure):
    _fields_=[('n',ctypes.c_uint32),('p',ctypes.c_void_p)]
def protect(data,decode=False):
    if sys.platform!='win32':raise UserError('本机密钥库需要 Windows 当前用户。')
    buf=ctypes.create_string_buffer(data);source=Blob(len(data),ctypes.addressof(buf));result=Blob()
    method=ctypes.windll.crypt32.CryptUnprotectData if decode else ctypes.windll.crypt32.CryptProtectData
    if not method(ctypes.byref(source),None,None,None,None,1,ctypes.byref(result)):
        raise UserError('Windows 无法处理配置，请使用保存时的账户或清除配置后重新填写。')
    try:return ctypes.string_at(result.p,result.n)
    finally:ctypes.windll.kernel32.LocalFree(ctypes.c_void_p(result.p))
def config():
    with LOCK:return json.loads(protect(CONFIG.read_bytes(),True)) if CONFIG.is_file() else {}
def status():
    c=config();return {**{k:c.get(k,'') for k in ('base','image','text','mode')},'ready':bool(c.get('key'))}
def set_config(d):
    base=d.get('base','').strip().rstrip('/');u=urllib.parse.urlsplit(base)
    if (not u.hostname or u.username!=None or u.password!=None or u.query or u.fragment or '\\' in base or len(base)>500 or
        any(ord(c)<33 for c in base) or not(u.scheme=='https' or u.scheme=='http' and u.hostname in ('127.0.0.1','localhost','::1'))):
        raise UserError('请填 HTTPS BaseURL，含接口前缀，例如 https://api.openai.com/v1 。仅本机允许 HTTP。')
    if u.path.endswith(('/responses','/chat/completions','/images/generations')):raise UserError('请填写接口根地址，去掉最后的具体调用路径。')
    secret=d.get('key','').strip()
    if not secret:
        prev=config()
        if prev.get('base')!=base:raise UserError('更换地址需要重新输入 Key。')
        secret=prev.get('key','')
    if not re.fullmatch(r'[!-~]{1,1024}',secret):raise UserError('请输入有效的 Key。')
    clean={'base':base,'key':secret,'mode':d.get('mode')}
    if clean['mode'] not in ('responses','chat'):raise UserError('请选择审片接口。')
    for k in ['image','text']:
        model=d.get(k,'').strip()
        if not re.fullmatch(r'[a-zA-Z0-9@._:/-]{1,180}',model):raise UserError('请填写图片和审片模型名。')
        clean[k]=model
    data=protect(json.dumps(clean).encode())
    with LOCK:
        CONFIG.parent.mkdir(exist_ok=True,parents=True)
        with tempfile.NamedTemporaryFile(dir=CONFIG.parent,delete=False) as f:f.write(data)
        Path(f.name).replace(CONFIG)
    return status()
class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,*args):return None

def invoke(c,endpoint,data):
    body=json.dumps(data,ensure_ascii=False).encode() if data is not None else None
    req=urllib.request.Request(c['base']+'/'+endpoint,data=body,headers={'Authorization':'Bearer '+c['key'],'Content-Type':'application/json'})
    try:
        with urllib.request.build_opener(NoRedirect).open(req,timeout=185) as response:
            raw=response.read(28*1024*1024+1)
            if len(raw)>28*1024*1024:raise UserError('响应超过 28 MB，请降低生成尺寸。')
            return json.loads(raw)
    except urllib.error.HTTPError as e:
        hint={401:'请检查 Key。',403:'请检查模型访问权限。',404:'请检查 BaseURL、接口类型和模型名。',429:'请检查额度或稍后重试。',400:'请核对模型及接口支持的参数。'}.get(e.code,'未重试。')
        raise UserError('接口返回 HTTP '+str(e.code)+'，'+hint) from None
    except (TimeoutError,urllib.error.URLError,OSError):raise UserError('网络连接失败或超时，请核对地址、网络和服务状态。') from None
    except ValueError:raise UserError('接口未返回 JSON，请检查 BaseURL。') from None

def run_api(action,d):
    if action=='status':return status()
    if action=='save':return set_config(d)
    if action=='forget':
        with LOCK:CONFIG.unlink(missing_ok=True)
        return status()
    c=config()
    if not c:raise UserError('先在模型设置中手工填写 BaseURL 和 Key。')
    if action=='test':
        models=invoke(c,'models',None).get('data')
        if not isinstance(models,list):raise UserError('模型列表格式无法识别。')
        return {'count':len(models),'found':[k for k in ('image','text') if any(m.get('id')==c[k] for m in models)]}
    msg=d.get('prompt','')
    if not isinstance(msg,str) or not 2<=len(msg)<=12000:raise UserError('提示内容为空或太长。')
    if action=='paint':
        request={'model':c['image'],'prompt':msg,'size':'1024x1024','n':1,'output_format':'png','background':'transparent'}
        if 'gpt-image-2' in c['image']:request.pop('background')
        a=invoke(c,'images/generations',request);images=a.get('data') or [{}];data=images[0].get('b64_json','')
        if not isinstance(data,str) or not data.startswith('iVBORw0KGgo'):raise UserError('图像接口需要返回 PNG 格式的 b64_json。')
        return {'image':'data:image/png;base64,'+data}
    if action!='review':raise UserError('未知操作。')
    frames=d.get('images',[])
    if not 1<=len(frames)<=3 or not all(isinstance(x,str) and x.startswith('data:image/jpeg;base64,') for x in frames):raise UserError('缺少审片关键帧。')
    if c['mode']=='responses':
        content=[{'type':'input_text','text':msg}]+[{'type':'input_image','image_url':x} for x in frames]
        res=invoke(c,'responses',{'model':c['text'],'store':False,'input':[{'role':'user','content':content}]})
        text=''.join(seg.get('text','') for block in res.get('output',[]) for seg in block.get('content',[]) if seg.get('type')=='output_text') or res.get('output_text','')
    else:
        content=[{'type':'text','text':msg}]+[{'type':'image_url','image_url':{'url':x}} for x in frames]
        res=invoke(c,'chat/completions',{'model':c['text'],'messages':[{'role':'user','content':content}]})
        text=res['choices'][0]['message']['content']
    if not isinstance(text,str) or not text.strip():raise UserError('没有收到审片文本。')
    try:result=json.loads(text.strip().removeprefix(chr(96)*3+'json').removeprefix(chr(96)*3).removesuffix(chr(96)*3).strip())
    except ValueError:raise UserError('审片结果格式无效，原版本已保留。') from None
    if not isinstance(result,dict) or not isinstance(result.get('suggestions'),list):raise UserError('未返回参数建议。')
    suggestions=[]
    for item in result['suggestions'][:8]:
        if not isinstance(item,dict) or item.get('key') not in ('rate','beat','stride','lean','ult','burst','power','size'):continue
        value=item.get('value');why=item.get('why')
        if type(value) not in (int,float) or not -99<=value<=99 or not isinstance(why,str):continue
        suggestions.append({'key':item['key'],'value':value,'why':why[:260]})
    if not suggestions:raise UserError('没有收到有效的参数建议，原版本已保留。')
    return {'suggestions':suggestions}
class Handler(BaseHTTPRequestHandler):
    def log_message(self,*a):pass
    def reply(self,s,data,mime='application/json; charset=utf-8',headers=None):
        if not isinstance(data,bytes):data=json.dumps(data,ensure_ascii=False).encode()
        self.send_response(s);self.send_header('Content-Type',mime);self.send_header('Content-Length',str(len(data)));self.send_header('Cache-Control','no-store');self.send_header('Referrer-Policy','no-referrer');self.send_header('X-Content-Type-Options','nosniff');self.send_header('X-Frame-Options','DENY')
        for k,v in (headers or {}).items():self.send_header(k,v)
        self.end_headers()
        try:self.wfile.write(data)
        except (ConnectionError,OSError):pass
    def valid(self):return self.headers.get('Host')=='127.0.0.1:'+str(self.server.server_port)
    def do_GET(self):
        if not self.valid():return self.reply(403,{})
        path=urllib.parse.unquote(urllib.parse.urlsplit(self.path).path)
        if path in ('/','/'+PAGE):return self.reply(200,(self.server.root/PAGE).read_bytes(),'text/html; charset=utf-8')
        if path=='/yiqi-local':return self.reply(200,{'service':'yiqi-studio-v1'})
        if re.fullmatch('/参考视频/[^/\\\\:]+[.](?:mp4|webm)',path):
            media=self.server.media;f=media/path.split('/')[-1]
            if not f.is_file() or f.resolve().parent!=media.resolve():return self.reply(404,{})
            n=f.stat().st_size;match=re.fullmatch(r'bytes=(\d+)-(\d*)',self.headers.get('Range',''))
            a,b=(int(match[1]),min(n-1,int(match[2] or n-1))) if match else (0,n-1)
            if a>b:return self.reply(416,{})
            headers={'Accept-Ranges':'bytes'}
            if match:headers['Content-Range']=f'bytes {a}-{b}/{n}'
            with f.open('rb') as stream:
                stream.seek(a);return self.reply(206 if match else 200,stream.read(b-a+1),'video/'+f.suffix[1:],headers)
        return self.reply(404,{})
    def do_POST(self):
        if not self.valid() or self.headers.get('Origin')!='http://'+self.headers.get('Host','') or self.headers.get('X-YiQi')!='studio' or self.headers.get_content_type()!='application/json':return self.reply(403,{})
        if self.path not in ('/api/status','/api/save','/api/forget','/api/test','/api/paint','/api/review'):return self.reply(404,{})
        try:
            n=int(self.headers.get('Content-Length','0'))
            if not 0<n<=7*1024*1024:return self.reply(413,{'error':'请求超过限制。'})
            data=json.loads(self.rfile.read(n));result=run_api(self.path[5:],data);return self.reply(200,result)
        except UserError as e:return self.reply(400,{'error':str(e)})
        except Exception:return self.reply(400,{'error':'请求或返回格式有误，请核对配置及接口兼容性。'})
def start(root=ROOT,port=18643,media=None):
    server=ThreadingHTTPServer(('127.0.0.1',port),Handler);server.root=root;server.media=media or root/'参考视频';return server
if __name__=='__main__':
    url='http://127.0.0.1:18643/'
    try:app=start()
    except OSError:
        try:
            with urllib.request.urlopen(url+'yiqi-local',timeout=2) as r:known=json.load(r).get('service')=='yiqi-studio-v1'
        except Exception:known=False
        if not known:sys.exit('端口 18643 已被其他程序使用。')
        webbrowser.open(url);sys.exit(0)
    if '--test' not in sys.argv:webbrowser.open(url)
    print('YiQi '+url+'  关闭此窗口可结束服务。',flush=True)
    try:app.serve_forever()
    except KeyboardInterrupt:pass
    finally:app.server_close()
