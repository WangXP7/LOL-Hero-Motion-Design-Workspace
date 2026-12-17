"""Pack the reviewed SVG Studio source; keep group transforms and paint IDs."""
import copy
import hashlib
import re
import xml.etree.ElementTree as ET

def extract(file):
    root = ET.parse(file).getroot()
    allowed = {'svg','g','defs','path','ellipse','circle','rect','polygon','polyline','line',
               'stop','linearGradient','radialGradient','title','desc','metadata'}
    for e in root.iter():
        e.tag = e.tag.split('}')[-1]
        attrs = {k:v for k,v in e.items() if '}' not in k and not k.startswith('aria-')}
        if e.tag not in allowed or any(k in attrs for k in ('href','class','style')) or any(k.endswith('}href') for k in e.attrib):
            raise ValueError('把母稿展开为原生形状和显式属性，移除样式、元数据和引用后再构建，涉及 '+e.tag)
        e.attrib = attrs
        e.tail = None
        e.text = None
    box = [float(x) for x in re.split('[,\\s]+', root.attrib['viewBox'].strip())]
    parts, order, defs = {}, [], []
    def serialize(el):
        return ET.tostring(el, encoding='unicode',short_empty_elements=True)
    def walk(e, parents, level=0):
        if e.tag == 'defs':
            if any(v.tag not in ('linearGradient','radialGradient') for v in e):
                raise ValueError('随附导出器只处理独立渐变')
            defs.extend(map(serialize,e))
            return
        if e.tag in ('title','metadata','desc'): return
        named = e.tag=='g' and 'id' in e.attrib
        if named:
            name=e.attrib['id']
            if level==0: order.append(name)
            clone=copy.deepcopy(e)
            for sub in clone.iter():
                sub.attrib.pop('id',None)
                for child in list(sub):
                    if child.tag in ('defs','title','metadata','desc'): sub.remove(child)
            for attrs in reversed(parents):
                if attrs:
                    wrapper=ET.Element('g',attrs)
                    wrapper.append(clone)
                    clone=wrapper
            parts[name]=serialize(clone)
        if e.tag in ('g','svg'):
            attrs={k:v for k,v in e.items() if k not in ('id','width','height','viewBox','role','version','preserveAspectRatio','x','y')}
            for sub in e:
                walk(sub,parents+[attrs],level+int(named))
        elif not level:
            raise ValueError('请把裸露的图形放进有 id 的 g 组，避免遗漏 '+e.tag)
    walk(root,[])
    if not parts: raise ValueError('未找到可独立驱动的命名分组')
    return dict(box=box, order=order, parts=parts, defs='<defs>'+''.join(defs)+'</defs>',
                sha256=hashlib.sha256(file.read_bytes().replace(bytes((13,10)), bytes((10,)))).hexdigest())
