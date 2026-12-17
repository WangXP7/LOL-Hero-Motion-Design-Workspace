"""Compile the supplied TiWi stages and the standard armature into one offline page."""
import json, os
from pathlib import Path
os.chdir(Path(__file__).resolve().parent)
def read(s):return Path(s).read_text('utf-8-sig')
def dump(v):return json.dumps(v,ensure_ascii=False,separators=(',',':'))
def script(s,k):return '<script id="'+k+'">\n'+s.replace('</script',r'<\/script')+'\n</script>'
roster=json.loads(read('ddragon.json'))
info={int(h['key']):dict(sid=h['id'],bio=h['blurb'],tags=h['tags'],reach=h['stats']['attackrange'],speed=h['stats']['movespeed'],version=roster['version']) for h in roster['data'].values()}
cast=json.loads(read('vendor/cast.json'))['characters']
order={'crow':'catalog anatomy portrait attack walk draw strikes rhythm ground reactions flight wings ritual air main','dog':'catalog base head armour motion staff aura effect strikes giants glow endings tempo surface dust draw'}
wrappers='const TiWi={};\n'
for role,parts in order.items():
 s='\n'.join(read(f'vendor/{role}/{k}.js') for k in parts.split())
 # Use private window and detached svg elements. Each scene has its own defs, root, and clock.
 if role=='dog':
  s=s.replace('return [x,(near?0:-9)-sin(PI*k)*36-heel*15,theta];','return [x*window.stride,(near?0:-9)-sin(PI*k)*36*window.stride-heel*15,theta];')
  s=s.replace('s.effects=on;', '''s.effects=on;
 if(s.sinceImpact!==undefined&&window.lean){
  const weight=window.lean*Math.max(0,1-Math.abs(s.sinceImpact)/.29);
  s.tilt+=weight;for(const k of ['chest','head'])if(s[k])s[k]=[s[k][0]-s[k][1]*weight*.012,s[k][1]];
 }''')
  s+='\n})();'
 else:
  assert 'const sky=on&&density?' in s
  s=s.replace('const sky=on&&density?', 'const sky=on&&density&&!window.clearSky?')
  s=s.replace('const advance=80-speed*timer+travel*eased((timer-.694)/.506);','const advance=window.stride*(80-speed*timer+travel*eased((timer-.694)/.506));')
  s=s.replace('if(t<=.41)return s;', '''if(window.lean){
  const weight=window.lean*Math.max(0,1-Math.abs(t-releaseBeat)/.22);
  s.tilt+=weight;
  for(const key of ['chest','head','shoulder','elbow','wrist','tip'])s[key]=[s[key][0]+(key==='head'?4.8:3.1)*weight,s[key][1]];
 }
 if(t<=.41)return s;''')
  s=s.replace('const age=t-stamp,expand=', 'window.stamp=stamp;const age=t-stamp,expand=')
  s=s.replace("return '<g mask=\"url(#floorMask)\">'+pavement+'</g>';", "return window.clearSky?'':'<g mask=\"url(#floorMask)\">'+pavement+'</g>';")
 wrappers+=f'TiWi.{role}=function(window,document){{\n'+s+'\n};\n'
# Garen uses the supplied layered original and six source modules.
garen=json.loads(read('vendor/garen/动作清单.json'))
cast['garen']={'title':garen['title'],'moves':garen['actions'],'timing':garen['timing']}
garen_dir='vendor/garen/'
garen_body='\n'.join(read(garen_dir+name+'.js') for name in ('feet','judgement','moves','rig','fx','finale'))
garen_body=garen_body.replace('stride=.94','stride=.94*window.stride')
garen_body=garen_body.replace('const [x,y,tilt,nod', 'if(basic(id))v[2]+=window.lean*bump(t,.14,.288,.37,.56);\n const [x,y,tilt,nod')
wrappers+='TiWi.garen=function(window){\n"use strict";\nconst source='+dump(read(garen_dir+'原始分层立绘.svg'))+';\n'+garen_body+'\nObject.assign(tracks,finaleTracks);\n};\n'
# Integrate authored SVG Studio scenes in a private window for each instance.
import importlib.util
studio_dir=Path('vendor/svg-studio')
spec=importlib.util.spec_from_file_location('compile_art',studio_dir/'compile_art.py')
compiler=importlib.util.module_from_spec(spec)
spec.loader.exec_module(compiler)
for role in ('akali','karthus'):
 folder=studio_dir/role
 source=json.loads(read(folder/'spec.json'))
 cast[role]={'title':source['title'],'moves':source['actions'],'timing':source['timing'],'svgStudio':True}
 art=compiler.extract(folder/'hero.svg')
 expected='idle walk attack attack2 attack3 hit kill ult victory death'.split()
 if art['sha256']!=source['sourceSHA256'] or [a['id'] for a in source['actions']]!=expected:
  raise ValueError(f'{role}: 母稿哈希或十动作顺序与清单不一致')
 wrappers+=f'TiWi.{role}=function(window){{\n"use strict";\nconst art='+dump(art)+';\n'
 wrappers+="const part=id=>{if(!Object.hasOwn(art.parts,id))throw Error('缺少分组 '+id);return art.parts[id]};\n"
 wrappers+=read(studio_dir/'motion.js')+';\n'+read(folder/'scene.js')+'\n};\n'
engine=read('vendor/engine.js')
for old,new in [
 ('pivot(640,floorY,0,worldScale);','worldScale*=cfg.camera||1;pivot(640,floorY,0,worldScale);'),
 ("action==='idle'&&duck)","action==='idle'&&duck&&!cfg.direct)"),
 ('body(p,shoulder);collar(p,shoulder);', '''body(p,shoulder);
 if(art&&cfg.art?.costume){
  const a=cfg.art,w=art.width,h=art.height,scale=117/min(w,h)*a.bodyZoom;
  start(0,shoulder*.5);c.beginPath();c.moveTo(-55,-37);c.quadraticCurveTo(2,-61,55,-37);c.lineTo(38,34);c.lineTo(6,45);c.lineTo(-39,34);c.closePath();c.clip();
  c.drawImage(art,-w*a.bodyX*scale,-h*a.bodyY*scale,w*scale,h*scale);end()
 }
 collar(p,shoulder);'''),
 ('if(!stand&&pl.signature)specialPose(out,t);','if(!stand&&pl.signature)specialPose(out,t);if(!stand&&cfg.direct)cfg.direct(out,t);'),
 ('len=brave?43:29','len=(brave?43:29)*(cfg.stride||1)'),
 ('const auth=duck&&!cfg.art','const auth=duck&&!cfg.art&&!cfg.direct'),
 ("action==='attack'&&('刃甲拳'.includes(role)||who.id==='belveth')", "action==='attack'&&(cfg.close??('刃甲拳'.includes(role)||who.id==='belveth'))"),
 ('aa?[12,-33,47][i%3]','aa?[12,-33,47][cfg.take??(i%3)]'),
 ('oval(0,0,77,79,night,metal,4);c.beginPath();','c.beginPath();')]:
 assert old in engine,old
 engine=engine.replace(old,new)
media=read('vendor/media.js');media=media[:media.index('async function encodeFilm')]+media[media.index('// Store mode'):media.index('function canonicalJSON')]
media=media.replace(' finish(){',''' async merge(part){
  if(this.size+part.size>2000000000)throw Error('单包超过 2 GB，请拆分导出。');
  for(const name of part.names)if(this.names.has(name))throw Error('文件名重复 '+name);
  for(const v of part.dir){let d=new DataView(v.buffer,v.byteOffset);d.setUint32(42,d.getUint32(42,true)+this.size,true);this.dir.push(v)}
  this.files.push(...part.files);this.size+=part.size;for(const name of part.names)this.names.add(name)
 }
 finish(){''')
modules={'catalog':read('vendor/catalog.js')+'\nconst BIO='+dump(info)+';\n','core':read('vendor/plan.js')+media+read('vendor/source.js')+engine,'tiwi':wrappers+'const CAST='+dump(cast)+';\n','motion':read('motion.js'),'exporter':read('export.js'),'ui':read('ui.js')}
page=read('index.html').replace('/*STYLE*/',read('studio.css')).replace('<!--CODE-->','\n'.join(script(v,k) for k,v in modules.items()))
out=Path('YiQi英雄动效设计工作台_三步版.html');out.write_bytes(page.encode());print(out,out.stat().st_size,len(info),'heroes')
