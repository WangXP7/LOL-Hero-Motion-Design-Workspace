const fxdefs='<defs><radialGradient id="sole"><stop stop-color="#3a1b3b" stop-opacity=".34"/><stop offset="1" stop-color="#402247" stop-opacity="0"/></radialGradient><radialGradient id="solar"><stop stop-color="#fffde5"/><stop offset=".24" stop-color="#ffde64" stop-opacity=".87"/><stop offset="1" stop-color="#ffab08" stop-opacity="0"/></radialGradient></defs>'
const sparkle='<path d="M0 -41Q3 -5 28 0Q3 4 0 41Q-4 4 -28 0Q-3 -5 0 -41Z" fill="#fffad7" stroke="#ffb42b" stroke-width="2"/>'
function shimmer(x,y,s,a=1){return group(disc(0,0,51,51,'url(#solar)',.9)+sparkle,T(x,y)+S(s),a)}
function burst(x,y,z,power=1,kind=0) {
 if(z<0||z>1)return ''
 let s='',f=(1-z)**2
 for(let i=0;i<18;i++){
  let a=i*2.4-.3,k=sin(22.1*i)*.43+.6,r=(34+k*125)*(1-f)
  let dx=cos(a)*r,dy=(kind===1?-abs(sin(a))*r*1.3:sin(a)*r)+z*z*54
  s+=group(pathD('M-5 0L1 -3L22 0L1 3Z',i%4===0?'#3d68ed':i%2?'#ffb208':'#fff18a',.7,'#efa11e'),T(dx,dy)+rot(a/R)+S((.55+k)*(1-z)),(1-z*z)*ease(z,0,.058))
 }
 return group(shimmer(0,0,3*f,cl(f*2))+s,T(x,y)+S(power))
}
function flashes(id,t,s,a){
 let back='',front='',x=a.cam.x
 if(id==='ult'){
   const j=judgement(t-.075*ease(t,.46,.73))
   back+=j.back;front+=j.front
   const flash=bump(t,.365,.435,.46,.62)
   if(flash>0)front+=shimmer(...a.grip,1.5*flash)+burst(...a.grip,(t-.435)/.24,.39)
 }
 if(id==='victory'||id==='death')return finaleFX(id,t,s,a)
 const when=basic(id)?timing.hit:0
 if(when){
  const rise=id==="attack2"?.21:id==="attack3"?.197:.202,hi=id==="attack3"?.342:when
  const z=t-when,alpha=bump(t,rise,rise+.035,hi+.02,hi+.155)
  const edge=(time)=>{
   let q=pose(id,time),arm1=arm(q),c=camera(id,Math.min(time,when),q)
   let [ix,iy]=weapon(q,arm1,id,time).tip
   return [c.x+(ix-663)*c.scale,c.y+(iy-1175)*c.scale]
  }
  const lead=edge(when)
  if(alpha>0){
   const start=mix(rise,hi-.024,ease(t,hi-.018,hi+.18)),end=cl(t,start,hi)
   const line=[],side=[],cross=[],under=[]
   for(let j=0;j<=36;j++){
    const p=j/36,v=mix(start,end,p),[px,py]=edge(v)
    let [xx,yy]=edge(v-.002),[nx,ny]=edge(v+.002)
    let dx=nx-xx,dy=ny-yy,d=Math.hypot(dx,dy)||1
    let sx=dy/d,sy=-dx/d
    let w=pow(max(0,sin(PI*p)),.72),amp=0
    const label=(r)=>fmt(px+sx*r*w)+' '+fmt(py+sy*r*w+amp)
    line.push(label(-2));side.push(label(15+12*p));cross.push(label(8));under.push(label(34+12*p))
   }
   function smoothLine(arr){
    let pts=arr.map(v=>v.split(' ').map(Number)),line=arr[0]
    for(let i=1;i<pts.length-1;i++){const p=pts[i],q=pts[i+1];line+='Q'+arr[i]+' '+fmt((p[0]+q[0])*.5)+' '+fmt((p[1]+q[1])*.5)}
    return line+'L'+arr[arr.length-1]
   }
   const ribbon=(a,b,c,o=1)=>pathD('M'+smoothLine(a)+'L'+smoothLine(b.slice().reverse())+'Z',c,0,'none',o)
   const warm=id!=='attack2'
   const slash=ribbon(line,under,warm?'#ffb12a':'#80a7fa',.34)+ribbon(line,side,warm?'#ffbd1e':'#5a80e9')+ribbon(line,cross,'#fffce6')+pathD('M'+smoothLine(line),'none',1.35,'#fff5ad')+pathD('M'+smoothLine(under),'none',1.75,warm?'#ffb328':'#ffb331')
   front+=group(slash,'',alpha*.98)
  }
  if(z>=0 && z<.19){
   const e=cl(z/.19),k=1-e*e,angle=id==='attack3'?-46:id==='attack'?56:-9
   front+=group(pathD('M-120 0L-28 -7L-45 -46L-9 -18L12 -64L13 -14L54 -30L29 -6L87 1L18 8L35 43L5 19L-21 46L-13 11L-60 20L-31 3Z','#ffac13')+
     pathD('M-89 0L-18 -6L-29 -31L-6 -10L9 -51L10 -9L35 -19L12 0L68 1L11 4L23 31L1 11L-14 28L-9 5Z','#fffce0'),T(...lead)+rot(angle)+S((.71+.33*ease(e,0,.13))*k),k)
   }
   front+=burst(lead[0],lead[1],z/.38,.73)
 }
 if(basic(id)){
   for(let i=0;i<8;i++){
    let p=s.stride?(s.phase/PI+i*.136)%1:(t-(when||0)-.012*i)/.4
    if(p<0||p>1)continue
    back+=disc(x-34-(40+9*i)*p,540-26*Math.sin(PI*p)*(i%3+.5),4+p*9,2+p*3,'#bd8261',(.15+.15*sin(i))*sin(p*PI))
   }
 }
 return {back,front}
}
function clip(id,t,on=true){
 const s=pose(id,t)

 const a=hero(id,t,s),f=on?flashes(id,t,s,a):{back:'',front:''}
 let shadow=disc(a.cam.x,543,171-.3*s.jump,18,'url(#sole)',s.fade*(1-s.jump*.004))
 return f.back+shadow+a.body+f.front
}
window.garenFrame=function(id,t,on=true){
 const motion=moves.find(m=>m.id===id)
 if(!motion)throw Error('未知动作 '+id)
 t=cl(t,0,motion.duration)
 let content=clip(id==='kill'?'attack':id,t,on)
 if(id==='kill'&&on){
  const v=bump(t,.31,.46,.61,1.02)
  if(v)content+=group(disc(748,309,76,350,'url(#solar)',.9)+pathD('M727 0H770L754 503L745 527L738 505Z','#ffb744')+pathD('M739 0H756L750 509L745 518Z','#fffce3')+shimmer(748,479,1.8),T(816,517)+S(1,v)+T(-748,-517),v)
 }
 return defs+fxdefs+'<g stroke-linejoin="round" stroke-linecap="round">'+content+'</g>'
}
