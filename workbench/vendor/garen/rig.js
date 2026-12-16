// All painted parts come from the user-supplied layered vector.
// from the supplied layered SVG, in its original illustration coordinates.
const defs=source.match(/<defs>[\s\S]*?<\/defs>/)[0]
const groups={}
for(const m of source.matchAll(/<g id="([^"]+)"/g)){
 let tags=/<g(?:\s|>)|<\/g>/g,depth=0,q;tags.lastIndex=m.index
 while(q=tags.exec(source)){depth+=q[0][1]==='/'?-1:1;if(!depth)break}
 groups[m[1]]=source.slice(m.index,tags.lastIndex).replace(/ inkscape:[^=]+="[^"]+"/g,'')
}
const part=id=>groups[id]||''
function group(body,tr='',opacity=1){
 if(opacity<=0||!body)return ''
 return '<g'+(tr?' transform="'+tr+'"':'')+(opacity<.9995?' opacity="'+(Math.round(opacity*1000)/1000)+'"':'')+'>'+body+'</g>'
}
const T=(x,y)=>'translate('+fmt(x)+' '+fmt(y)+') ',rot=a=>'rotate('+fmt(a)+') ',S=(x,y=x)=>'scale('+Math.round(x*10000)/10000+' '+Math.round(y*10000)/10000+') '
const pivot=(s,x,y,a,ox,oy,sx=1,sy=1)=>group(s,T(x,y)+rot(a)+S(sx,sy)+T(-ox,-oy))
const outline='#1c1027'
const pathD=(d,c,w=0,ink=outline,op=1)=>'<path d="'+d+'" fill="'+c+'"'+(w?' stroke="'+ink+'" stroke-width="'+w+'"':'')+(op!==1?' opacity="'+fmt(op)+'"':'')+'/>'
const disc=(x,y,rx,ry,c,op=1)=>'<ellipse cx="'+fmt(x)+'" cy="'+fmt(y)+'" rx="'+fmt(rx)+'" ry="'+fmt(ry)+'" fill="'+c+'" opacity="'+fmt(op)+'"/>'
const joint=(x,y,a,len)=>[x+len*cos(a*R),y+len*sin(a*R)]
function torsoPoint(s,x,y){
 const r=s.tilt*R,dx=x-710,dy=(y-782)*(1-s.air/310)
 return [710+s.x+dx*cos(r)-dy*sin(r),782+s.y+dx*sin(r)+dy*cos(r)]
}
const eyes=part('h-eyes').match(/<path\b[^>]+\/>/g)
function face(s,id,t) {
 const focus=cl(s.yell*1.2+abs(s.tw)*.45)
 const facial=pivot(eyes.slice(0,14).join(''),790,364,.4*focus,790,364,1,max(.065,1-s.blink*.935-focus*.07))+
  group(eyes.slice(14,16).join(''),T(0,focus*5))+eyes[16]+
  (s.yell>.24?pivot('<path d="M780 430Q799 394 854 410L864 429Q807 461 774 454Z" fill="#701d34" stroke="#210e25" stroke-width="6"/><path d="M791 421Q815 404 851 413L853 422Q832 416 791 432Z" fill="#fff7ee"/><path d="M783 449Q790 427 824 441Q799 450 783 449Z" fill="#ed6a69"/>',821,427,7,821,427,1,.3+.67*s.yell)
   :id==='death'||id==='hit'||focus>.1?'<path d="M793 427Q818 419 860 424Q811 426 790 433Z" fill="#211122"/>':eyes.slice(17).join(''))
 const shift=sin(s.wave*2-.7)*1.2-4*s.wind
 return part('h-mane')+part('h-neck')+part('h-face')+facial+pivot(part('h-fringe'),708,250,shift*.27,708,250,1+.01*s.wind,1)
}
function fabric(s){
 const lift=s.wind,phase=s.stride?s.phase:s.wave
 return part('cape').replace(/d="(M[^"]+)"/g,(_,d)=>'d="'+d.replace(/([0-9]+) ([0-9]+)/g,(_,xx,yy)=>{
  let x=+xx,y=+yy,u=cl((690-x)/555),v=cl((y-448)/580),w=sin(phase*2-.009*(y+x)+.6)
  return fmt(x-u*(lift*(115*v+34)+w*(13+15*lift)))+' '+fmt(y+u*(24*w-180*lift*(.62+v*.55))-v*(s.y*.8+lift*57))
 })+'"')
}
const nearCuff='<path d="M370 695Q432 627 508 688L521 720L489 768L485 796L465 814L377 802L360 781L371 746Z" fill="#22112d" stroke="#1b0b24" stroke-width="11"/>'
const farCuff='<path d="M858 777Q883 737 944 714L963 723L973 752L969 774L992 818L920 859L902 837L893 817L863 800Z" fill="#1e102a" stroke="#170b20" stroke-width="10"/>'
const armSpecs=[{x:502,y:567,u:147,v:140,ex:441,ey:702,ox:414,oy:835,ang:101},{x:872,y:608,u:140,v:120,ex:913,ey:750,ox:951,oy:863,ang:71}]
function arm(s,far=false,grip){
 const z=armSpecs[+far],p=torsoPoint(s,z.x+(far?-94:128)*s.tw+(far?106:176)*s.lift,z.y+(far?6:-30)*s.tw-(far?191:172)*s.lift)
 const tucked=far&&s.id!=='walk'?cl((s.tw-.3)/.55)*(1-s.grasp):0
 let a=far?s.c+31*tucked:s.a,b=far?s.e+42*tucked:s.b,el=joint(...p,a,z.u),f=joint(...el,b,z.v),bend=b-z.ang
 if(far&&s.grasp&&grip){
  // The upper hand follows a point on the hilt. Bend the elbow instead of detaching the gauntlet.
  const target=joint(...grip,s.blade,s.id==='attack'?154:-148)
  f=[mix(f[0],target[0],s.grasp),mix(f[1],target[1],s.grasp)]
  const dx=f[0]-p[0],dy=f[1]-p[1],d=Math.max(1,Math.hypot(dx,dy)),l=Math.max(134,d*.54)
  const k=Math.sqrt(Math.max(0,l*l-d*d*.25))
  let elbow=[p[0]+dx*.5-dy*k/d,p[1]+dy*.5+dx*k/d]
  el=[mix(el[0],elbow[0],s.grasp),mix(el[1],elbow[1],s.grasp)]
  b=Math.atan2(f[1]-el[1],f[0]-el[0])/R
  bend=b-z.ang
 }
 // Lift the elbow beyond the cheek, keeping the armor on its shoulder pivot.
 const shoulder=far?p:[p[0]-s.lift*105,p[1]+s.lift*162]
 if(!far && s.lift>0){
   f[0]+=62*s.lift
   el[0]+=10*s.lift
   el[1]+=125*s.lift
   b=Math.atan2(f[1]-el[1],f[0]-el[0])/R
   bend=b-z.ang
 }
 if(!far&&s.plunge){
   f[0]+=s.plunge*69
   el[0]+=s.plunge*34
   b=Math.atan2(f[1]-el[1],f[0]-el[0])/R
   bend=b-z.ang
 }
 const stretch='M'+shoulder.map(fmt).join(' ')+'L'+el.map(fmt).join(' ')
 const sleeve=pathD(stretch,'none',far?130:144,'#190d24')+pathD(stretch,'none',far?108:122,'#32204e')+pathD(stretch,'none',far?62:72,'#4d3973')
 const bracer=far?farCuff+part('f-far-bracer'):nearCuff+part('f-near-bracer')
 const cuff=pivot(bracer,...el,bend,z.ex,z.ey,1,Math.max(.48,Math.hypot(f[0]-el[0],f[1]-el[1])/z.v))
 const wrist=far?bend+((s.blade+38-bend+540)%360-180)*s.grasp:s.blade-21.25
 const glove=pivot(part(far?'f-far-fist':'f-near-fist'),...f,wrist,z.ox,z.oy)
 const jointBall=disc(...f,51,51,'#21102d')+disc(...joint(...f,b,-45),49,48,'#21102d')
 const rotator=cl(((a-(far?79:116)+540)%360-180)*.26,-21,31)
 const pauldron=pivot(part(far?'ar-far-pauldron':'shoulders'),...shoulder,rotator+s.lift*21,z.x,z.y)
 return {p,f,el,sleeve,cuff:cuff+jointBall,glove,pauldron}
}
function camera(id,t,s){
 const impact=basic(id)?timing.hit:({ult:timing.ground,hit:.1})[id]
 const dt=impact?t-impact:0
 const shake=dt>0?Math.exp(-dt*25)*(id==='ult'?8:basic(id)?6:3):0
 const k=id==='ult'?bump(t,0,.27,1.08,1.57):0
 const scale=.346-k*.017
 return {x:418-42*k+shake*sin(dt*116),y:543+shake*sin(dt*101)-scale*s.jump,scale}
}
function weapon(s,arm,id,t){
 const shift=id==='attack'?150*s.grasp:0
 const [x,y]=joint(...arm.f,s.blade,shift)
 const baseAngle=Math.atan2(301,755)/R
 const L=id==="attack"?1-.21*Math.exp(-(((s.blade+135)/60)**2)):1-.19*ease(-s.blade,45,105)-.055*s.stride-.115*bump(-s.blade,34,76,94,136)
 const shorten=id==='attack2'?.48*bump(t,.05,.195,.207,.282):0
 const length=(id==='ult'?mix(L,.97,s.grasp):L)-shift/813-shorten
 const bladeLength=Math.hypot(755,301)
 const flat=min(length,(1170-y)/max(1,bladeLength*sin(s.blade*R)))
 // Only foreshorten the silver blade. The hilt keeps its full width between both gloves.
 const split=164
 const outer=rot(-baseAngle)+T(-414,-835)
 const silver=group(part('s-silver'),T(split,0)+S((flat*bladeLength-split)/(bladeLength-split),1)+T(-split,0)+outer)
 // Extra wrap length sits between the two gloves. The crossguard stays ahead of both hands.
 const hilt=group(part('s-hilt'),S(1+s.grasp*.64,1)+outer)
 const sword=group(hilt+silver+group(part('s-wings'),outer),T(x,y)+rot(s.blade))
 return {sword,tip:joint(x,y,s.blade,bladeLength*flat)}
}
function hero(id,t,s){
 const near=arm(s),far=arm(s,true,near.f),cam=camera(id,t,s)
 const hips=T(s.x,s.y)
 const cape=pivot(fabric(s),615+s.x+3.7*s.tilt,510+s.y,s.tilt*.41,615,510)
 const leg=greaves(part,s.phase,s.stride,s.x,s.y,s.wide,cl(s.jump/90))
 const skirt=pivot(part('skirt'),710+s.x,778+s.y,s.tilt*.21+3.5*sin(s.phase)*s.stride,710,778,1+.062*abs(s.tw),1-.0014*max(0,s.y))
 const torso=hips+T(710,782)+rot(s.tilt)+S(1-.06*abs(s.tw),1-s.air/310)+T(-710,-782)
 const chest=group(part('body'),torso)
 const scarf=group(part('scarf'),torso+T(-13*s.tw,3*sin(s.wave)*(.22+s.wind)))
 const headBase=torsoPoint(s,680,490)
 const head=pivot(face(s,id,t),headBase[0]-s.tw*22-s.lift*42-s.plunge*46,headBase[1]+7-s.air*.22,s.nod+s.tilt*.23,680,490,1-.05*abs(s.tw),1)
 const {sword,tip}=weapon(s,near,id,t)
 const cover=basic(id)?false:s.blade<-24&&s.blade>-155&&near.f[0]<503
 const hands=s.grasp>.922
 const farParts=far.sleeve+(hands?'':far.cuff+far.glove)
 const jointUp=(basic(id)&&t>.04&&t<.58)||near.f[1]<660||near.f[0]>622
 const openArm=(hands?far.cuff:'')+near.sleeve+(jointUp?near.pauldron:'')+near.cuff+(cover?'':sword)+(hands?far.glove:'')+near.glove+(jointUp?'':near.pauldron)
 let art=cape+leg+skirt+farParts+chest+far.pauldron+(cover?sword:'')+head+scarf+openArm
 const body=group(art,T(cam.x,cam.y)+S(cam.scale)+T(-663,-1175),s.fade)
 const screen=([x,y])=>[cam.x+cam.scale*(x-663),cam.y+cam.scale*(y-1175)]
 return {body,cam,tip:screen(tip),grip:screen(near.f)}
}
